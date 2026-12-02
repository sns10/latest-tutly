CREATE OR REPLACE FUNCTION public.get_monthly_report_fees(_tuition_id uuid, _month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 WITH payment_totals AS (
 SELECT fp.fee_id,sum(fp.amount) paid,sum(fp.amount) FILTER(WHERE fp.payment_date<w.d) previous_paid FROM public.fee_payments fp JOIN public.student_fees f ON f.id=fp.fee_id JOIN public.students s ON s.id=f.student_id WHERE s.tuition_id=_tuition_id AND fp.payment_date<w.e GROUP BY fp.fee_id
 ), ledger AS (
 SELECT f.*,s.name,s.class,GREATEST(f.amount-COALESCE(f.discount_amount,0),0) net,
 CASE WHEN f.status='paid' AND NOT EXISTS(SELECT 1 FROM public.fee_payments fp WHERE fp.fee_id=f.id) AND f.paid_date<w.e THEN GREATEST(f.amount-COALESCE(f.discount_amount,0),0) ELSE COALESCE(pt.paid,0) END paid,
 CASE WHEN f.status='paid' AND NOT EXISTS(SELECT 1 FROM public.fee_payments fp WHERE fp.fee_id=f.id) AND f.paid_date<w.d THEN GREATEST(f.amount-COALESCE(f.discount_amount,0),0) ELSE COALESCE(pt.previous_paid,0) END previous_paid
 FROM public.student_fees f JOIN public.students s ON s.id=f.student_id LEFT JOIN payment_totals pt ON pt.fee_id=f.id WHERE s.tuition_id=_tuition_id AND f.due_date<w.e
 ), monthly AS (SELECT *,GREATEST(net-paid,0) bal FROM ledger WHERE due_date>=w.d),
 payments AS (SELECT fp.*,s.id sid FROM public.fee_payments fp JOIN public.student_fees f ON f.id=fp.fee_id JOIN public.students s ON s.id=f.student_id WHERE s.tuition_id=_tuition_id AND fp.payment_date>=w.p AND fp.payment_date<w.e),
 class_totals AS (SELECT class,sum(net) expected,sum(LEAST(paid,net)) collected,sum(bal) pending,ROUND(100*sum(LEAST(paid,net))/NULLIF(sum(net),0),1) rate FROM monthly GROUP BY class),
 pending AS (SELECT student_id,name,class,sum(GREATEST(net-paid,0)) pending,min(due_date) since,count(DISTINCT to_char(due_date,'YYYY-MM')) months FROM ledger WHERE net>paid GROUP BY student_id,name,class),
 methods AS (SELECT COALESCE(payment_method,'cash') method,sum(amount) amount,count(*) payments FROM payments WHERE payment_date>=w.d GROUP BY 1),
 reminders AS (SELECT p.* FROM payments p WHERE p.payment_date>=w.d AND EXISTS (SELECT 1 FROM public.whatsapp_logs l WHERE l.tuition_id=_tuition_id AND l.student_id=p.sid AND l.template_name='fee_reminder_v1' AND l.status='sent' AND l.delivery_status<>'failed' AND p.created_at>=l.created_at AND p.payment_date BETWEEN (l.created_at AT TIME ZONE 'Asia/Kolkata')::date AND (l.created_at AT TIME ZONE 'Asia/Kolkata')::date+7)),
 prev AS (SELECT sum(net) expected,sum(LEAST(net,previous_paid)) collected FROM ledger WHERE due_date>=w.p AND due_date<w.d)
 SELECT jsonb_build_object(
 'expected',COALESCE((SELECT sum(net) FROM monthly),0),'collected',COALESCE((SELECT sum(amount) FROM payments WHERE payment_date>=w.d),0),'allocated_collected',COALESCE((SELECT sum(LEAST(paid,net)) FROM monthly),0),'pending',COALESCE((SELECT sum(bal) FROM monthly),0),'all_pending',COALESCE((SELECT sum(pending) FROM pending),0),
 'previous_all_pending',COALESCE((SELECT sum(GREATEST(net-previous_paid,0)) FROM ledger WHERE due_date<w.d),0),'previous_pending',COALESCE((SELECT sum(GREATEST(net-previous_paid,0)) FROM ledger WHERE due_date>=w.p AND due_date<w.d),0),
 'previous_collected',COALESCE((SELECT sum(amount) FROM payments WHERE payment_date<w.d),0),'previous_expected',COALESCE((SELECT expected FROM prev),0),'previous_allocated',COALESCE((SELECT collected FROM prev),0),
 'discounts',COALESCE((SELECT sum(discount_amount) FROM monthly),0),'classes',COALESCE((SELECT jsonb_agg(to_jsonb(c) ORDER BY class) FROM class_totals c),'[]'::jsonb),'methods',COALESCE((SELECT jsonb_agg(to_jsonb(m) ORDER BY method) FROM methods m),'[]'::jsonb),
 'pending_students',COALESCE((SELECT jsonb_agg(to_jsonb(p) ORDER BY pending DESC,name) FROM (SELECT * FROM pending ORDER BY pending DESC,name LIMIT 10) p),'[]'::jsonb),'pending_count',(SELECT count(*) FROM pending),
 'old_pending',COALESCE((SELECT sum(GREATEST(net-paid,0)) FROM ledger WHERE due_date<(w.d-interval '2 months')::date),0),'old_pending_count',(SELECT count(DISTINCT student_id) FROM ledger WHERE due_date<(w.d-interval '2 months')::date AND net>paid),
 'whatsapp_enabled',COALESCE((SELECT is_enabled FROM public.tuition_whatsapp_settings WHERE tuition_id=_tuition_id),false),'after_reminder_amount',COALESCE((SELECT sum(amount) FROM reminders),0),'after_reminder_students',(SELECT count(DISTINCT sid) FROM reminders),
 'estimated_late_fees',COALESCE((SELECT sum(COALESCE(cf.late_fee_amount,0)+COALESCE(cf.late_fee_percentage,0)/100*m.bal) FROM monthly m LEFT JOIN public.class_fees cf ON cf.tuition_id=_tuition_id AND cf.class=m.class WHERE m.bal>0 AND m.due_date<w.e-1),0)
 ) INTO v;
 RETURN v;
END $$;
CREATE OR REPLACE FUNCTION public.get_monthly_report_attendance_sheet(_tuition_id uuid,_month date,_offset integer DEFAULT 0) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 IF _offset<0 THEN RAISE EXCEPTION 'Invalid offset'; END IF;
 WITH roster AS MATERIALIZED (SELECT s.id,s.name,concat(s.class,CASE WHEN d.name IS NOT NULL THEN ' '||d.name ELSE '' END) class,s.roll_no FROM public.students s LEFT JOIN public.divisions d ON d.id=s.division_id WHERE s.tuition_id=_tuition_id AND s.created_at<w.e::timestamp AT TIME ZONE 'Asia/Kolkata' ORDER BY s.class,d.name,s.roll_no,s.name,s.id LIMIT 300 OFFSET _offset),
 days AS (SELECT a.student_id,jsonb_agg(jsonb_build_object('date',a.date,'status',a.status) ORDER BY a.date) days FROM public._monthly_report_days(_tuition_id,w.d,w.e) a JOIN roster r ON r.id=a.student_id GROUP BY a.student_id)
 SELECT COALESCE(jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'class',r.class,'roll',r.roll_no,'days',COALESCE(a.days,'[]'::jsonb)) ORDER BY r.class,r.roll_no,r.name,r.id),'[]'::jsonb) INTO v FROM roster r LEFT JOIN days a ON a.student_id=r.id;
 RETURN v;
END $$;