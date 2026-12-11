import React, { useState, useMemo } from 'react';
import { 
  FileCheck, 
  Plus, 
  Search, 
  Filter, 
  Clock, 
  Calendar, 
  User, 
  ChevronLeft, 
  AlertTriangle,
  CheckCircle2,
  SlidersHorizontal,
  Building
} from 'lucide-react';
import { Branch, LeaveRequest, LeaveRequestStatus, LeaveType, Role, UserProfile } from '../types';
import { 
  formatArabicDate, 
  formatArabicDateTime, 
  getLeaveStatusDetails, 
  getLeaveTypeDetails 
} from '../utils/dateCalculations';

interface LeaveRequestsTableProps {
  requests: LeaveRequest[];
  branches: Branch[];
  currentUser: UserProfile;
  onOpenNewLeaveModal: () => void;
  onSelectRequest: (request: LeaveRequest) => void;
}

export const LeaveRequestsTable: React.FC<LeaveRequestsTableProps> = ({
  requests,
  branches,
  currentUser,
  onOpenNewLeaveModal,
  onSelectRequest
}) => {
  const [activeFilterTab, setActiveFilterTab] = useState<'my_pending' | 'all' | 'confirmed' | 'rejected'>('my_pending');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // تحديد ما إذا كان الطلب بانتظار إجراء المستخدم الحالي
  const isPendingForCurrentRole = (req: LeaveRequest): boolean => {
    switch (currentUser.role) {
      case 'branch_head':
        return req.status === 'submitted' && (currentUser.branch_id ? req.branch_id === currentUser.branch_id : true);
      case 'deputy_commander':
        return req.status === 'branch_approved';
      case 'force_adjutant':
        return req.status === 'deputy_approved';
      case 'section_head':
        return req.status === 'submitted'; // يرى طلبات قسمه المرفوعة حديثاً
      default:
        return false;
    }
  };

  // تصفية الطلبات بناءً على الدور الحالي والتاب والخيارات
  const filteredRequests = useMemo(() => {
    return requests.filter(req => {
      // رئيس القسم يرى طلبات قسمه فقط
      if (currentUser.role === 'section_head' && currentUser.section_id) {
        if (req.section_id !== currentUser.section_id) return false;
      }
      // رئيس الفرع يرى طلبات فرعه فقط
      if (currentUser.role === 'branch_head' && currentUser.branch_id) {
        if (req.branch_id !== currentUser.branch_id) return false;
      }

      // تصفية التبويبات السريعة
      if (activeFilterTab === 'my_pending') {
        if (!isPendingForCurrentRole(req)) return false;
      } else if (activeFilterTab === 'confirmed') {
        if (req.status !== 'final_confirmed') return false;
      } else if (activeFilterTab === 'rejected') {
        if (req.status !== 'rejected' && req.status !== 'cancelled') return false;
      }

      // تصفية الفروع
      if (selectedBranchId !== 'all' && req.branch_id !== selectedBranchId) {
        return false;
      }

      // تصفية نوع الإجازة
      if (selectedType !== 'all' && req.leave_type !== selectedType) {
        return false;
      }

      // البحث
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = req.personnel_name.toLowerCase().includes(q);
        const matchNum = req.military_number.includes(q);
        const matchReqNum = req.request_number.toLowerCase().includes(q);
        if (!matchName && !matchNum && !matchReqNum) return false;
      }

      return true;
    });
  }, [requests, currentUser, activeFilterTab, selectedBranchId, selectedType, searchQuery]);

  const pendingCount = useMemo(() => {
    return requests.filter(r => isPendingForCurrentRole(r)).length;
  }, [requests, currentUser]);

  const canCreateLeave = currentUser.role === 'section_head' || currentUser.role === 'force_adjutant';

  return (
    <div className="space-y-4">
      
      {/* Top action & title bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <FileCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>طلبات الإجازات ومسار الاعتماد</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            متابعة ومراجعة طلبات الإجازات عبر المستويات الإدارية الأربعة
          </p>
        </div>

        {canCreateLeave && (
          <button
            onClick={onOpenNewLeaveModal}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-600/20 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>رفع طلب إجازة جديد</span>
          </button>
        )}
      </div>

      {/* Tabs & Filters */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-3">
        
        {/* Quick Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-100 dark:border-slate-800 pb-3">
          <button
            onClick={() => setActiveFilterTab('my_pending')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeFilterTab === 'my_pending'
                ? 'bg-amber-100 text-amber-900 dark:bg-amber-950/60 dark:text-amber-200 border border-amber-300 dark:border-amber-800'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>بانتظار إجرائي</span>
            {pendingCount > 0 && (
              <span className="bg-amber-500 text-white text-[10px] px-1.5 py-0.2 rounded-full font-black">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveFilterTab('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeFilterTab === 'all'
                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>كافة الطلبات ({requests.length})</span>
          </button>

          <button
            onClick={() => setActiveFilterTab('confirmed')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeFilterTab === 'confirmed'
                ? 'bg-emerald-100 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200 border border-emerald-300 dark:border-emerald-800'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>المثبتة والمعتمدة</span>
          </button>

          <button
            onClick={() => setActiveFilterTab('rejected')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
              activeFilterTab === 'rejected'
                ? 'bg-rose-100 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200 border border-rose-300 dark:border-rose-800'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span>المرفوضة والملغاة</span>
          </button>
        </div>

        {/* Search & dropdowns */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="البحث برقم الطلب، اسم الفرد، أو رقمه العسكري..."
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pr-9 pl-4 py-2 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          {currentUser.role !== 'section_head' && (
            <select
              value={selectedBranchId}
              onChange={(e) => setSelectedBranchId(e.target.value)}
              className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200"
            >
              <option value="all">كافة الفروع</option>
              {branches.map(b => (
                <option key={b.id} value={b.id}>{b.name}</option>
              ))}
            </select>
          )}

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 rounded-xl px-3 py-2 text-xs font-black text-emerald-800 dark:text-emerald-300 focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">فلتر نوع الإجازة: (الكل)</option>
            <option value="annual">إجازة سنوية (annual)</option>
            <option value="grant">إجازة منحة (grant)</option>
            <option value="sick">إجازة مرضية (sick)</option>
          </select>
        </div>

      </div>

      {/* Requests Table / Cards */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-black">
              <tr>
                <th className="py-3 px-4">رقم الطلب</th>
                <th className="py-3 px-4">الفرد والرتبة</th>
                <th className="py-3 px-4">القسم والفرع</th>
                <th className="py-3 px-4">نوع الإجازة</th>
                <th className="py-3 px-4">المدة والتواريخ</th>
                <th className="py-3 px-4">أيام العمل الفعلية</th>
                <th className="py-3 px-4">مرحلة ومسار الطلب</th>
                <th className="py-3 px-4 text-center">الإجراء</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Clock className="w-8 h-8 text-slate-300 dark:text-slate-600" />
                      <div className="text-sm font-bold">لا توجد طلبات مطابقة للفلتر المحدد</div>
                      <div className="text-xs text-slate-500">
                        {activeFilterTab === 'my_pending' 
                          ? 'ليس لديك أي طلبات معلقة تتطلب اعتمادك في هذه المرحلة.' 
                          : 'يمكنك تغيير خيارات البحث أو تصفية التبويب أعلاه.'}
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => {
                  const statusInfo = getLeaveStatusDetails(req.status);
                  const typeInfo = getLeaveTypeDetails(req.leave_type);
                  const needsMyAction = isPendingForCurrentRole(req);

                  return (
                    <tr 
                      key={req.id}
                      onClick={() => onSelectRequest(req)}
                      className={`hover:bg-slate-50/80 dark:hover:bg-slate-800/50 cursor-pointer transition-colors ${
                        needsMyAction ? 'bg-amber-50/40 dark:bg-amber-950/20' : ''
                      }`}
                    >
                      {/* Request Number */}
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">
                        <div className="flex items-center gap-1.5">
                          {needsMyAction && (
                            <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
                          )}
                          <span>{req.request_number}</span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-sans font-normal">
                          {formatArabicDate(req.created_at)}
                        </div>
                      </td>

                      {/* Personnel */}
                      <td className="py-3.5 px-4">
                        <div className="font-black text-slate-900 dark:text-white">
                          {req.personnel_rank} / {req.personnel_name}
                        </div>
                        <div className="text-[11px] font-mono text-slate-400">
                          #{req.military_number}
                        </div>
                      </td>

                      {/* Department */}
                      <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                        <div>{req.section_name}</div>
                        <div className="text-[10px] text-slate-400">{req.branch_name}</div>
                      </td>

                      {/* Type */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-block px-2 py-0.5 rounded text-[11px] font-bold ${typeInfo.chipColor}`}>
                          {typeInfo.label}
                        </span>
                      </td>

                      {/* Dates */}
                      <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                        <div className="font-medium">
                          من {formatArabicDate(req.start_date)}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          إلى {formatArabicDate(req.end_date)}
                        </div>
                      </td>

                      {/* Actual Days & Weekend Excluded */}
                      <td className="py-3.5 px-4">
                        <div className="font-black text-emerald-700 dark:text-emerald-400">
                          {req.actual_days} أيام عمل
                        </div>
                        <div className="text-[10px] text-slate-400">
                          (استثناء {req.weekends_count} جمعة/سبت)
                        </div>
                      </td>

                      {/* Workflow Status */}
                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold border ${statusInfo.badgeClass}`}>
                          {statusInfo.label}
                        </span>
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectRequest(req);
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1 mx-auto ${
                            needsMyAction
                              ? 'bg-amber-600 hover:bg-amber-700 text-white shadow-xs'
                              : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <span>{needsMyAction ? 'تدقيق واتخاذ قرار' : 'استعراض'}</span>
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
