import React, { useState, useMemo } from 'react';
import { 
  X, 
  Calendar, 
  FileText, 
  User, 
  MapPin, 
  UserCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles,
  Info
} from 'lucide-react';
import { JORDAN_GOVERNORATES, LeaveRequest, LeaveType, Personnel, Role, UserProfile } from '../types';
import { calculateBusinessDays, getAnnualLeavesInMonth, getLeaveTypeDetails } from '../utils/dateCalculations';
import { PersonnelAuditCard } from './PersonnelAuditCard';

interface NewLeaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  personnelList: Personnel[];
  leaveRequests: LeaveRequest[];
  currentUser: UserProfile;
  onSubmit: (requestData: Omit<LeaveRequest, 'id' | 'request_number' | 'status' | 'created_at' | 'updated_at' | 'timeline'>) => void;
}

export const NewLeaveModal: React.FC<NewLeaveModalProps> = ({
  isOpen,
  onClose,
  personnelList,
  leaveRequests,
  currentUser,
  onSubmit
}) => {
  // تصفية الأفراد المتاحين حسب دور المستخدم (رئيس القسم يرى قسمه فقط)
  const availablePersonnel = useMemo(() => {
    if (currentUser.role === 'section_head' && currentUser.section_id) {
      return personnelList.filter(p => p.section_id === currentUser.section_id);
    }
    if (currentUser.role === 'branch_head' && currentUser.branch_id) {
      return personnelList.filter(p => p.branch_id === currentUser.branch_id);
    }
    return personnelList;
  }, [personnelList, currentUser]);

  const [selectedPersonnelId, setSelectedPersonnelId] = useState<string>(
    availablePersonnel[0]?.id || ''
  );
  const [leaveType, setLeaveType] = useState<LeaveType>('annual');
  
  // تواريخ افتراضية (تبدأ بعد 3 أيام لمدة 5 أيام)
  const today = new Date();
  const defaultStart = new Date(today);
  defaultStart.setDate(today.getDate() + 2);
  const defaultEnd = new Date(defaultStart);
  defaultEnd.setDate(defaultStart.getDate() + 4);

  const [startDate, setStartDate] = useState<string>(
    defaultStart.toISOString().split('T')[0]
  );
  const [endDate, setEndDate] = useState<string>(
    defaultEnd.toISOString().split('T')[0]
  );

  const [reason, setReason] = useState<string>('');
  const [destination, setDestination] = useState<string>('عمان');
  const [substituteName, setSubstituteName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');

  const selectedPersonnel = useMemo(() => {
    return personnelList.find(p => p.id === selectedPersonnelId);
  }, [personnelList, selectedPersonnelId]);

  // حساب الأيام الفعلي بعد استثناء الجمعة والسبت
  const calculation = useMemo(() => {
    return calculateBusinessDays(startDate, endDate);
  }, [startDate, endDate]);

  // فحص حد الإجازات السنوية في الشهر نفسه (أقصى 2 سنوية)
  const monthlyAnnualCheck = useMemo(() => {
    if (!selectedPersonnel) return { count: 0, isLimitReached: false, monthName: '' };
    return getAnnualLeavesInMonth(selectedPersonnel.id, startDate, leaveRequests);
  }, [selectedPersonnel, startDate, leaveRequests]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!selectedPersonnel) {
      setErrorMsg('يرجى اختيار الفرد المراد رفع طلب الإجازة له.');
      return;
    }

    if (!calculation.isValidRange || calculation.calendarDays <= 0) {
      setErrorMsg('تاريخ النهاية يجب أن يكون مساوياً أو بعد تاريخ البداية.');
      return;
    }

    if (calculation.actualDays <= 0) {
      setErrorMsg('جميع الأيام المختارة توافق إجازة نهاية الأسبوع (جمعة أو سبت)! يرجى تحديد أيام عمل فعلية.');
      return;
    }

    // فحص الرصيد
    if (leaveType === 'annual' && calculation.actualDays > selectedPersonnel.annual_leave_balance) {
      setErrorMsg(`الرصيد السنوي المتبقي (${selectedPersonnel.annual_leave_balance} يوم) غير كافٍ لطلب ${calculation.actualDays} أيام فعلية.`);
      return;
    }

    if (leaveType === 'grant' && calculation.actualDays > selectedPersonnel.grant_leave_balance) {
      setErrorMsg(`رصيد المنح المتبقي (${selectedPersonnel.grant_leave_balance} يوم) غير كافٍ.`);
      return;
    }

    if (leaveType === 'sick' && calculation.actualDays > selectedPersonnel.sick_leave_balance) {
      setErrorMsg(`رصيد المرضية المتبقي (${selectedPersonnel.sick_leave_balance} يوم) غير كافٍ.`);
      return;
    }

    if (!reason.trim()) {
      setErrorMsg('يرجى كتابة سبب الإجازة أو الملاحظات الإدارية.');
      return;
    }

    onSubmit({
      personnel_id: selectedPersonnel.id,
      personnel_name: selectedPersonnel.name,
      personnel_rank: selectedPersonnel.rank,
      military_number: selectedPersonnel.military_number,
      branch_id: selectedPersonnel.branch_id,
      branch_name: selectedPersonnel.branch_name,
      section_id: selectedPersonnel.section_id,
      section_name: selectedPersonnel.section_name,
      leave_type: leaveType,
      start_date: startDate,
      end_date: endDate,
      actual_days: calculation.actualDays,
      calendar_days: calculation.calendarDays,
      weekends_count: calculation.weekendsCount,
      reason: reason.trim(),
      destination: destination.trim(),
      substitute_name: substituteName.trim(),
      created_by_id: currentUser.id,
      created_by_name: currentUser.name,
      created_by_role: currentUser.role
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-3xl my-8 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-l from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-600/30 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black">
                رفع طلب إجازة إداري جديد
              </h3>
              <p className="text-xs text-slate-300">
                تسجيل طلب الإجازة واعتماد أيام العمل باستثناء الجمعة والسبت
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-5">
          
          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-300 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs font-bold flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Personnel Selector */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              اختيار الفرد العسكري <span className="text-red-500">*</span>
            </label>
            <select
              value={selectedPersonnelId}
              onChange={(e) => setSelectedPersonnelId(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
            >
              {availablePersonnel.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.rank} / {p.name} (رقم عسكري: {p.military_number}) - {p.section_name}
                </option>
              ))}
            </select>
            {currentUser.role === 'section_head' && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-1">
                <Info className="w-3.5 h-3.5 text-blue-500" />
                <span>يتم عرض أفراد قسمك فقط ({currentUser.section_name}) بصفتك رئيس القسم.</span>
              </p>
            )}
          </div>

          {/* Personnel Audit Card Preview with reactive requested type */}
          {selectedPersonnel && (
            <div className="space-y-1">
              <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
                بطاقة تدقيق الفرد الحالية:
              </span>
              <PersonnelAuditCard
                personnel={selectedPersonnel}
                requests={leaveRequests}
                targetDate={startDate}
                requestedLeaveType={leaveType}
                requestedActualDays={calculation.actualDays}
                isCompact={true}
              />
            </div>
          )}

          {/* Leave Type Selector with Prominent Buttons */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-black text-slate-800 dark:text-slate-200">
                نوع الإجازة المطلوبة <span className="text-red-500">*</span>
              </label>
              <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                اختر نوع الإجازة ليتم فحص الرصيد المحدد
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* 1. إجازة سنوية */}
              <button
                type="button"
                onClick={() => setLeaveType('annual')}
                className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between ${
                  leaveType === 'annual'
                    ? 'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/60 ring-2 ring-emerald-500/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-300">
                    1) سنوية (annual)
                  </span>
                  <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                    leaveType === 'annual' ? 'border-emerald-600 bg-emerald-600' : 'border-slate-400'
                  }`}>
                    {leaveType === 'annual' && <span className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </span>
                </div>
                <div className="mt-2 text-sm font-black text-slate-900 dark:text-white">
                  إجازة سنوية
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-baseline justify-between">
                  <span>الرصيد المتاح:</span>
                  <span className="font-black text-emerald-700 dark:text-emerald-400 text-sm">
                    {selectedPersonnel?.annual_leave_balance || 0} يوم
                  </span>
                </div>
              </button>

              {/* 2. إجازة منحة */}
              <button
                type="button"
                onClick={() => setLeaveType('grant')}
                className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between ${
                  leaveType === 'grant'
                    ? 'border-indigo-500 bg-indigo-50/80 dark:bg-indigo-950/60 ring-2 ring-indigo-500/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-300">
                    2) منحة (grant)
                  </span>
                  <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                    leaveType === 'grant' ? 'border-indigo-600 bg-indigo-600' : 'border-slate-400'
                  }`}>
                    {leaveType === 'grant' && <span className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </span>
                </div>
                <div className="mt-2 text-sm font-black text-slate-900 dark:text-white">
                  إجازة منحة
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-baseline justify-between">
                  <span>الرصيد المتاح:</span>
                  <span className="font-black text-indigo-700 dark:text-indigo-400 text-sm">
                    {selectedPersonnel?.grant_leave_balance || 0} يوم
                  </span>
                </div>
              </button>

              {/* 3. إجازة مرضية */}
              <button
                type="button"
                onClick={() => setLeaveType('sick')}
                className={`p-3.5 rounded-2xl border text-right transition-all flex flex-col justify-between ${
                  leaveType === 'sick'
                    ? 'border-rose-500 bg-rose-50/80 dark:bg-rose-950/60 ring-2 ring-rose-500/30 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800/50 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-rose-100 dark:bg-rose-900 text-rose-800 dark:text-rose-300">
                    3) مرضية (sick)
                  </span>
                  <span className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${
                    leaveType === 'sick' ? 'border-rose-600 bg-rose-600' : 'border-slate-400'
                  }`}>
                    {leaveType === 'sick' && <span className="w-1.5 h-1.5 bg-white rounded-full" />}
                  </span>
                </div>
                <div className="mt-2 text-sm font-black text-slate-900 dark:text-white">
                  إجازة مرضية
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 flex items-baseline justify-between">
                  <span>الرصيد المتاح:</span>
                  <span className="font-black text-rose-700 dark:text-rose-400 text-sm">
                    {selectedPersonnel?.sick_leave_balance || 0} يوم
                  </span>
                </div>
              </button>
            </div>

            {/* Instant Active Balance Preview Card for Selected Type */}
            {selectedPersonnel && (
              <div className="p-4 rounded-2xl bg-gradient-to-l from-slate-900 to-slate-800 text-white shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] text-slate-300 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-400" />
                    <span>الرصيد المتبقي المعتمد لهذا النوع تحديداً ({getLeaveTypeDetails(leaveType).label}):</span>
                  </div>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-black text-emerald-400">
                      {leaveType === 'annual' && selectedPersonnel.annual_leave_balance}
                      {leaveType === 'grant' && selectedPersonnel.grant_leave_balance}
                      {leaveType === 'sick' && selectedPersonnel.sick_leave_balance}
                    </span>
                    <span className="text-xs text-slate-300">يوم متبقي في السجل</span>
                    {calculation.actualDays > 0 && (
                      <span className="text-xs text-slate-300">
                        • المطلوب خصمه: <strong className="text-white">{calculation.actualDays}</strong> أيام
                      </span>
                    )}
                  </div>
                </div>

                {/* If Annual: Show month usage counter (X of 2) */}
                {leaveType === 'annual' && (
                  <div className="sm:border-r sm:border-slate-700 sm:pr-4">
                    <div className="text-[11px] text-slate-300">
                      استهلاك السنوية لشهر ({monthlyAnnualCheck.monthName}):
                    </div>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                        monthlyAnnualCheck.isLimitReached
                          ? 'bg-rose-500 text-white animate-pulse'
                          : 'bg-emerald-600 text-white'
                      }`}>
                        {monthlyAnnualCheck.count} من 2 (الحد الأقصى)
                      </span>
                      {monthlyAnnualCheck.isLimitReached && (
                        <span className="text-[11px] text-rose-300 font-bold">
                          تم استنفاذ الحد الأقصى الشهري!
                        </span>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Date Picker & Business Days Calculation */}
          <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  تاريخ البداية <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  تاريخ النهاية <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Live Business Days Result Card (استثناء الجمعة والسبت) */}
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-black text-lg shadow-sm">
                  {calculation.actualDays}
                </div>
                <div>
                  <div className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-1.5">
                    <span>صافي الأيام المحتسبة (أيام العمل الفعلية)</span>
                    <span className="text-[10px] bg-emerald-600 text-white px-2 py-0.5 rounded-full font-bold">
                      تم استثناء العطلات تلقائياً
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5">
                    إجمالي التقويم: <span className="font-bold">{calculation.calendarDays} يوم</span> • أيام الجمعة والسبت المستثناة: <span className="font-bold text-emerald-700 dark:text-emerald-400">{calculation.weekendsCount} يوم</span>
                  </div>
                </div>
              </div>

              <div className="text-left text-xs font-mono font-bold text-emerald-700 dark:text-emerald-400 self-end sm:self-center">
                يُخصم من الرصيد: {calculation.actualDays} يوم فقط
              </div>
            </div>

            {/* Warning if 2 annual leaves in this month */}
            {leaveType === 'annual' && monthlyAnnualCheck.isLimitReached && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 text-amber-900 dark:text-amber-200 text-xs flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  تنبيه: هذا الفرد لديه بالفعل ({monthlyAnnualCheck.count}) إجازات سنوية في شهر {monthlyAnnualCheck.monthName}. الحد النظامي هو 2 شهرياً.
                </span>
              </div>
            )}
          </div>

          {/* Destination & Substitute */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>مكان قضاء الإجازة (المحافظة) <span className="text-red-500">*</span></span>
              </label>
              <div className="relative">
                <select
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs font-bold text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
                >
                  <optgroup label="محافظات المملكة الأردنية الهاشمية (12)">
                    {JORDAN_GOVERNORATES.map((gov) => (
                      <option key={gov} value={gov}>
                        محافظة {gov}
                      </option>
                    ))}
                  </optgroup>
                  <optgroup label="أخرى">
                    <option value="خارج المملكة">خارج المملكة (سفر خارجي بموافقة رسمية)</option>
                  </optgroup>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>القائم بالعمل (البديل أثناء الإجازة)</span>
              </label>
              <input
                type="text"
                value={substituteName}
                onChange={(e) => setSubstituteName(e.target.value)}
                placeholder="مثال: الرقيب / مهند الطراونة..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          {/* Reason / Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
              سبب الإجازة والمبررات الإدارية <span className="text-red-500">*</span>
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              placeholder="اكتب سبب طلب الإجازة والتفاصيل الإدارية..."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-700/20 transition-all flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>رفع الطلب إلى رئيس الفرع</span>
            </button>
          </div>

        </form>

      </div>
    </div>
  );
};
