import { useQueries } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { REPORT_SECTIONS, type ReportData } from '@/lib/monthlyReportInsights';
export interface MonthlyReportTarget { id: string; month: string; run: number }
/** Queries remain disabled even after generation: only an explicit refetch does database work. */
export function useMonthlyCenterReport(target:MonthlyReportTarget|null){
  return useQueries({queries:REPORT_SECTIONS.map(key=>({
    queryKey:['monthly-center-report',key,target?.id,target?.month],enabled:false,staleTime:5*60*1000,gcTime:10*60*1000,retry:1,refetchOnWindowFocus:false,refetchOnReconnect:false,
    queryFn:async()=>{if(!target)throw new Error('Choose a center and month');const {data,error}=await supabase.rpc(`get_monthly_report_${key}`,{_tuition_id:target.id,_month:`${target.month}-01`});if(error)throw error;return data as unknown as ReportData;},
  }))});
}
