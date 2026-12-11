import React from 'react';
import { 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  ShieldAlert, 
  HeartPulse, 
  Gift, 
  Briefcase, 
  User
} from 'lucide-react';
import { LeaveRequest, Personnel, LeaveType } from '../types';
import { 
  formatArabicDate, 
  getAnnualLeavesInMonth, 
  getDutyStatusDetails, 
  getLeaveTypeDetails 
} from '../utils/dateCalculations';

interface PersonnelAuditCardProps {
  personnel: Personnel;
  requests: LeaveRequest[];
  targetDate?: string; // YYYY-MM-DD - تاريخ بداية الإجازة المفحوصة (الافتراضي هو اليوم)
  excludeRequestId?: string;
  isCompact?: boolean;
  requestedLeaveType?: LeaveType; // نوع الإجازة المطلوبة حالياً
  requestedActualDays?: number;   // الأيام الفعلية بعد استثناء الجمعة والسبت
}

export const PersonnelAuditCard: React.FC<PersonnelAuditCardProps> = ({
  personnel,
  requests,
  targetDate = new Date().toISOString().split('T')[0],
  excludeRequestId,
  isCompact = false,
  requestedLeaveType,
  requestedActualDays
}) => {
  const monthlyStats = getAnnualLeavesInMonth(
    personnel.id,
    targetDate,
    requests,
    excludeRequestId
  );

  const dutyStatus = getDutyStatusDetails(personnel.current_duty_status);

  return (
    <div className="bg-slate-50 dark:bg-slate-900/90 rounded-2xl border border-slate-200 dark:border-slate-800 p-4 sm:p-5 shadow-xs transition-colors">
      
      {/* Header with personnel basic info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-700 dark:text-slate-300 font-black text-sm border border-slate-300 dark:border-slate-700">
            {personnel.rank.slice(0, 2)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {personnel.rank} / {personnel.name}
              </h3>
              <span className="text-xs px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono font-bold">
                #{personnel.military_number}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {personnel.branch_name} • {personnel.section_name}
            </p>
          </div>
        </div>

        {/* Current Roll Call Status & Requested Leave Badge */}
        <div className="flex flex-wrap items-center gap-2">
          {requestedLeaveType && requestedActualDays !== undefined && (
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-900 text-white dark:bg-white dark:text-slate-950 font-bold text-xs shadow-xs border border-slate-700 dark:border-slate-300">
              <span className="text-[11px] font-medium opacity-80">نوع الإجازة المطلوبة:</span>
              <span className={`px-2 py-0.5 rounded-md text-[11px] font-black ${getLeaveTypeDetails(requestedLeaveType).chipColor}`}>
                {getLeaveTypeDetails(requestedLeaveType).label}
              </span>
              <span className="mx-1 opacity-40">•</span>
              <span className="text-emerald-400 dark:text-emerald-600 font-black">
                {requestedActualDays} أيام عمل صافية
              </span>
            </div>
          )}

          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">التمام:</span>
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${dutyStatus.badgeClass}`}>
              <span className={`w-2 h-2 rounded-full ${dutyStatus.dotColor}`} />
              {dutyStatus.label}
            </span>
          </div>
        </div>
      </div>

      {/* Monthly Limit Alert (حد أقصى 2 سنوية شهرياً) */}
      {monthlyStats.isLimitReached && (
        <div className="mt-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-950/50 border border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-200 flex items-start gap-3 animate-pulse">
          <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <div className="text-xs">
            <div className="font-black text-sm">
              تنبيه تدقيق: استنفاد الحد الأقصى للإجازات السنوية للشهر ({monthlyStats.monthName})
            </div>
            <div className="mt-0.5 text-amber-800 dark:text-amber-300">
              استهلك هذا الفرد <span className="font-black underline">{monthlyStats.count} إجازات سنوية</span> خلال شهر {monthlyStats.monthName}. النظام يحدد الحد الأقصى بـ 2 سنوية شهرياً. يتطلب هذا الطلب موافقة وتدقيق استثنائي.
            </div>
          </div>
        </div>
      )}

      {/* Grid of Balances & Info */}
      <div className={`mt-4 grid grid-cols-2 ${isCompact ? 'sm:grid-cols-2 lg:grid-cols-4' : 'sm:grid-cols-4'} gap-3`}>
        
        {/* Annual Leave Balance & Month Counter */}
        <div className={`p-3.5 rounded-xl border relative overflow-hidden transition-all ${
          requestedLeaveType === 'annual'
            ? 'ring-2 ring-emerald-500 bg-emerald-50/50 dark:bg-emerald-950/30 border-emerald-400 dark:border-emerald-700 shadow-xs'
            : monthlyStats.isLimitReached 
              ? 'bg-amber-50/50 dark:bg-amber-950/20 border-amber-300 dark:border-amber-800' 
              : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium mb-1.5">
            <span className="flex items-center gap-1 text-emerald-700 dark:text-emerald-400 font-bold">
              <Calendar className="w-3.5 h-3.5" />
              السنوية المتبقية
            </span>
            <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300">
              {requestedLeaveType === 'annual' ? 'مطلوب خصمها' : 'رصيد'}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {personnel.annual_leave_balance}
              </span>
              <span className="text-xs text-slate-500">يوم</span>
            </div>
            {requestedLeaveType === 'annual' && requestedActualDays !== undefined && (
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                المتبقي بعد الخصم: {Math.max(0, personnel.annual_leave_balance - requestedActualDays)}
              </span>
            )}
          </div>

          {/* Month Usage Counter */}
          <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400">مستهلك هذا الشهر:</span>
            <span className={`font-black px-1.5 py-0.5 rounded text-[11px] ${
              monthlyStats.count >= 2
                ? 'bg-red-100 dark:bg-red-950 text-red-700 dark:text-red-300'
                : 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
            }`}>
              {monthlyStats.count} من 2 (حد أقصى)
            </span>
          </div>
        </div>

        {/* Grant Leave (المنح) */}
        <div className={`p-3.5 rounded-xl border relative overflow-hidden transition-all ${
          requestedLeaveType === 'grant'
            ? 'ring-2 ring-indigo-500 bg-indigo-50/50 dark:bg-indigo-950/30 border-indigo-400 dark:border-indigo-700 shadow-xs'
            : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium mb-1.5">
            <span className="flex items-center gap-1 text-indigo-700 dark:text-indigo-400 font-bold">
              <Gift className="w-3.5 h-3.5" />
              إجازات المنح
            </span>
            <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300">
              {requestedLeaveType === 'grant' ? 'مطلوب خصمها' : 'متبقي'}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {personnel.grant_leave_balance}
              </span>
              <span className="text-xs text-slate-500">أيام</span>
            </div>
            {requestedLeaveType === 'grant' && requestedActualDays !== undefined && (
              <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-400">
                المتبقي بعد الخصم: {Math.max(0, personnel.grant_leave_balance - requestedActualDays)}
              </span>
            )}
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400">
            إجازات منح اضطرارية ورسمية
          </div>
        </div>

        {/* Sick Leave (المرضية) */}
        <div className={`p-3.5 rounded-xl border relative overflow-hidden transition-all ${
          requestedLeaveType === 'sick'
            ? 'ring-2 ring-rose-500 bg-rose-50/50 dark:bg-rose-950/30 border-rose-400 dark:border-rose-700 shadow-xs'
            : 'bg-white dark:bg-slate-800/80 border-slate-200 dark:border-slate-700'
        }`}>
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium mb-1.5">
            <span className="flex items-center gap-1 text-rose-700 dark:text-rose-400 font-bold">
              <HeartPulse className="w-3.5 h-3.5" />
              المرضية المتبقية
            </span>
            <span className="text-[11px] font-mono font-bold px-1.5 py-0.5 rounded bg-rose-100 dark:bg-rose-950 text-rose-800 dark:text-rose-300">
              {requestedLeaveType === 'sick' ? 'مطلوب خصمها' : 'رصيد'}
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="flex items-baseline gap-1.5">
              <span className="text-2xl font-black text-slate-900 dark:text-white">
                {personnel.sick_leave_balance}
              </span>
              <span className="text-xs text-slate-500">يوم</span>
            </div>
            {requestedLeaveType === 'sick' && requestedActualDays !== undefined && (
              <span className="text-[11px] font-bold text-rose-700 dark:text-rose-400">
                المتبقي بعد الخصم: {Math.max(0, personnel.sick_leave_balance - requestedActualDays)}
              </span>
            )}
          </div>
          <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400">
            تتطلب تقرير طبي مصدق
          </div>
        </div>

        {/* Last Leave History (تاريخ آخر إجازة وتاريخ انتهائها) */}
        <div className="p-3.5 rounded-xl bg-white dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-medium mb-1.5">
            <span className="flex items-center gap-1 text-slate-700 dark:text-slate-300 font-bold">
              <Clock className="w-3.5 h-3.5" />
              تاريخ آخر إجازة
            </span>
            {personnel.last_leave_type && (
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${getLeaveTypeDetails(personnel.last_leave_type).chipColor}`}>
                {getLeaveTypeDetails(personnel.last_leave_type).label}
              </span>
            )}
          </div>

          {personnel.last_leave_start ? (
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between">
                <span className="text-slate-400 text-[11px]">من:</span>
                <span>{formatArabicDate(personnel.last_leave_start)}</span>
              </div>
              <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between">
                <span className="text-slate-400 text-[11px]">إلى:</span>
                <span>{formatArabicDate(personnel.last_leave_end)}</span>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-400 italic pt-1">
              لا توجد إجازات مسجلة سابقاً
            </div>
          )}

          <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-700 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
            <span>رقم الاتصال:</span>
            <span className="font-mono text-slate-700 dark:text-slate-300">{personnel.phone}</span>
          </div>
        </div>

      </div>

    </div>
  );
};
