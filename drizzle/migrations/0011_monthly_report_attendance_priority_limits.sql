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
 'low',COALESCE((SELECT jsonb_agg(to_jsonb(s) ORDER BY rate,name) FROM (SELECT * FROM stats WHERE rate<75 ORDER BY rate,name LIMIT 20) s),'[]'::jsonb),
 'low_count',(SELECT count(*) FROM stats WHERE rate<75),
 'streaks',COALESCE((SELECT jsonb_agg(to_jsonb(s) ORDER BY streak DESC,name) FROM (SELECT * FROM longest ORDER BY streak DESC,name LIMIT 20) s),'[]'::jsonb),
 'streak_count',(SELECT count(*) FROM longest),
 'perfect',COALESCE((SELECT jsonb_agg(to_jsonb(s) ORDER BY name) FROM (SELECT name,class FROM stats WHERE rate=100 ORDER BY name LIMIT 10) s),'[]'::jsonb),'perfect_count',(SELECT count(*) FROM stats WHERE rate=100)) INTO v;
 RETURN v;
END $$;
REVOKE ALL ON FUNCTION public.get_monthly_report_attendance(uuid,date) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.get_monthly_report_attendance(uuid,date) TO authenticated,service_role;