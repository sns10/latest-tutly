export const REPORT_SECTIONS = ['summary', 'delivery', 'tests', 'attendance', 'fees', 'activity', 'faculty', 'communication'] as const;
export type ReportKey = typeof REPORT_SECTIONS[number];
export const PASS_PERCENT = 40;
export const ATTENDANCE_WARNING_PERCENT = 75;
export const SCORE_DROP_POINTS = 20;
export type Row = Record<string, string | number | null>;
export interface ReportData {
  [key: string]: number | string | boolean | null | Row[] | Record<string, number>;
}
export type ReportResults = Partial<Record<ReportKey, ReportData>>;
export interface ReportMetric { label: string; value: string; change?: string; positive?: boolean }
export interface ReportTable { title: string; headers: string[]; rows: string[][]; statusColumn?: number; good?: number; warning?: number }
export interface ReportSection { key: ReportKey; title: string; sentences: string[]; metrics: ReportMetric[]; tables: ReportTable[]; attention: string[]; progress?: number }
export const n = (data: ReportData | undefined, key: string): number => Number(data?.[key] ?? 0);
export const list = (data: ReportData | undefined, key: string): Row[] => Array.isArray(data?.[key]) ? data[key] as Row[] : [];
export const rupees = (value: number): string => `₹${value.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
export const percent = (value: unknown): string => value == null ? '—' : `${Number(value).toLocaleString('en-IN', { maximumFractionDigits: 1 })}%`;
export const reportDate = (value: unknown): string => value ? new Date(`${String(value).slice(0,10)}T12:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Kolkata' }) : '—';
export function indiaDate(now = new Date()): string { return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now); }
export function defaultReportMonth(now = new Date()): string {
  const [y,m,d] = indiaDate(now).split('-').map(Number);
  return d <= 5 ? new Date(Date.UTC(y,m-2,1)).toISOString().slice(0,7) : `${y}-${String(m).padStart(2,'0')}`;
}
export function monthTitle(month: string, now = new Date()): string {
  const name = new Date(`${month}-01T12:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' });
  return name + (month === indiaDate(now).slice(0,7) ? ' (so far)' : '');
}
export function statusFor(rate: number, good: number, warning: number): 'good' | 'warning' | 'poor' { return rate >= good ? 'good' : rate >= warning ? 'warning' : 'poor'; }
export function needsTestSupport(average: number, previous: number | null): boolean { return average < PASS_PERCENT || (previous !== null && average - previous <= -SCORE_DROP_POINTS); }
export function attended(status: string): boolean { return status === 'present' || status === 'late'; }
export function collectionRate(expected: number, allocated: number): number { return expected > 0 ? Math.min(100,Math.max(0,allocated/expected*100)) : 0; }
export interface CareStudent { id: string; name: string; class: string; average: number | null; attendance: number | null; reasons: string[] }
export function subjectDelivery(rows: Row[]): Row[] {
  const subjects = new Map<string, Row>();
  for (const row of rows) {
    const subject = String(row.subject ?? 'Subject not recorded').trim().replace(/\s+/g,' ').toLocaleLowerCase('en-IN');
    const group = subjects.get(subject) ?? {subject:subject.replace(/\b\w/g,c=>c.toUpperCase()),classes:0,hours:0,logged_hours:0};
    for (const key of ['classes','hours','logged_hours']) group[key]=Number(group[key])+Number(row[key]??0);
    subjects.set(subject,group);
  }
  return [...subjects.values()].sort((a,b)=>Number(b.classes)-Number(a.classes)||String(a.subject).localeCompare(String(b.subject)));
}
export function studentsNeedingCare(results: ReportResults): CareStudent[] {
  const students = new Map<string, CareStudent>();
  const add = (row: Row, reason: string, score = false, attendance = false) => {
    if (!row.student_id) return;
    const id = String(row.student_id);
    const student = students.get(id) ?? { id, name: String(row.name), class: String(row.class), average: null, attendance: null, reasons: [] };
    if (score && row.average != null) student.average = Number(row.average);
    if (attendance && row.rate != null) student.attendance = Number(row.rate);
    if (!student.reasons.includes(reason)) student.reasons.push(reason);
    students.set(id, student);
  };
  list(results.tests, 'support').forEach(r => add(r, String(r.reason || 'Academic support'), true));
  list(results.tests, 'missed').forEach(r => add(r, `${r.missed} tests missed`, true));
  list(results.attendance, 'low').forEach(r => add(r, `Attendance below ${ATTENDANCE_WARNING_PERCENT}%`, false, true));
  list(results.attendance, 'streaks').forEach(r => add(r, `${r.streak} consecutive absent days`));
  return [...students.values()].sort((a,b) => b.reasons.length-a.reasons.length || (a.average??100)-(b.average??100) || a.name.localeCompare(b.name));
}
const table = (title: string, headers: string[], rows: Row[], keys: string[], money: string[] = [], rates: string[] = [], dates: string[] = []): ReportTable => ({ title, headers, rows: rows.map(r => keys.map(k => money.includes(k) ? rupees(Number(r[k] ?? 0)) : rates.includes(k) ? percent(r[k]) : dates.includes(k) ? reportDate(r[k]) : String(r[k] ?? '—'))) });
function metric(label: string, value: number | null, previous?: number | null, kind: 'number' | 'money' | 'percent' = 'number', higherGood = true): ReportMetric {
  const display = (x: number) => kind === 'money' ? rupees(x) : kind === 'percent' ? percent(x) : x.toLocaleString('en-IN');
  const diff = value != null && previous != null ? value-previous : null;
  return { label, value: value == null ? '—' : display(value), ...(diff == null ? {} : {change: diff === 0 ? 'No change from last month' : `${diff>0?'▲':'▼'} ${display(Math.abs(diff))}${kind==='percent'?' points':''} vs last month`, positive: higherGood ? diff>=0 : diff<=0}) };
}
const comparison = (current: unknown, previous: unknown) => previous == null ? '' : ` Last month it was ${percent(previous)}.`;
export function buildReportSection(key: ReportKey, results: ReportResults): ReportSection | null {
  const d = results[key]; if (!d) return null;
  const out: ReportSection = { key, title: '', sentences: [], metrics: [], tables: [], attention: [] };
  if (key === 'summary') {
    const f = results.fees, a = results.attendance, t = results.tests, c = results.communication, delivery = results.delivery;
    const care = studentsNeedingCare(results);
    out.title = 'The Month in Brief';
    out.metrics = [metric('Classes recorded',delivery?n(delivery,'classes'):null),metric(delivery&&n(delivery,'estimated_sessions')?'Teaching hours · includes estimates':'Teaching hours · logged',delivery?n(delivery,'hours'):null),metric('Tests conducted',t?n(t,'count'):null,t && !d.first_month?n(t,'previous_count'):null),metric('Average test score',t?.average==null?null:n(t,'average'),t?.previous_average==null?null:n(t,'previous_average'),'percent'),metric('Students who attended',delivery?n(delivery,'active_students'):null),metric('Students needing care',care.length,undefined,'number',false)];
    if (delivery) out.sentences.push(`${n(delivery,'classes')} class sessions were recorded across ${n(delivery,'teaching_days')} days${t?`, with ${n(t,'count')} tests conducted`:''}. ${n(delivery,'hours')} teaching hours ${n(delivery,'estimated_sessions')?'include estimates for sessions without teacher hour logs':'come from teacher hour logs'}.`);
    if (t?.average!=null) out.sentences.push(`The center's average test score was ${percent(t.average)}${t.pass_rate==null?'':`, with ${percent(t.pass_rate)} of scored submissions passing`}. ${care.length} students need academic or attendance follow-up.`);
    if (n(d,'new_students')) out.sentences.push(`${n(d,'new_students')} new students joined this month.`);
    if (a && n(a,'perfect_count')) out.sentences.push(`${n(a,'perfect_count')} students had perfect attendance.`);
    if (c && n(c,'delivered')) out.sentences.push(`${n(c,'delivered')} WhatsApp messages reached parents.`);
    if (f && n(f,'collected')>n(f,'previous_collected') && n(f,'previous_collected')>0) out.sentences.push(`Fees collected rose by ${rupees(n(f,'collected')-n(f,'previous_collected'))} from last month.`);
    if (d.first_month) out.sentences.unshift('This is your first month on Tutly.');
    out.sentences = out.sentences.slice(0,5);
    if (care.length) out.tables.push({title:`Student care priorities · ${care.length} students${care.length>10?' (first 10 shown; full lists below)':''}`,headers:['Student','Class','Average','Attendance','Follow-up reason'],rows:care.slice(0,10).map(s=>[s.name,s.class,percent(s.average),percent(s.attendance),s.reasons.join('; ')])});
    if (f && n(f,'old_pending')) out.attention.push(`${rupees(n(f,'old_pending'))} pending for more than 2 months (${n(f,'old_pending_count')} students).`);
    out.attention.push(...list(a,'classes').filter(r=>Number(r.rate)<75).slice(0,2).map(r=>`Class ${r.class} attendance was ${percent(r.rate)}.`), ...list(a,'streaks').slice(0,2).map(r=>`${r.name} missed ${r.streak} days in a row.`),...list(t,'support').slice(0,2).map(r=>`${r.name} needs support: average score ${percent(r.average)}.`));
    out.attention=out.attention.slice(0,5);
  } else if (key === 'delivery') {
    out.title='Teaching Work Recorded';
    out.metrics=[metric('Class sessions',n(d,'classes')),metric('Teaching days',n(d,'teaching_days')),metric('Total hours · logged + estimated',n(d,'hours')),metric('Teacher-logged hours',n(d,'logged_hours')),metric('Timetable-estimated hours',n(d,'timetable_hours')),metric('Default-estimated hours',n(d,'default_hours'))];
    out.sentences=[`Classes use attendance records or teacher session logs, not schedules alone. Matching date, class, subject and teacher records count once; separate logged sessions are retained.`, `Hours use teacher logs first, then a single matching timetable duration, otherwise 1.5 hours per recorded session. ${n(d,'estimated_sessions')} sessions have estimated hours.`];
    if(!n(d,'classes'))out.sentences=['No attendance or teacher sessions were recorded for this month. Scheduled classes alone do not prove teaching took place.'];
    else out.sentences.push('Attendance cannot distinguish repeated same-day sessions or divisions for the same class, subject and teacher. Missing subject or teacher details can prevent matching with hour logs; totals reflect recorded evidence, not independently verified delivery.');
    if(n(d,'unidentified_sessions'))out.attention.push(`${n(d,'unidentified_sessions')} sessions have no subject or teacher recorded. Complete session details improve subject counts and matching.`);
    out.tables.push(table('Subject-wise classes and hours',['Subject','Classes','Total hours','Logged hours'],subjectDelivery(list(d,'subjects')),['subject','classes','hours','logged_hours']));
    out.tables.push(table('Class-wise teaching work',['Class','Classes','Teaching days','Total hours'],list(d,'by_class'),['class','classes','teaching_days','hours']));
  } else if (key === 'fees') {
    if (!n(d,'expected') && !n(d,'collected') && !n(d,'all_pending')) return null;
    out.title='Fees'; const rate = collectionRate(n(d,'expected'),n(d,'allocated_collected'));
    out.metrics=[metric('Expected this month',n(d,'expected'),results.summary?.first_month?null:n(d,'previous_expected'),'money'),metric('Collected this month',n(d,'collected'),results.summary?.first_month?null:n(d,'previous_collected'),'money'),metric('Still to collect · this month',n(d,'pending'),results.summary?.first_month?null:n(d,'previous_pending'),'money',false)];
    if (n(d,'expected')) { out.progress=rate; out.sentences.push(`${percent(rate)} of this month's recorded fees are settled.${n(d,'previous_expected') ? ` Last month it was ${percent(collectionRate(n(d,'previous_expected'),n(d,'previous_allocated')))}.`:''}`); }
    out.sentences.push(`All-month outstanding: ${rupees(n(d,'all_pending'))} across ${n(d,'pending_count')} students. Collections include payments for earlier fee months.`);
    out.tables.push(table('How fees were paid',['Method','Amount','Payments'],['cash','upi','bank','cheque'].map(method=>({method:({cash:'Cash',upi:'UPI',bank:'Bank transfer',cheque:'Cheque'} as Record<string,string>)[method], amount: list(d,'methods').find(r=>r.method===method)?.amount??0,payments:list(d,'methods').find(r=>r.method===method)?.payments??0})),['method','amount','payments'],['amount']));
    const classes=table('Class-wise fee settlement',['Class','Expected','Settled','Pending','Collected %'],list(d,'classes'),['class','expected','collected','pending','rate'],['expected','collected','pending'],['rate']); classes.statusColumn=4; classes.good=90; classes.warning=70; out.tables.push(classes);
    if (d.whatsapp_enabled && n(d,'after_reminder_students')) out.sentences.push(`${rupees(n(d,'after_reminder_amount'))} was paid by ${n(d,'after_reminder_students')} students within 7 days after a reminder.`);
    if (n(d,'discounts')) out.sentences.push(`Discounts on this month's fees: ${rupees(n(d,'discounts'))}.`);
    if (n(d,'estimated_late_fees')) out.sentences.push(`Estimated late fees under current settings: ${rupees(n(d,'estimated_late_fees'))}. These are not recorded charges.`);
    if (list(d,'pending_students').length) out.tables.push(table('Top 10 pending · all months',['Student','Class','Pending','Pending since','Months'],list(d,'pending_students'),['name','class','pending','since','months'],['pending'],[],['since']));
    out.attention=list(d,'pending_students').slice(0,3).map(r=>`${r.name} (${r.class}): ${rupees(Number(r.pending))} pending since ${reportDate(r.since)}.`);
  } else if (key === 'attendance') {
    if (!n(d,'marked')) return null;
    out.title='Attendance'; out.metrics=[metric('Average attendance',n(d,'rate'),d.previous_rate==null?null:n(d,'previous_rate'),'percent')];
    out.sentences=[`Students attended ${percent(d.rate)} of marked student-days.${comparison(d.rate,d.previous_rate)}`];
    if (n(d,'perfect_count')) out.sentences.push(`Perfect attendance: ${list(d,'perfect').map(r=>`${r.name} (${r.class})`).join(', ')}${n(d,'perfect_count')>10?` +${n(d,'perfect_count')-10} more`:''}.`);
    const cls=table('Class-wise attendance',['Class','Days marked','Attendance'],list(d,'classes'),['class','days','rate'],[],['rate']); cls.statusColumn=2;cls.good=85;cls.warning=75;out.tables.push(cls);
    if(list(d,'low').length)out.tables.push(table('Students below 75%',['Student','Class','Attendance','Days absent'],list(d,'low'),['name','class','rate','absent'],[],['rate']));
    if(list(d,'streaks').length)out.tables.push(table('Missed 3 or more days in a row',['Student','Class','Days','From','To'],list(d,'streaks'),['name','class','streak','from_date','to_date'],[],[],['from_date','to_date']));
    out.attention=list(d,'low').slice(0,3).map(r=>`${r.name} (${r.class}) attended ${percent(r.rate)}. Their parents may need a call.`);
  } else if(key==='tests') {
    if(!n(d,'count'))return null;
    out.title='Academic Results and Student Progress';out.metrics=[metric('Tests conducted',n(d,'count'),n(d,'previous_count')||null),metric('Average score',d.average==null?null:n(d,'average'),d.previous_average==null?null:n(d,'previous_average'),'percent'),metric('Pass rate',d.pass_rate==null?null:n(d,'pass_rate'),undefined,'percent'),metric('Scored submissions',n(d,'submissions')),metric('Students needing academic care',n(d,'support_count'),undefined,'number',false)];
    out.sentences=[`${n(d,'count')} tests were conducted this month.${d.average==null?' Marks have not been entered yet.':` The average score was ${percent(d.average)}.${comparison(d.average,d.previous_average)}`}`];
    out.sentences.push('Each term-exam subject counts as one test. Averages use scored, non-absent submissions as percentages; pass rate uses the 40% threshold. Rankings show this month only, with scored submissions for context.');
    if(list(d,'overall_toppers').length)out.tables.push(table('Center top students',['Rank','Student','Class','Average','Scored submissions'],list(d,'overall_toppers'),['center_rank','name','class','average','submissions'],[],['average']));
    if(list(d,'toppers').length)out.tables.push(table('Top 3 students per class',['Student','Class','Average','Scored submissions'],list(d,'toppers'),['name','class','average','submissions'],[],['average']));
    if(list(d,'subjects').length){const subjects=table('Subject-wise test performance',['Subject','Tests','Average','Pass rate'],list(d,'subjects'),['subject','tests','average','pass_rate'],[],['average','pass_rate']);subjects.statusColumn=3;subjects.good=75;subjects.warning=40;out.tables.push(subjects);}
    out.tables.push(table('Tests this month',['Test / Date','Class / Subject','Appeared / Entered','Average','Highest marks','Pass rate'],list(d,'tests').map(r=>({...r,test:`${r.test_name}\n${reportDate(r.test_date)}`,group:`${r.class} / ${r.subject}`,participation:`${r.appeared} / ${r.total}`})),['test','group','participation','average','highest','pass_rate'],[],['average','pass_rate']));
    if(list(d,'improved').length)out.tables.push(table('Most improved',['Student','Class','This month','Last month','Rise (points)'],list(d,'improved'),['name','class','average','previous','change'],[],['average','previous']));
    if(list(d,'support').length)out.tables.push(table('Students needing academic care',['Student','Class','Average','Last month','Care reason'],list(d,'support'),['name','class','average','previous','reason'],[],['average','previous']));
    if(list(d,'missed').length)out.tables.push(table('Missed 2 or more tests',['Student','Class','Missed'],list(d,'missed'),['name','class','missed']));
    out.attention=list(d,'support').slice(0,3).map(r=>`${r.name} (${r.class}): average ${percent(r.average)}${r.change!=null&&Number(r.change)<=-20?`, down ${Math.abs(Number(r.change))} points`:''}.`);
  } else if(key==='activity') {
    const current=d.current as Record<string,number>, previous=d.previous as Record<string,number>;
    if(!current || !Object.values(current).some(Boolean))return null;
    out.title='What Happened This Month';out.metrics=Object.entries(current).filter(([,v])=>v>0).map(([k,v])=>metric(({scheduled_classes:'Classes scheduled',homework:'Homework given',announcements:'Announcements posted',admissions:'New admissions'} as Record<string,string>)[k],v,previous?.[k]||null));
    if(list(d,'admissions').length)out.tables.push(table('New admissions',['Student','Class','Joined'],list(d,'admissions'),['name','class','date'],[],[],['date']));
  } else if(key==='faculty') {
    if(!n(d,'sessions'))return null;
    out.title='Teachers and Salary';out.metrics=[metric('Salary earned',n(d,'earned'),n(d,'previous_earned')||null,'money'),metric('Paid this month',n(d,'paid'),undefined,'money'),metric('Pending',n(d,'pending'),undefined,'money',false)];
    out.sentences=[`Total salary earned this month: ${rupees(n(d,'earned'))}. ${rupees(n(d,'pending'))} remains after payments recorded this month.`];
    out.tables.push(table('Teachers',['Teacher','Classes','Hours','Earned','Paid','Pending'],list(d,'teachers'),['name','classes','hours','earned','paid','pending'],['earned','paid','pending']));
    out.attention=list(d,'teachers').filter(r=>Number(r.pending)>0).slice(0,3).map(r=>`${r.name}: ${rupees(Number(r.pending))} still to pay.`);
  } else {
    if(!d.enabled || !n(d,'total'))return null;
    out.title='Parent Communication';out.metrics=[metric('Messages sent / attempted',n(d,'total'),n(d,'previous_total')||null),metric('Delivered',n(d,'delivered_rate'),undefined,'percent'),metric('Read',n(d,'read_rate'),undefined,'percent')];
    out.sentences=[`Parents were kept informed with ${n(d,'total')} WhatsApp messages. ${percent(d.delivered_rate)} were confirmed delivered and ${percent(d.read_rate)} were confirmed read.`];
    out.tables.push({title:'Messages by purpose',headers:['Purpose','Messages'],rows:[['Fee reminders',String(n(d,'fee'))],['Absence alerts',String(n(d,'absence'))],['Test results',String(n(d,'test'))]]});
    if(n(d,'failed'))out.attention=[`${n(d,'failed')} messages failed. Check WhatsApp history for the reasons.`];
  }
  out.tables=out.tables.filter(t=>t.rows.length>0);return out;
}
export function buildMonthlyReport(results: ReportResults): ReportSection[] { return REPORT_SECTIONS.flatMap(key=>{const section=buildReportSection(key,results);return section?[section]:[];}); }
