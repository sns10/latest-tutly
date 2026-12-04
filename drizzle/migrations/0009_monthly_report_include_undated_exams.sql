CREATE OR REPLACE FUNCTION public._monthly_report_scores(_tuition_id uuid, _from date, _to date)
RETURNS TABLE(test_key text, test_name text, class text, subject text, test_date date, max_marks numeric, student_id uuid, student_name text, score numeric, is_absent boolean)
LANGUAGE sql STABLE SET search_path = public AS $$
 WITH entry_dates AS (
  SELECT term_exam_id,subject_id,MIN((created_at AT TIME ZONE 'Asia/Kolkata')::date) entry_date
  FROM public.term_exam_results GROUP BY term_exam_id,subject_id
 )
 SELECT w.id::text,w.name,w.class,w.subject,w.test_date,w.max_marks,s.id,s.name,
 CASE WHEN r.is_absent THEN NULL ELSE r.marks/NULLIF(w.max_marks,0)*100 END,r.is_absent
 FROM public.weekly_tests w
 LEFT JOIN public.student_test_results r ON r.test_id=w.id
 LEFT JOIN public.students s ON s.id=r.student_id AND s.tuition_id=_tuition_id
 WHERE w.tuition_id=_tuition_id AND w.test_date>=_from AND w.test_date<_to AND (r.student_id IS NULL OR s.id IS NOT NULL)
 UNION ALL
 SELECT t.id::text||':'||ts.subject_id::text,t.name||' (Term)',t.class,su.name,
 COALESCE(ts.exam_date,t.start_date,ed.entry_date,(t.created_at AT TIME ZONE 'Asia/Kolkata')::date),
 ts.max_marks,s.id,s.name,CASE WHEN r.is_absent THEN NULL ELSE r.marks/NULLIF(ts.max_marks,0)*100 END,r.is_absent
 FROM public.term_exams t
 JOIN public.term_exam_subjects ts ON ts.term_exam_id=t.id
 JOIN public.subjects su ON su.id=ts.subject_id
 LEFT JOIN entry_dates ed ON ed.term_exam_id=t.id AND ed.subject_id=ts.subject_id
 LEFT JOIN public.term_exam_results r ON r.term_exam_id=t.id AND r.subject_id=ts.subject_id
 LEFT JOIN public.students s ON s.id=r.student_id AND s.tuition_id=_tuition_id
 WHERE t.tuition_id=_tuition_id
 AND COALESCE(ts.exam_date,t.start_date,ed.entry_date,(t.created_at AT TIME ZONE 'Asia/Kolkata')::date)>=_from
 AND COALESCE(ts.exam_date,t.start_date,ed.entry_date,(t.created_at AT TIME ZONE 'Asia/Kolkata')::date)<_to
 AND (r.student_id IS NULL OR s.id IS NOT NULL)
$$;
REVOKE ALL ON FUNCTION public._monthly_report_scores(uuid,date,date) FROM PUBLIC,anon,authenticated;