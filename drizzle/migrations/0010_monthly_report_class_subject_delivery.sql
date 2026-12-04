CREATE OR REPLACE FUNCTION public.get_monthly_report_delivery(_tuition_id uuid,_month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 WITH attendance AS MATERIALIZED (
 SELECT a.date,s.class,a.subject_id,a.faculty_id,count(DISTINCT s.id) students
 FROM public.student_attendance a JOIN public.students s ON s.id=a.student_id
 WHERE s.tuition_id=_tuition_id AND a.date>=w.d AND a.date<w.e
 GROUP BY a.date,s.class,a.subject_id,a.faculty_id
 ), logs AS MATERIALIZED (
 SELECT session_date date,class,subject_id,faculty_id,count(*) sessions,sum(hours) hours
 FROM public.faculty_sessions WHERE tuition_id=_tuition_id AND session_date>=w.d AND session_date<w.e
 GROUP BY session_date,class,subject_id,faculty_id
 ), merged AS (
 SELECT COALESCE(a.date,l.date) date,COALESCE(a.class,l.class) class,COALESCE(a.subject_id,l.subject_id) subject_id,COALESCE(a.faculty_id,l.faculty_id) faculty_id,
 GREATEST(COALESCE(l.sessions,0),CASE WHEN a.date IS NOT NULL THEN 1 ELSE 0 END) sessions,
 COALESCE(l.hours,0) logged_hours,l.date IS NOT NULL has_log,a.date IS NOT NULL has_attendance,COALESCE(a.students,0) students
 FROM attendance a FULL JOIN logs l ON a.date=l.date AND a.class=l.class AND a.subject_id IS NOT DISTINCT FROM l.subject_id AND a.faculty_id IS NOT DISTINCT FROM l.faculty_id
 ), duration AS (
 SELECT m.*,CASE WHEN m.has_log THEN m.logged_hours ELSE COALESCE(t.hours,1.5) END hours,
 CASE WHEN m.has_log THEN 'logged' WHEN t.hours IS NOT NULL THEN 'timetable' ELSE 'default' END source
 FROM merged m LEFT JOIN LATERAL (
 SELECT CASE WHEN count(*)=1 THEN max(EXTRACT(epoch FROM (tt.end_time-tt.start_time))/3600) END hours
 FROM public.timetable tt WHERE tt.tuition_id=_tuition_id AND tt.class=m.class AND tt.subject_id=m.subject_id AND tt.faculty_id=m.faculty_id AND tt.end_time>tt.start_time
 AND ((tt.type='special' AND tt.specific_date=m.date) OR (tt.type='regular' AND tt.day_of_week=extract(dow FROM m.date) AND (tt.start_date IS NULL OR tt.start_date<=m.date) AND (tt.end_date IS NULL OR tt.end_date>=m.date)))
 ) t ON NOT m.has_log
 ), class_subject_counts AS (
 SELECT d.class,d.subject_id,COALESCE(s.name,'Subject not recorded') subject,sum(d.sessions) classes,round(sum(d.hours),2) hours,round(sum(d.logged_hours),2) logged_hours
 FROM duration d LEFT JOIN public.subjects s ON s.id=d.subject_id AND s.tuition_id=_tuition_id GROUP BY d.class,d.subject_id,s.name
 ), class_counts AS (
 SELECT class,sum(sessions) classes,round(sum(hours),2) hours,count(DISTINCT date) teaching_days FROM duration GROUP BY class
 )
 SELECT jsonb_build_object('classes',COALESCE((SELECT sum(sessions) FROM duration),0),'hours',COALESCE((SELECT round(sum(hours),2) FROM duration),0),
 'logged_hours',COALESCE((SELECT round(sum(logged_hours),2) FROM duration),0),'timetable_hours',COALESCE((SELECT round(sum(hours),2) FROM duration WHERE source='timetable'),0),
 'default_hours',COALESCE((SELECT round(sum(hours),2) FROM duration WHERE source='default'),0),'estimated_sessions',(SELECT count(*) FROM duration WHERE source<>'logged'),
 'attendance_sessions',(SELECT count(*) FROM attendance),'logged_sessions',COALESCE((SELECT sum(sessions) FROM logs),0),
 'teaching_days',(SELECT count(DISTINCT date) FROM duration),'unidentified_sessions',COALESCE((SELECT sum(sessions) FROM duration WHERE subject_id IS NULL OR faculty_id IS NULL),0),
 'active_students',(SELECT count(DISTINCT a.student_id) FROM public.student_attendance a JOIN public.students s ON s.id=a.student_id WHERE s.tuition_id=_tuition_id AND a.date>=w.d AND a.date<w.e AND a.status IN ('present','late')),
 'class_subjects',COALESCE((SELECT jsonb_agg(to_jsonb(s)-'subject_id' ORDER BY class,subject) FROM class_subject_counts s),'[]'::jsonb),
 'by_class',COALESCE((SELECT jsonb_agg(to_jsonb(c) ORDER BY class) FROM class_counts c),'[]'::jsonb)) INTO v;
 RETURN v;
END $$;
REVOKE ALL ON FUNCTION public.get_monthly_report_delivery(uuid,date) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.get_monthly_report_delivery(uuid,date) TO authenticated,service_role;