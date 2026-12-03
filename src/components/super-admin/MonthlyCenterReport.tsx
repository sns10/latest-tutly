import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import { Download, FileText, Loader2, Play, Share2, GraduationCap, HeartHandshake, CalendarCheck, IndianRupee, Users, MessageCircle, ClipboardList, BookOpen } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { supabase } from '@/integrations/supabase/client';
import { useMonthlyCenterReport, type MonthlyReportTarget } from '@/hooks/useMonthlyCenterReport';
import { buildMonthlyReport, defaultReportMonth, indiaDate, monthTitle, REPORT_SECTIONS, reportDate, statusFor, type ReportResults, type ReportSection, type ReportTable } from '@/lib/monthlyReportInsights';
import type { ReportCenter, SheetStudent } from '@/lib/monthlyReportPdf';

function ReportTableView({table}:{table:ReportTable}){
  const status=(value:string)=>`report-status report-${statusFor(parseFloat(value),table.good??90,table.warning??70)}`;
  return <div className="space-y-3">
    <h4 className="font-semibold">{table.title}</h4>
    <table className="hidden lg:table w-full text-sm table-fixed"><thead><tr className="border-b bg-muted/50">{table.headers.map(h=><th key={h} className="text-left py-3 px-2 font-medium text-muted-foreground break-words">{h}</th>)}</tr></thead>
      <tbody>{table.rows.map((r,i)=><tr key={i} className="border-b even:bg-muted/30">{r.map((v,j)=><td key={j} className="py-3 px-2 align-top break-words whitespace-pre-line">{j===table.statusColumn?<span className={status(v)}>{v}</span>:v}</td>)}</tr>)}</tbody>
    </table>
    <div className="lg:hidden space-y-2">{table.rows.map((row,i)=><div key={i} className="border rounded-lg p-3 min-w-0"><p className="font-medium break-words whitespace-pre-line">{row[0]}</p><dl className="grid grid-cols-2 gap-x-3 gap-y-2 mt-2">{row.slice(1).map((value,j)=><div key={j} className={`min-w-0 ${j===row.length-2 && (table.headers[j+1].includes('reason'))?'col-span-2':''}`}><dt className="text-xs text-muted-foreground">{table.headers[j+1]}</dt><dd className="text-sm break-words whitespace-pre-line">{j+1===table.statusColumn?<span className={status(value)}>{value}</span>:value}</dd></div>)}</dl></div>)}</div>
  </div>;
}
function SectionView({section}:{section:ReportSection}){
  const Icon=({summary:HeartHandshake,delivery:BookOpen,tests:GraduationCap,attendance:CalendarCheck,fees:IndianRupee,activity:ClipboardList,faculty:Users,communication:MessageCircle})[section.key];
  return <section className="py-7 border-b space-y-5" aria-label={section.title}>
    <h3 className="text-xl font-semibold report-heading flex items-center gap-2"><Icon className="h-5 w-5 shrink-0"/>{section.title}</h3>
    <dl className={`grid grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-6 py-5 ${section.key==='summary'?'report-overview px-4':'border-y'}`}>{section.metrics.map(m=><div key={m.label} className="min-w-0"><dt className="text-xs text-muted-foreground mb-2 leading-relaxed">{m.label}</dt><dd className="text-2xl font-semibold break-words">{m.value}</dd>{m.change&&<p className={`text-xs mt-2 ${m.positive?'report-good-text':'report-poor-text'}`}>{m.change}</p>}</div>)}</dl>
    {section.sentences.length>0&&<div className="space-y-2 max-w-3xl">{section.sentences.map(s=><p key={s} className="text-sm leading-7">{s}</p>)}</div>}
    {section.progress!=null&&<progress className="report-progress w-full h-2" value={section.progress} max={100} aria-label="This month's fees settled"/>}
    {section.tables.map((t,i)=><ReportTableView key={i} table={t}/>)}
    {section.attention.length>0&&<div className="border-l-2 border-destructive pl-4"><h4 className="font-medium mb-2">{section.key==='summary'?'Needs your attention':'Needs attention'}</h4><ul className="list-disc pl-4 space-y-2 text-sm">{section.attention.map(s=><li key={s}>{s}</li>)}</ul></div>}
  </section>;
}
export function MonthlyCenterReport({centers}:{centers:ReportCenter[]}){
  const [centerId,setCenterId]=useState('');const [month,setMonth]=useState(defaultReportMonth);
  const [target,setTarget]=useState<MonthlyReportTarget|null>(null);const queries=useMonthlyCenterReport(target);
  const queriesRef=useRef(queries);queriesRef.current=queries;
  const [pdf,setPdf]=useState<Blob|null>(null);const [exportBusy,setExportBusy]=useState(false);const [sheetBusy,setSheetBusy]=useState(false);
  const center=centers.find(c=>c.id===target?.id);
  const results:ReportResults={};queries.forEach((q,i)=>{if(q.data)results[REPORT_SECTIONS[i]]=q.data;});
  const complete=Boolean(target)&&queries.every(q=>q.isSuccess&&!q.isFetching);
  const fetching=queries.some(q=>q.isFetching);
  const signature=queries.map(q=>q.dataUpdatedAt).join(':');
  const sections=buildMonthlyReport(results);
  useEffect(()=>{if(target){setPdf(null);void Promise.all(queriesRef.current.map(q=>q.refetch()));}},[target]);
  useEffect(()=>{
    let active=true;
    if(!complete||!target||!center){setPdf(null);return;}
    setExportBusy(true);
    import('@/lib/monthlyReportPdf').then(module=>module.createMonthlyReportPdf(center,target.month,buildMonthlyReport(results))).then(blob=>{if(active)setPdf(blob);}).catch(()=>{if(active)toast.error('Could not prepare the PDF. Generate again to retry.');}).finally(()=>{if(active)setExportBusy(false);});
    return()=>{active=false;};
    // A report snapshot changes only when its SQL responses or chosen center/month change.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[complete,signature,target,center]);
  async function exportPdf(share=false){
    if(!pdf||!target||!center)return;
    const module=await import('@/lib/monthlyReportPdf');const filename=module.reportFilename(center,target.month);const file=new File([pdf],filename,{type:'application/pdf'});
    if(share&&navigator.canShare?.({files:[file]})){
      try{await navigator.share({title:`${center.name} · ${monthTitle(target.month)}`,files:[file]});return;}catch(e){if(e instanceof Error&&e.name==='AbortError')return;}
    }
    module.downloadPdf(pdf,filename);
  }
  async function downloadSheet(){
    if(!target||!center)return;setSheetBusy(true);
    try{
      const students:SheetStudent[]=[];
      for(let offset=0;;offset+=300){const {data,error}=await supabase.rpc('get_monthly_report_attendance_sheet',{_tuition_id:target.id,_month:`${target.month}-01`,_offset:offset});if(error)throw error;const batch=data as unknown as SheetStudent[];students.push(...batch);if(batch.length<300)break;}
      if(!students.length){toast.info('No students in this month.');return;}
      const module=await import('@/lib/monthlyReportPdf');module.downloadPdf(module.createAttendanceSheet(center,target.month,students),`${center.name.replace(/[^a-zA-Z0-9_-]/g,'_')}_Attendance_${target.month}.pdf`);
    }catch{toast.error('Could not download the attendance sheet. Please retry.');}finally{setSheetBusy(false);}
  }
  const changed=target&&(centerId!==target.id||month!==target.month);
  return <section className="monthly-report mb-8 bg-background text-foreground border-y py-6">
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5"><h2 className="text-2xl font-bold report-heading flex items-center gap-2"><FileText className="h-6 w-6 shrink-0"/>Monthly Center Report</h2><span className="text-xs text-muted-foreground">Super Admin</span></div>
    <div className="flex flex-col sm:flex-row sm:items-end gap-3">
      <div className="space-y-2 flex-1 min-w-0"><Label htmlFor="monthly-center">Tuition center</Label><Select value={centerId} onValueChange={setCenterId}><SelectTrigger id="monthly-center" aria-label="Report center"><SelectValue placeholder="Choose a center"/></SelectTrigger><SelectContent>{centers.map(c=><SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent></Select></div>
      <div className="space-y-2 sm:w-48"><Label htmlFor="monthly-period">Month</Label><Input id="monthly-period" aria-label="Report month" type="month" max={indiaDate().slice(0,7)} value={month} onChange={e=>setMonth(e.target.value)}/></div>
      <Button disabled={!centerId||!/^\d{4}-\d{2}$/.test(month)||month>indiaDate().slice(0,7)||fetching} onClick={()=>{setTarget({id:centerId,month,run:Date.now()});}}>{fetching?<Loader2 className="h-4 w-4 mr-2 animate-spin"/>:<Play className="h-4 w-4 mr-2"/>}Generate Report</Button>
    </div>
    {target&&center&&<div className="mt-7">
      <div className="flex flex-col md:flex-row justify-between gap-4 items-start border-b pb-5">
        <div className="flex items-center gap-3 min-w-0">{center.logo_url&&<img src={center.logo_url} alt="" className="w-12 h-12 object-contain shrink-0"/>}<div className="min-w-0"><h3 className="font-semibold text-xl break-words">{center.name}</h3><p className="text-sm text-muted-foreground">{monthTitle(target.month)} · Prepared by Tutly</p>{typeof results.summary?.through==='string'&&<p className="text-xs text-muted-foreground">Through {reportDate(results.summary.through)}</p>}</div></div>
        <div className="flex flex-wrap gap-2"><Button variant="outline" disabled={!pdf||!complete||Boolean(changed)} onClick={()=>void exportPdf()}>{exportBusy?<Loader2 className="h-4 w-4 mr-2 animate-spin"/>:<Download className="h-4 w-4 mr-2"/>}Download PDF</Button><Button variant="outline" disabled={!pdf||!complete||Boolean(changed)} onClick={()=>void exportPdf(true)}><Share2 className="h-4 w-4 mr-2"/>Share</Button></div>
      </div>
      {changed&&<p role="status" className="text-sm py-3 text-muted-foreground">Showing the last generated report: {center.name}, {monthTitle(target.month)}.</p>}
      {queries.map((q,i)=>q.isError?<div role="alert" className="py-5 border-b" key={REPORT_SECTIONS[i]}><p className="text-sm text-destructive">Could not load {REPORT_SECTIONS[i]}.</p><Button variant="outline" size="sm" className="mt-2" onClick={()=>void q.refetch()}>Retry section</Button></div>:q.isFetching||!q.isFetched?<div className="space-y-3 py-7 border-b" key={REPORT_SECTIONS[i]}><Skeleton className="h-6 w-40"/><Skeleton className="h-20 w-full"/></div>:null)}
      {sections.map(s=><SectionView key={s.key} section={s}/>)}
      {complete&&results.attendance&&Number(results.attendance.marked)>0&&<Button className="mt-5" variant="outline" disabled={sheetBusy||Boolean(changed)} onClick={()=>void downloadSheet()}>{sheetBusy?<Loader2 className="h-4 w-4 mr-2 animate-spin"/>:<Download className="h-4 w-4 mr-2"/>}Download attendance sheet</Button>}
    </div>}
  </section>;
}
