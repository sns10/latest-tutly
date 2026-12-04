CREATE OR REPLACE FUNCTION public.get_monthly_report_tests(_tuition_id uuid,_month date) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE w record; v jsonb;
BEGIN
 SELECT * INTO w FROM public._monthly_report_window(_tuition_id,_month);
 WITH scores AS MATERIALIZED (SELECT * FROM public._monthly_report_scores(_tuition_id,w.p,w.e)),cur AS (SELECT * FROM scores WHERE test_date>=w.d),
 tests AS (
 SELECT test_key,test_name,CASE WHEN position(':' IN test_key)>0 THEN 'Term exam' ELSE 'Weekly test' END test_type,class,subject,test_date,max_marks,
 count(student_id) total,count(student_id) FILTER(WHERE NOT is_absent AND score IS NOT NULL) appeared,ROUND(avg(score),1) average,
 ROUND(max(score)*max_marks/100,1) highest,ROUND(100.0*count(*) FILTER(WHERE score>=40)/NULLIF(count(student_id) FILTER(WHERE NOT is_absent AND score IS NOT NULL),0),1) pass_rate
 FROM cur GROUP BY test_key,test_name,class,subject,test_date,max_marks
 ),
 students_now AS (SELECT student_id,student_name name,class,avg(score) raw_average,ROUND(avg(score),1) average,count(score) submissions,count(*) FILTER(WHERE is_absent) missed FROM cur WHERE student_id IS NOT NULL GROUP BY student_id,student_name,class),
 students_prev AS (SELECT student_id,avg(score) average FROM scores WHERE test_date<w.d AND student_id IS NOT NULL GROUP BY student_id),
 compared AS (
 SELECT s.*,ROUND(p.average,1) previous,ROUND(s.raw_average-p.average,1) change,s.raw_average-p.average raw_change,
 concat_ws('; ',CASE WHEN s.raw_average<40 THEN 'Below 40% average' END,CASE WHEN s.raw_average-p.average<=-20 THEN 'Score dropped by 20+ points' END) reason
 FROM students_now s LEFT JOIN students_prev p ON p.student_id=s.student_id
 ),
 ranked AS (SELECT *,row_number() OVER(PARTITION BY class ORDER BY raw_average DESC,name,student_id) rank FROM compared WHERE average IS NOT NULL),
 overall AS (SELECT *,row_number() OVER(ORDER BY raw_average DESC,name,student_id) center_rank FROM compared WHERE average IS NOT NULL),
 subjects AS (SELECT subject,count(DISTINCT test_key) tests,count(score) submissions,ROUND(avg(score),1) average,ROUND(100.0*count(*) FILTER(WHERE score>=40)/NULLIF(count(score),0),1) pass_rate FROM cur GROUP BY subject)
 SELECT jsonb_build_object(
 'count',(SELECT count(*) FROM tests),'weekly_count',(SELECT count(*) FROM tests WHERE test_type='Weekly test'),'term_count',(SELECT count(*) FROM tests WHERE test_type='Term exam'),
 'average',(SELECT ROUND(avg(score),1) FROM cur),'previous_count',(SELECT count(DISTINCT test_key) FROM scores WHERE test_date<w.d),'previous_average',(SELECT ROUND(avg(score),1) FROM scores WHERE test_date<w.d),
 'pass_rate',(SELECT ROUND(100.0*count(*) FILTER(WHERE score>=40)/NULLIF(count(score),0),1) FROM cur),'submissions',(SELECT count(score) FROM cur),
 'support_count',(SELECT count(*) FROM compared WHERE raw_average<40 OR raw_change<=-20),'missed_count',(SELECT count(*) FROM compared WHERE missed>=2),
 'subjects',COALESCE((SELECT jsonb_agg(to_jsonb(s) ORDER BY subject) FROM subjects s),'[]'::jsonb),
 'overall_toppers',COALESCE((SELECT jsonb_agg(to_jsonb(t)-'raw_average'-'raw_change' ORDER BY center_rank) FROM overall t WHERE center_rank<=5),'[]'::jsonb),
 'tests',COALESCE((SELECT jsonb_agg(to_jsonb(t) ORDER BY test_date,test_name,class,subject) FROM tests t),'[]'::jsonb),
 'toppers',COALESCE((SELECT jsonb_agg(to_jsonb(t)-'raw_average'-'raw_change' ORDER BY class,rank) FROM ranked t WHERE rank<=3),'[]'::jsonb),
 'improved',COALESCE((SELECT jsonb_agg(to_jsonb(c)-'raw_average'-'raw_change' ORDER BY raw_change DESC,name) FROM (SELECT * FROM compared WHERE raw_change>0 ORDER BY raw_change DESC,name LIMIT 5) c),'[]'::jsonb),
 'support',COALESCE((SELECT jsonb_agg(to_jsonb(c)-'raw_average'-'raw_change' ORDER BY raw_average,name) FROM (SELECT * FROM compared WHERE raw_average<40 OR raw_change<=-20 ORDER BY raw_average,name LIMIT 20) c),'[]'::jsonb),
 'missed',COALESCE((SELECT jsonb_agg(to_jsonb(c)-'raw_average'-'raw_change' ORDER BY missed DESC,name) FROM (SELECT * FROM compared WHERE missed>=2 ORDER BY missed DESC,name LIMIT 20) c),'[]'::jsonb)
 ) INTO v;
 RETURN v;
END $$;
REVOKE ALL ON FUNCTION public.get_monthly_report_tests(uuid,date) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.get_monthly_report_tests(uuid,date) TO authenticated,service_role;