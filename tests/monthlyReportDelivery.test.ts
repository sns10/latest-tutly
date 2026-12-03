import { describe, expect, test } from 'bun:test';
import { buildMonthlyReport, studentsNeedingCare, subjectDelivery } from '../src/lib/monthlyReportInsights';

describe('monthly work and student care', () => {
  test('subject totals combine class-specific subjects despite case and whitespace differences', () => {
    expect(subjectDelivery([{subject:'CHEMISTRY ',classes:9,hours:13.5,logged_hours:0},{subject:'Chemistry',classes:4,hours:6,logged_hours:0}])).toEqual([{subject:'Chemistry',classes:13,hours:19.5,logged_hours:0}]);
  });
  test('summary uses recorded classes and teaching hours rather than scheduled classes', () => {
    const summary = buildMonthlyReport({summary:{students:90},delivery:{classes:12,hours:18,active_students:80},activity:{current:{scheduled_classes:40}}})[0];
    expect(summary.metrics[0].value).toBe('12');
    expect(summary.metrics[1].value).toBe('18');
    expect(summary.metrics[4].value).toBe('80');
  });
  test('estimated and manually logged hours remain distinct numeric values', () => {
    const delivery = buildMonthlyReport({delivery:{classes:3,hours:5,logged_hours:2,timetable_hours:1.5,default_hours:1.5,estimated_sessions:2}})[0];
    expect(delivery.metrics.slice(2).map(m=>m.value)).toEqual(['5','2','1.5','1.5']);
  });
  test('care combines academic, low attendance, missed tests and absence streaks per student ID', () => {
    const r = {student_id:'student-1',name:'Amina',class:'10',average:35};
    const care = studentsNeedingCare({tests:{support:[{...r,reason:'Below 40% average'}],missed:[{...r,missed:2}]},attendance:{low:[{...r,rate:60}],streaks:[{...r,streak:3}]}});
    expect(care).toHaveLength(1);
    expect(care[0].reasons).toHaveLength(4);
    expect(care[0].average).toBe(35);
    expect(care[0].attendance).toBe(60);
  });
  test('same names are not merged across separate student records', () => {
    expect(studentsNeedingCare({attendance:{low:[{student_id:'a',name:'Same Name',class:'10',rate:60},{student_id:'b',name:'Same Name',class:'10',rate:70}]}})).toHaveLength(2);
  });
  test('students with no support or attendance flag are not assigned a care need', () => {
    expect(studentsNeedingCare({tests:{toppers:[{student_id:'a',name:'Amina',class:'10',average:90}]}})).toEqual([]);
  });
  test('zero recorded sessions remains zero even when timetable has scheduled classes', () => {
    const report=buildMonthlyReport({delivery:{classes:0,hours:0},activity:{current:{scheduled_classes:50}}});
    expect(report.find(s=>s.key==='delivery')?.metrics[0].value).toBe('0');
  });
});