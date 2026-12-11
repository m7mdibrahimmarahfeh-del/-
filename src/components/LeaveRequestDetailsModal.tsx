import React, { useState } from 'react';
import { 
  X, 
  Calendar, 
  Clock, 
  CheckCircle, 
  XCircle, 
  ShieldCheck, 
  ArrowRight, 
  MapPin, 
  User, 
  AlertCircle, 
  Printer, 
  Scissors, 
  RotateCcw,
  FileText,
  BadgeCheck,
  Building
} from 'lucide-react';
import { LeaveRequest, Personnel, Role, UserProfile } from '../types';
import { 
  formatArabicDate, 
  formatArabicDateTime, 
  getLeaveStatusDetails, 
  getLeaveTypeDetails 
} from '../utils/dateCalculations';
import { PersonnelAuditCard } from './PersonnelAuditCard';

interface LeaveRequestDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  request: LeaveRequest;
  personnel?: Personnel;
  allRequests: LeaveRequest[];
  currentUser: UserProfile;
  onApprove: (requestId: string, notes: string) => void;
  onReject: (requestId: string, reason: string) => void;
  onFinalConfirm: (requestId: string, notes: string) => void;
  onInterruptLeave: (requestId: string, returnDate: string, daysUsed: number, notes: string) => void;
  onCancelLeave: (requestId: string, notes: string) => void;
}

export const LeaveRequestDetailsModal: React.FC<LeaveRequestDetailsModalProps> = ({
  isOpen,
  onClose,
  request,
  personnel,
  allRequests,
  currentUser,
  onApprove,
  onReject,
  onFinalConfirm,
  onInterruptLeave,
  onCancelLeave
}) => {
  const [actionNotes, setActionNotes] = useState<string>('');
  const [rejectReason, setRejectReason] = useState<string>('');
  const [showRejectInput, setShowRejectInput] = useState<boolean>(false);
  const [showInterruptInput, setShowInterruptInput] = useState<boolean>(false);
  const [returnDate, setReturnDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [interruptNotes, setInterruptNotes] = useState<string>('');

  if (!isOpen) return null;

  const statusDetails = getLeaveStatusDetails(request.status);
  const typeDetails = getLeaveTypeDetails(request.leave_type);

  // صلاحيات اتخاذ القرار حسب الدور والحالة الحالية للطلب
  const canBranchHeadApprove = 
    currentUser.role === 'branch_head' && request.status === 'submitted';

  const canDeputyCommanderApprove = 
    currentUser.role === 'deputy_commander' && request.status === 'branch_approved';

  const canForceAdjutantConfirm = 
    currentUser.role === 'force_adjutant' && request.status === 'deputy_approved';

  const canForceAdjutantModify = 
    currentUser.role === 'force_adjutant' && request.status === 'final_confirmed';

  // معالجة الرفض
  const handleRejectSubmit = () => {
    if (!rejectReason.trim()) {
      alert('يرجى كتابة سبب الرفض الإداري');
      return;
    }
    onReject(request.id, rejectReason.trim());
    setShowRejectInput(false);
  };

  // معالجة قطع الإجازة (العودة المبكرة)
  const handleInterruptSubmit = () => {
    if (!returnDate) {
      alert('يرجى تحديد تاريخ عودة الفرد لمباشرة عمله');
      return;
    }
    // حساب الأيام المستهلكة تقريبياً
    const start = new Date(request.start_date);
    const ret = new Date(returnDate);
    const diffTime = Math.max(0, ret.getTime() - start.getTime());
    const daysUsed = Math.min(request.actual_days, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

    onInterruptLeave(
      request.id,
      returnDate,
      daysUsed,
      interruptNotes.trim() || 'تمت مباشرة العمل مبكراً وقطع الإجازة وإعادة الأيام المتبقية للرصيد.'
    );
    setShowInterruptInput(false);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
      <div className="relative w-full max-w-4xl my-8 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-l from-slate-900 via-slate-800 to-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 font-bold">
              {request.request_number.split('-')[2] || 'طلب'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black">
                  تفاصيل طلب الإجازة رقم ({request.request_number})
                </h3>
                <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${typeDetails.chipColor}`}>
                  إجازة {typeDetails.label}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                رُفِع في: {formatArabicDateTime(request.created_at)} بواسطة {request.created_by_name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              title="طباعة نموذج الطلب"
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors flex items-center gap-1.5 text-xs font-bold"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">طباعة</span>
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Status Alert Banner */}
          <div className={`p-4 rounded-2xl border flex items-center justify-between flex-wrap gap-3 ${statusDetails.badgeClass}`}>
            <div className="flex items-center gap-2.5">
              <BadgeCheck className="w-5 h-5 shrink-0" />
              <div>
                <div className="text-xs font-black">حالة الطلب الحالية:</div>
                <div className="text-sm font-black">{statusDetails.label}</div>
              </div>
            </div>
            <div className="text-xs font-bold px-3 py-1 rounded-lg bg-white/70 dark:bg-black/30">
              المرحلة التالية: {statusDetails.nextActor}
            </div>
          </div>

          {/* Personnel Audit Card (بطاقة تدقيق الفرد المطلوبة مع نوع الإجازة والأيام الصافية) */}
          {personnel ? (
            <div>
              <div className="text-xs font-bold text-slate-600 dark:text-slate-400 mb-2 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                  <span>بطاقة معلومات وتدقيق الفرد (الأرصدة وتاريخ آخر إجازة):</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${typeDetails.chipColor}`}>
                    نوع الإجازة: {typeDetails.label}
                  </span>
                  <span className="text-xs font-black text-emerald-700 dark:text-emerald-400">
                    الصافي: {request.actual_days} أيام
                  </span>
                </div>
              </div>
              <PersonnelAuditCard
                personnel={personnel}
                requests={allRequests}
                targetDate={request.start_date}
                excludeRequestId={request.id}
                requestedLeaveType={request.leave_type}
                requestedActualDays={request.actual_days}
                isCompact={false}
              />
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-500">
              {request.personnel_rank} / {request.personnel_name} (الرقم العسكري: {request.military_number})
            </div>
          )}

          {/* Leave Details Cards with Prominent Type Badge & Net Days */}
          <div className="bg-slate-50 dark:bg-slate-800/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <span>بيانات وتفاصيل الإجازة المحتسبة</span>
              </h4>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-xl text-xs font-black shadow-xs ${typeDetails.chipColor}`}>
                  إجازة {typeDetails.label} ({request.leave_type})
                </span>
                <span className="px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-black shadow-xs">
                  {request.actual_days} أيام عمل صافية (مستثنى {request.weekends_count} جمعة وسبت)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 block font-medium">تاريخ البداية</span>
                <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                  {formatArabicDate(request.start_date)}
                </span>
              </div>

              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 block font-medium">تاريخ النهاية</span>
                <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                  {formatArabicDate(request.end_date)}
                </span>
              </div>

              <div className="bg-emerald-50 dark:bg-emerald-950/40 p-3 rounded-xl border border-emerald-300 dark:border-emerald-800">
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 block font-bold">
                  الأيام الصافية للخصم
                </span>
                <span className="text-base sm:text-lg font-black text-emerald-800 dark:text-emerald-300">
                  {request.actual_days} أيام عمل
                </span>
              </div>

              <div className="bg-white dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                <span className="text-[11px] text-slate-400 block font-medium">المستثنى (جمعة/سبت)</span>
                <span className="text-xs sm:text-sm font-black text-slate-700 dark:text-slate-300">
                  {request.weekends_count} يوم عطلة
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200 dark:border-slate-700 text-xs">
              <div>
                <span className="text-slate-400 font-medium">مكان قضاء الإجازة: </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{request.destination || 'داخل المملكة الأردنية الهاشمية'}</span>
              </div>
              <div>
                <span className="text-slate-400 font-medium">القائم بالعمل (البديل): </span>
                <span className="font-bold text-slate-800 dark:text-slate-200">{request.substitute_name || 'حسب جدول المناوبات'}</span>
              </div>
            </div>

            <div className="pt-2 border-t border-slate-200 dark:border-slate-700 text-xs">
              <span className="text-slate-400 font-medium block mb-1">السبب والملاحظات الإدارية:</span>
              <p className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 font-medium leading-relaxed">
                {request.reason}
              </p>
            </div>
          </div>

          {/* Workflow Timeline (مسار الاعتماد الرباعي) */}
          <div className="bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>سجل المتابعة الزمني ومسار الاعتمادات (Workflow Timeline)</span>
              </h4>
              <span className="text-[11px] text-slate-400">
                رئيس القسم ← رئيس الفرع ← مساعد قائد الوحدة ← وكيل القوة
              </span>
            </div>

            <div className="relative pr-6 border-r-2 border-slate-200 dark:border-slate-800 space-y-5 mr-3">
              {request.timeline.map((event, idx) => (
                <div key={event.id || idx} className="relative group">
                  {/* Dot */}
                  <div className="absolute -right-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-emerald-600 ring-4 ring-white dark:ring-slate-900 shadow-xs" />
                  
                  <div className="bg-slate-50 dark:bg-slate-800/70 p-3.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80 text-xs space-y-1">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <span className="font-black text-slate-900 dark:text-white">
                        {event.action}
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        {formatArabicDateTime(event.created_at)}
                      </span>
                    </div>

                    <div className="text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-400" />
                      <span>{event.actor_rank} / {event.actor_name}</span>
                      <span className="text-slate-400">({event.actor_role_ar})</span>
                    </div>

                    {event.notes && (
                      <p className="mt-2 text-slate-700 dark:text-slate-300 bg-white/70 dark:bg-slate-900/70 p-2 rounded-lg border border-slate-200 dark:border-slate-700 italic">
                        "{event.notes}"
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Rejection input box */}
          {showRejectInput && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 space-y-3">
              <div className="flex items-center gap-2 text-rose-800 dark:text-rose-200 text-xs font-bold">
                <AlertCircle className="w-4 h-4 text-rose-600" />
                <span>رفض طلب الإجازة - يرجى كتابة أسباب الرفض لتوثيقها في السجل:</span>
              </div>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="اكتب أسباب الرفض الإداري..."
                rows={2}
                className="w-full bg-white dark:bg-slate-900 border border-rose-300 dark:border-rose-700 rounded-xl p-3 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-rose-500"
              />
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowRejectInput(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-400"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleRejectSubmit}
                  className="px-4 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors"
                >
                  تأكيد الرفض رسمياً
                </button>
              </div>
            </div>
          )}

          {/* Interrupt Leave input box (قطع الإجازة للوكيل) */}
          {showInterruptInput && (
            <div className="p-4 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-300 dark:border-teal-800 space-y-3">
              <div className="flex items-center gap-2 text-teal-800 dark:text-teal-200 text-xs font-bold">
                <Scissors className="w-4 h-4 text-teal-600" />
                <span>قطع الإجازة (عودة الفرد مبكراً لمباشرة العمل):</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1 font-bold">
                    تاريخ مباشرة العمل الفعلي:
                  </label>
                  <input
                    type="date"
                    value={returnDate}
                    onChange={(e) => setReturnDate(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-teal-300 rounded-xl p-2.5 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 dark:text-slate-300 mb-1 font-bold">
                    ملاحظات أو أمر العودة:
                  </label>
                  <input
                    type="text"
                    value={interruptNotes}
                    onChange={(e) => setInterruptNotes(e.target.value)}
                    placeholder="مثال: استدعاء للمهمة الميدانية، انتهاء الظرف..."
                    className="w-full bg-white dark:bg-slate-900 border border-teal-300 rounded-xl p-2.5 text-xs"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => setShowInterruptInput(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 dark:text-slate-400"
                >
                  إلغاء
                </button>
                <button
                  onClick={handleInterruptSubmit}
                  className="px-4 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors"
                >
                  تأكيد قطع الإجازة وإعادة الأيام للرصيد
                </button>
              </div>
            </div>
          )}

          {/* Action Notes input for normal approval */}
          {(canBranchHeadApprove || canDeputyCommanderApprove || canForceAdjutantConfirm) && !showRejectInput && (
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                ملاحظات أو توجيهات القرار:
              </label>
              <input
                type="text"
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                placeholder="أدخل أي ملاحظات ترغب بإرفاقها مع القرار..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 rounded-xl px-3.5 py-2 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}

        </div>

        {/* Modal Action Bar (Tailored to Role) */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/80 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            إغلاق
          </button>

          {/* Action buttons based on Role and Stage */}
          <div className="flex items-center gap-2">
            
            {/* رئيس الفرع */}
            {canBranchHeadApprove && (
              <>
                <button
                  type="button"
                  onClick={() => setShowRejectInput(true)}
                  className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40 text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  <span>رفض الطلب</span>
                </button>
                <button
                  type="button"
                  onClick={() => onApprove(request.id, actionNotes.trim() || 'معتمد من رئيس الفرع وتم رفعه لسعادة مساعد قائد الوحدة.')}
                  className="px-5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black shadow-md shadow-amber-600/20 transition-all flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>اعتماد رئيس الفرع والرفع للمساعد</span>
                </button>
              </>
            )}

            {/* مساعد قائد الوحدة */}
            {canDeputyCommanderApprove && (
              <>
                <button
                  type="button"
                  onClick={() => setShowRejectInput(true)}
                  className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40 text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  <span>رفض الطلب</span>
                </button>
                <button
                  type="button"
                  onClick={() => onApprove(request.id, actionNotes.trim() || 'يعتمد قيادياً ويرفع لسعادة وكيل القوة للتدقيق والتثبيت.')}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-black shadow-md shadow-purple-600/20 transition-all flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>الاعتماد القيادي والرفع للوكيل</span>
                </button>
              </>
            )}

            {/* وكيل القوة (التدقيق والتثبيت النهائي) */}
            {canForceAdjutantConfirm && (
              <>
                <button
                  type="button"
                  onClick={() => setShowRejectInput(true)}
                  className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950/40 text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  <span>رفض بعد التدقيق</span>
                </button>
                <button
                  type="button"
                  onClick={() => onFinalConfirm(request.id, actionNotes.trim() || 'تم التدقيق النهائي ومطابقة التمام الفعلي وتثبيت الإجازة وخصم الرصيد.')}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-lg shadow-emerald-600/30 transition-all flex items-center gap-2 ring-2 ring-emerald-400/50"
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>التدقيق والتثبيت النهائي (خصم الرصيد)</span>
                </button>
              </>
            )}

            {/* وكيل القوة - إدارة الإجازة المثبتة (قطع أو إلغاء) */}
            {canForceAdjutantModify && (
              <>
                <button
                  type="button"
                  onClick={() => onCancelLeave(request.id, 'تم إلغاء الإجازة بقرار وكيل القوة وإعادة كامل الأيام للرصيد.')}
                  className="px-4 py-2 rounded-xl border border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 text-xs font-bold transition-colors flex items-center gap-1.5"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>إلغاء الإجازة وإعادة الرصيد</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowInterruptInput(true)}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-black transition-colors flex items-center gap-1.5"
                >
                  <Scissors className="w-4 h-4" />
                  <span>قطع الإجازة (عودة مبكرة)</span>
                </button>
              </>
            )}

          </div>

        </div>

      </div>
    </div>
  );
};
