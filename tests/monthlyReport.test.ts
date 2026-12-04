import {describe,expect,test} from 'bun:test';
import {defaultReportMonth,indiaDate,collectionRate,statusFor,needsTestSupport,attended,buildMonthlyReport,PASS_PERCENT} from '../src/lib/monthlyReportInsights';
import {getAttendanceSummary} from '../src/lib/attendance';
describe('monthly center report rules',()=>{
  test('first five India days default to the previous full month',()=>{expect(defaultReportMonth(new Date('2026-12-05T18:29:00Z'))).toBe('2026-11');});
  test('after day five the current India month is used',()=>{expect(defaultReportMonth(new Date('2026-12-05T18:30:00Z'))).toBe('2026-12');});
  test('January rolls back to December of the previous year',()=>{expect(defaultReportMonth(new Date('2027-01-02T00:00:00Z'))).toBe('2026-12');});
  test('India month boundary is not the browser UTC month',()=>{expect(indiaDate(new Date('2026-11-30T18:30:00Z'))).toBe('2026-12-01');});
  test('present and late are attended but absent and excused are not',()=>{expect(['present','late','absent','excused'].map(attended)).toEqual([true,true,false,false]);});
  test('multiple subjects collapse to one day with present first',()=>{expect(getAttendanceSummary([{date:'2026-11-02',status:'absent'},{date:'2026-11-02',status:'present'},{date:'2026-11-03',status:'late'},{date:'2026-11-04',status:'excused'}]).attendanceRate).toBeCloseTo(200/3);});
  test('fees use 90 and 70 percent thresholds',()=>{expect([90,89,70,69].map(v=>statusFor(v,90,70))).toEqual(['good','warning','warning','poor']);});
  test('attendance uses 85 and 75 percent thresholds',()=>{expect([85,84,75,74].map(v=>statusFor(v,85,75))).toEqual(['good','warning','warning','poor']);});
  test('needs support below 40 percent or a 20 point fall',()=>{expect(PASS_PERCENT).toBe(40);expect(needsTestSupport(39,null)).toBe(true);expect(needsTestSupport(40,null)).toBe(false);expect(needsTestSupport(60,80)).toBe(true);expect(needsTestSupport(61,80)).toBe(false);});
  test('old-month payments cannot inflate this-month collection rate',()=>{expect(collectionRate(1000,770)).toBe(77);expect(collectionRate(0,1000)).toBe(0);expect(collectionRate(1000,1500)).toBe(100);});
  test('empty operational sections are omitted but a zero-exam month remains explicit',()=>{const sections=buildMonthlyReport({attendance:{marked:0},tests:{count:0,weekly_count:0,term_count:0},faculty:{sessions:0},communication:{enabled:true,total:0},activity:{current:{homework:0}}});expect(sections.map(s=>s.key)).toEqual(['tests']);expect(sections[0].sentences[0]).toBe('No tests or examinations were recorded for this month.');});
  test('disabled WhatsApp remains hidden even with old logs',()=>{expect(buildMonthlyReport({communication:{enabled:false,total:5}})).toEqual([]);});
});
