CREATE INDEX IF NOT EXISTS monthly_payments_date_fee ON public.fee_payments(payment_date, fee_id);
CREATE INDEX IF NOT EXISTS monthly_students_center_created ON public.students(tuition_id, created_at);
CREATE INDEX IF NOT EXISTS monthly_tests_center_date ON public.weekly_tests(tuition_id, test_date);
CREATE INDEX IF NOT EXISTS monthly_homework_center_created ON public.homework(tuition_id, created_at);
CREATE INDEX IF NOT EXISTS monthly_announcements_center_published ON public.announcements(tuition_id, published_at);
CREATE INDEX IF NOT EXISTS monthly_term_subject_date ON public.term_exam_subjects(exam_date, term_exam_id);
CREATE INDEX IF NOT EXISTS monthly_wa_center_student_date ON public.whatsapp_logs(tuition_id, student_id, created_at);

CREATE OR REPLACE FUNCTION public._monthly_report_window(_tuition_id uuid, _month date)
RETURNS TABLE(d date, e date, p date, pe date) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE today date := (now() AT TIME ZONE 'Asia/Kolkata')::date;
BEGIN
 IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'super_admin') THEN RAISE EXCEPTION 'Only Super Admins can generate monthly center reports'; END IF;
 IF _month IS NULL OR _tuition_id IS NULL OR NOT EXISTS (SELECT 1 FROM public.tuitions WHERE id = _tuition_id) THEN RAISE EXCEPTION 'Choose a valid center and month'; END IF;
 IF date_trunc('month', _month)::date > today THEN RAISE EXCEPTION 'Future months are not available'; END IF;
 d := date_trunc('month', _month)::date; e := LEAST((d + interval '1 month')::date, today + 1); p := (d - interval '1 month')::date; pe := d; RETURN NEXT;
END $$;
REVOKE ALL ON FUNCTION public._monthly_report_window(uuid,date) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public._monthly_report_days(_tuition_id uuid, _from date, _to date)
RETURNS TABLE(student_id uuid, name text, class text, date date, status text) LANGUAGE sql STABLE SET search_path = public AS $$
 SELECT s.id, s.name, concat(s.class, CASE WHEN dv.name IS NOT NULL THEN ' ' || dv.name ELSE '' END), a.date,
 CASE WHEN bool_or(a.status='present') THEN 'present' WHEN bool_or(a.status='late') THEN 'late' WHEN bool_or(a.status='excused') THEN 'excused' ELSE 'absent' END
 FROM public.student_attendance a JOIN public.students s ON s.id=a.student_id LEFT JOIN public.divisions dv ON dv.id=s.division_id
 WHERE s.tuition_id=_tuition_id AND a.date >= _from AND a.date < _to GROUP BY s.id,s.name,s.class,dv.name,a.date
$$;
REVOKE ALL ON FUNCTION public._monthly_report_days(uuid,date,date) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public._monthly_report_scores(_tuition_id uuid, _from date, _to date)
RETURNS TABLE(test_key text, test_name text, class text, subject text, test_date date, max_marks numeric, student_id uuid, student_name text, score numeric, is_absent boolean)
LANGUAGE sql STABLE SET search_path = public AS $$
 SELECT w.id::text,w.name,w.class,w.subject,w.test_date,w.max_marks,s.id,s.name,CASE WHEN r.is_absent THEN NULL ELSE r.marks / NULLIF(w.max_marks,0)*100 END,r.is_absent
 FROM public.weekly_tests w LEFT JOIN public.student_test_results r ON r.test_id=w.id LEFT JOIN public.students s ON s.id=r.student_id AND s.tuition_id=_tuition_id
 WHERE w.tuition_id=_tuition_id AND w.test_date>=_from AND w.test_date<_to AND (r.student_id IS NULL OR s.id IS NOT NULL)
 UNION ALL
 SELECT t.id::text || ':' || ts.subject_id::text,t.name || ' (Term)',t.class,su.name,COALESCE(ts.exam_date,t.start_date),ts.max_marks,s.id,s.name,CASE WHEN r.is_absent THEN NULL ELSE r.marks/NULLIF(ts.max_marks,0)*100 END,r.is_absent
 FROM public.term_exams t JOIN public.term_exam_subjects ts ON ts.term_exam_id=t.id JOIN public.subjects su ON su.id=ts.subject_id
 LEFT JOIN public.term_exam_results r ON r.term_exam_id=t.id AND r.subject_id=ts.subject_id LEFT JOIN public.students s ON s.id=r.student_id AND s.tuition_id=_tuition_id
 WHERE t.tuition_id=_tuition_id AND COALESCE(ts.exam_date,t.start_date)>=_from AND COALESCE(ts.exam_date,t.start_date)<_to AND (r.student_id IS NULL OR s.id IS NOT NULL)
$$;
REVOKE ALL ON FUNCTION public._monthly_report_scores(uuid,date,date) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_monthly_report_summary(_tuition_id uuid, _month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 SELECT jsonb_build_object('students',count(*) FILTER (WHERE (created_at AT TIME ZONE 'Asia/Kolkata')::date < w.e),'previous_students',count(*) FILTER (WHERE (created_at AT TIME ZONE 'Asia/Kolkata')::date < w.d),'new_students',count(*) FILTER (WHERE (created_at AT TIME ZONE 'Asia/Kolkata')::date >= w.d AND (created_at AT TIME ZONE 'Asia/Kolkata')::date < w.e),'first_month',(SELECT (created_at AT TIME ZONE 'Asia/Kolkata')::date >= w.d FROM public.tuitions WHERE id=_tuition_id),'through',w.e-1) INTO v FROM public.students WHERE tuition_id=_tuition_id;
 RETURN v;
END $$;

CREATE OR REPLACE FUNCTION public.get_monthly_report_fees(_tuition_id uuid, _month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 WITH payment_totals AS (
 SELECT fp.fee_id,sum(fp.amount) paid FROM public.fee_payments fp JOIN public.student_fees f ON f.id=fp.fee_id JOIN public.students s ON s.id=f.student_id WHERE s.tuition_id=_tuition_id AND fp.payment_date<w.e GROUP BY fp.fee_id
 ), ledger AS (
 SELECT f.*,s.name,s.class,GREATEST(f.amount-COALESCE(f.discount_amount,0),0) net,CASE WHEN f.status='paid' AND COALESCE(pt.paid,0)=0 AND f.paid_date<w.e THEN GREATEST(f.amount-COALESCE(f.discount_amount,0),0) ELSE COALESCE(pt.paid,0) END paid
 FROM public.student_fees f JOIN public.students s ON s.id=f.student_id LEFT JOIN payment_totals pt ON pt.fee_id=f.id WHERE s.tuition_id=_tuition_id AND f.due_date<w.e
 ), monthly AS (SELECT *,GREATEST(net-paid,0) bal FROM ledger WHERE due_date>=w.d),
 payments AS (SELECT fp.*,s.id sid FROM public.fee_payments fp JOIN public.student_fees f ON f.id=fp.fee_id JOIN public.students s ON s.id=f.student_id WHERE s.tuition_id=_tuition_id AND fp.payment_date>=w.p AND fp.payment_date<w.e),
 class_totals AS (SELECT class,sum(net) expected,sum(LEAST(paid,net)) collected,sum(bal) pending,ROUND(100*sum(LEAST(paid,net))/NULLIF(sum(net),0),1) rate FROM monthly GROUP BY class),
 pending AS (SELECT student_id,name,class,sum(GREATEST(net-paid,0)) pending,min(due_date) since,count(DISTINCT to_char(due_date,'YYYY-MM')) months FROM ledger WHERE net>paid GROUP BY student_id,name,class),
 methods AS (SELECT COALESCE(payment_method,'cash') method,sum(amount) amount,count(*) payments FROM payments WHERE payment_date>=w.d GROUP BY 1),
 reminders AS (SELECT p.* FROM payments p WHERE p.payment_date>=w.d AND EXISTS (SELECT 1 FROM public.whatsapp_logs l WHERE l.tuition_id=_tuition_id AND l.student_id=p.sid AND l.template_name='fee_reminder_v1' AND l.status='sent' AND l.delivery_status<>'failed' AND p.created_at>=l.created_at AND p.payment_date BETWEEN (l.created_at AT TIME ZONE 'Asia/Kolkata')::date AND (l.created_at AT TIME ZONE 'Asia/Kolkata')::date+7)),
 prev AS (SELECT sum(GREATEST(f.amount-COALESCE(f.discount_amount,0),0)) expected,sum(LEAST(GREATEST(f.amount-COALESCE(f.discount_amount,0),0),COALESCE((SELECT sum(p.amount) FROM public.fee_payments p WHERE p.fee_id=f.id AND p.payment_date<w.d),0)+CASE WHEN f.status='paid' AND f.paid_date<w.d AND NOT EXISTS(SELECT 1 FROM public.fee_payments p WHERE p.fee_id=f.id) THEN GREATEST(f.amount-COALESCE(f.discount_amount,0),0) ELSE 0 END)) collected FROM public.student_fees f JOIN public.students s ON s.id=f.student_id WHERE s.tuition_id=_tuition_id AND f.due_date>=w.p AND f.due_date<w.d)
 SELECT jsonb_build_object(
 'expected',COALESCE((SELECT sum(net) FROM monthly),0),'collected',COALESCE((SELECT sum(amount) FROM payments WHERE payment_date>=w.d),0),'allocated_collected',COALESCE((SELECT sum(LEAST(paid,net)) FROM monthly),0),'pending',COALESCE((SELECT sum(bal) FROM monthly),0),'all_pending',COALESCE((SELECT sum(pending) FROM pending),0),
 'previous_collected',COALESCE((SELECT sum(amount) FROM payments WHERE payment_date<w.d),0),'previous_expected',COALESCE((SELECT expected FROM prev),0),'previous_allocated',COALESCE((SELECT collected FROM prev),0),
 'discounts',COALESCE((SELECT sum(discount_amount) FROM monthly),0),'classes',COALESCE((SELECT jsonb_agg(to_jsonb(c) ORDER BY class) FROM class_totals c),'[]'::jsonb),'methods',COALESCE((SELECT jsonb_agg(to_jsonb(m) ORDER BY method) FROM methods m),'[]'::jsonb),
 'pending_students',COALESCE((SELECT jsonb_agg(to_jsonb(p) ORDER BY pending DESC,name) FROM (SELECT * FROM pending ORDER BY pending DESC,name LIMIT 10) p),'[]'::jsonb),'pending_count',(SELECT count(*) FROM pending),'old_pending',COALESCE((SELECT sum(pending) FROM pending WHERE since < (w.d-interval '2 months')::date),0),'old_pending_count',(SELECT count(*) FROM pending WHERE since<(w.d-interval '2 months')::date),
 'whatsapp_enabled',COALESCE((SELECT is_enabled FROM public.tuition_whatsapp_settings WHERE tuition_id=_tuition_id),false),'after_reminder_amount',COALESCE((SELECT sum(amount) FROM reminders),0),'after_reminder_students',(SELECT count(DISTINCT sid) FROM reminders),
 'estimated_late_fees',COALESCE((SELECT sum(COALESCE(cf.late_fee_amount,0)+COALESCE(cf.late_fee_percentage,0)/100*m.bal) FROM monthly m LEFT JOIN public.class_fees cf ON cf.tuition_id=_tuition_id AND cf.class=m.class WHERE m.bal>0 AND m.due_date<w.e-1),0)
 ) INTO v;
 RETURN v;
END $$;

CREATE OR REPLACE FUNCTION public.get_monthly_report_attendance(_tuition_id uuid,_month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 WITH days AS (SELECT * FROM public._monthly_report_days(_tuition_id,w.p,w.e)), cur AS (SELECT * FROM days WHERE date>=w.d),
 stats AS (SELECT student_id,name,class,count(*) marked,count(*) FILTER(WHERE status='absent') absent,ROUND(100.0*count(*) FILTER(WHERE status IN ('present','late'))/count(*),1) rate FROM cur GROUP BY student_id,name,class),
 cls AS (SELECT class,count(DISTINCT date) days,ROUND(100.0*count(*) FILTER(WHERE status IN ('present','late'))/count(*),1) rate FROM cur GROUP BY class),
 absence_groups AS (SELECT *, date-row_number() OVER(PARTITION BY student_id ORDER BY date)::int grp FROM cur WHERE status='absent'),
 streaks AS (SELECT student_id,name,class,count(*) streak,min(date) from_date,max(date) to_date FROM absence_groups GROUP BY student_id,name,class,grp HAVING count(*)>=3),
 longest AS (SELECT DISTINCT ON(student_id) * FROM streaks ORDER BY student_id,streak DESC,from_date)
 SELECT jsonb_build_object('marked',(SELECT count(*) FROM cur),'rate',(SELECT ROUND(100.0*count(*) FILTER(WHERE status IN ('present','late'))/NULLIF(count(*),0),1) FROM cur),'previous_rate',(SELECT ROUND(100.0*count(*) FILTER(WHERE status IN ('present','late'))/NULLIF(count(*),0),1) FROM days WHERE date<w.d),
 'classes',COALESCE((SELECT jsonb_agg(to_jsonb(c) ORDER BY rate DESC,class) FROM cls c),'[]'::jsonb),
 'low',COALESCE((SELECT jsonb_agg(to_jsonb(s) ORDER BY rate,name) FROM stats s WHERE rate<75),'[]'::jsonb),
 'streaks',COALESCE((SELECT jsonb_agg(to_jsonb(s) ORDER BY streak DESC,name) FROM longest s),'[]'::jsonb),
 'perfect',COALESCE((SELECT jsonb_agg(to_jsonb(s) ORDER BY name) FROM (SELECT name,class FROM stats WHERE rate=100 ORDER BY name LIMIT 10) s),'[]'::jsonb),'perfect_count',(SELECT count(*) FROM stats WHERE rate=100)) INTO v;
 RETURN v;
END $$;

CREATE OR REPLACE FUNCTION public.get_monthly_report_tests(_tuition_id uuid,_month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 WITH scores AS (SELECT * FROM public._monthly_report_scores(_tuition_id,w.p,w.e)),cur AS (SELECT * FROM scores WHERE test_date>=w.d),
 tests AS (SELECT test_key,test_name,class,subject,test_date,max_marks,count(student_id) total,count(student_id) FILTER(WHERE NOT is_absent AND score IS NOT NULL) appeared,ROUND(avg(score),1) average,ROUND(max(score)*max_marks/100,1) highest,ROUND(100.0*count(*) FILTER(WHERE score>=40)/NULLIF(count(student_id) FILTER(WHERE NOT is_absent AND score IS NOT NULL),0),1) pass_rate FROM cur GROUP BY test_key,test_name,class,subject,test_date,max_marks),
 students_now AS (SELECT student_id,student_name name,class,ROUND(avg(score),1) average,count(*) FILTER(WHERE is_absent) missed FROM cur WHERE student_id IS NOT NULL GROUP BY student_id,student_name,class),
 students_prev AS (SELECT student_id,avg(score) average FROM scores WHERE test_date<w.d AND student_id IS NOT NULL GROUP BY student_id),
 compared AS (SELECT s.*,ROUND(p.average,1) previous,ROUND(s.average-p.average,1) change FROM students_now s LEFT JOIN students_prev p ON p.student_id=s.student_id),
 ranked AS (SELECT *,row_number() OVER(PARTITION BY class ORDER BY average DESC,name) rank FROM compared WHERE average IS NOT NULL)
 SELECT jsonb_build_object('count',(SELECT count(*) FROM tests),'average',(SELECT ROUND(avg(score),1) FROM cur),'previous_count',(SELECT count(DISTINCT test_key) FROM scores WHERE test_date<w.d),'previous_average',(SELECT ROUND(avg(score),1) FROM scores WHERE test_date<w.d),
 'tests',COALESCE((SELECT jsonb_agg(to_jsonb(t) ORDER BY test_date,test_name) FROM tests t),'[]'::jsonb),'toppers',COALESCE((SELECT jsonb_agg(to_jsonb(t) ORDER BY class,rank) FROM ranked t WHERE rank<=3),'[]'::jsonb),
 'improved',COALESCE((SELECT jsonb_agg(to_jsonb(c) ORDER BY change DESC,name) FROM (SELECT * FROM compared WHERE change>0 ORDER BY change DESC,name LIMIT 5) c),'[]'::jsonb),
 'support',COALESCE((SELECT jsonb_agg(to_jsonb(c) ORDER BY average,name) FROM compared c WHERE average<40 OR change<=-20),'[]'::jsonb),
 'missed',COALESCE((SELECT jsonb_agg(to_jsonb(c) ORDER BY missed DESC,name) FROM compared c WHERE missed>=2),'[]'::jsonb)) INTO v;
 RETURN v;
END $$;

CREATE OR REPLACE FUNCTION public.get_monthly_report_activity(_tuition_id uuid,_month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 WITH periods AS (SELECT 'current' key,w.d d,w.e e UNION ALL SELECT 'previous',w.p,w.d),counts AS (
 SELECT key,
 (SELECT count(*) FROM public.timetable t CROSS JOIN generate_series(x.d::timestamp,(x.e-1)::timestamp,interval '1 day') dt WHERE t.tuition_id=_tuition_id AND ((t.type='special' AND t.specific_date=dt::date) OR (t.type='regular' AND t.day_of_week=extract(dow FROM dt) AND (t.start_date IS NULL OR dt::date>=t.start_date) AND (t.end_date IS NULL OR dt::date<=t.end_date)))) scheduled_classes,
 (SELECT count(*) FROM public.homework h WHERE h.tuition_id=_tuition_id AND h.created_at>=x.d::timestamp AT TIME ZONE 'Asia/Kolkata' AND h.created_at<x.e::timestamp AT TIME ZONE 'Asia/Kolkata') homework,
 (SELECT count(*) FROM public.announcements a WHERE a.tuition_id=_tuition_id AND a.published_at>=x.d::timestamp AT TIME ZONE 'Asia/Kolkata' AND a.published_at<x.e::timestamp AT TIME ZONE 'Asia/Kolkata') announcements,
 (SELECT count(*) FROM public.students s WHERE s.tuition_id=_tuition_id AND s.created_at>=x.d::timestamp AT TIME ZONE 'Asia/Kolkata' AND s.created_at<x.e::timestamp AT TIME ZONE 'Asia/Kolkata') admissions FROM periods x)
 SELECT jsonb_build_object('current',(SELECT to_jsonb(c)-'key' FROM counts c WHERE key='current'),'previous',(SELECT to_jsonb(c)-'key' FROM counts c WHERE key='previous'),
 'admissions',COALESCE((SELECT jsonb_agg(jsonb_build_object('name',name,'class',class,'date',(created_at AT TIME ZONE 'Asia/Kolkata')::date) ORDER BY created_at,name) FROM public.students WHERE tuition_id=_tuition_id AND created_at>=w.d::timestamp AT TIME ZONE 'Asia/Kolkata' AND created_at<w.e::timestamp AT TIME ZONE 'Asia/Kolkata'),'[]'::jsonb)) INTO v;
 RETURN v;
END $$;

CREATE OR REPLACE FUNCTION public.get_monthly_report_faculty(_tuition_id uuid,_month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 WITH earned AS (SELECT faculty_id,count(*) classes,sum(hours) hours,sum(amount) earned FROM public.faculty_sessions WHERE tuition_id=_tuition_id AND session_date>=w.d AND session_date<w.e GROUP BY faculty_id),
 paid AS (SELECT faculty_id,sum(amount) paid FROM public.faculty_payments WHERE tuition_id=_tuition_id AND payment_date>=w.d AND payment_date<w.e GROUP BY faculty_id),
 teachers AS (SELECT f.name,e.*,COALESCE(p.paid,0) paid,GREATEST(e.earned-COALESCE(p.paid,0),0) pending FROM earned e JOIN public.faculty f ON f.id=e.faculty_id LEFT JOIN paid p ON p.faculty_id=e.faculty_id)
 SELECT jsonb_build_object('sessions',COALESCE((SELECT sum(classes) FROM earned),0),'earned',COALESCE((SELECT sum(earned) FROM earned),0),'paid',COALESCE((SELECT sum(paid) FROM teachers),0),'pending',COALESCE((SELECT sum(pending) FROM teachers),0),
 'previous_earned',COALESCE((SELECT sum(amount) FROM public.faculty_sessions WHERE tuition_id=_tuition_id AND session_date>=w.p AND session_date<w.d),0),'teachers',COALESCE((SELECT jsonb_agg(to_jsonb(t) ORDER BY name) FROM teachers t),'[]'::jsonb)) INTO v;
 RETURN v;
END $$;

CREATE OR REPLACE FUNCTION public.get_monthly_report_communication(_tuition_id uuid,_month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 WITH logs AS (SELECT *,created_at>=w.d::timestamp AT TIME ZONE 'Asia/Kolkata' current FROM public.whatsapp_logs WHERE tuition_id=_tuition_id AND created_at>=w.p::timestamp AT TIME ZONE 'Asia/Kolkata' AND created_at<w.e::timestamp AT TIME ZONE 'Asia/Kolkata')
 SELECT jsonb_build_object('enabled',COALESCE((SELECT is_enabled FROM public.tuition_whatsapp_settings WHERE tuition_id=_tuition_id),false),'total',count(*) FILTER(WHERE current),'previous_total',count(*) FILTER(WHERE NOT current),'fee',count(*) FILTER(WHERE current AND template_name='fee_reminder_v1'),'absence',count(*) FILTER(WHERE current AND template_name='absence_alert_v1'),'test',count(*) FILTER(WHERE current AND template_name='test_result_v1'),'failed',count(*) FILTER(WHERE current AND delivery_status='failed'),'delivered',count(*) FILTER(WHERE current AND delivery_status IN ('delivered','read')),'read',count(*) FILTER(WHERE current AND delivery_status='read'),'delivered_rate',ROUND(100.0*count(*) FILTER(WHERE current AND delivery_status IN ('delivered','read'))/NULLIF(count(*) FILTER(WHERE current),0),1),'read_rate',ROUND(100.0*count(*) FILTER(WHERE current AND delivery_status='read')/NULLIF(count(*) FILTER(WHERE current),0),1)) INTO v FROM logs;
 RETURN v;
END $$;

CREATE OR REPLACE FUNCTION public.get_monthly_report_attendance_sheet(_tuition_id uuid,_month date,_offset integer DEFAULT 0) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 IF _offset<0 THEN RAISE EXCEPTION 'Invalid offset'; END IF;
 WITH roster AS (SELECT s.id,s.name,concat(s.class,CASE WHEN d.name IS NOT NULL THEN ' '||d.name ELSE '' END) class,s.roll_no FROM public.students s LEFT JOIN public.divisions d ON d.id=s.division_id WHERE s.tuition_id=_tuition_id AND s.created_at<w.e::timestamp AT TIME ZONE 'Asia/Kolkata' ORDER BY s.class,d.name,s.roll_no,s.name,s.id LIMIT 300 OFFSET _offset)
 SELECT COALESCE(jsonb_agg(jsonb_build_object('id',r.id,'name',r.name,'class',r.class,'roll',r.roll_no,'days',COALESCE((SELECT jsonb_agg(jsonb_build_object('date',a.date,'status',a.status) ORDER BY a.date) FROM public._monthly_report_days(_tuition_id,w.d,w.e) a WHERE a.student_id=r.id),'[]'::jsonb)) ORDER BY r.class,r.roll_no,r.name),'[]'::jsonb) INTO v FROM roster r;
 RETURN v;
END $$;

REVOKE ALL ON FUNCTION public.get_monthly_report_summary(uuid,date),public.get_monthly_report_fees(uuid,date),public.get_monthly_report_attendance(uuid,date),public.get_monthly_report_tests(uuid,date),public.get_monthly_report_activity(uuid,date),public.get_monthly_report_faculty(uuid,date),public.get_monthly_report_communication(uuid,date),public.get_monthly_report_attendance_sheet(uuid,date,integer) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.get_monthly_report_summary(uuid,date),public.get_monthly_report_fees(uuid,date),public.get_monthly_report_attendance(uuid,date),public.get_monthly_report_tests(uuid,date),public.get_monthly_report_activity(uuid,date),public.get_monthly_report_faculty(uuid,date),public.get_monthly_report_communication(uuid,date),public.get_monthly_report_attendance_sheet(uuid,date,integer) TO authenticated,service_role;