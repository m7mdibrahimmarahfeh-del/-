import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  Printer, 
  Filter, 
  Search, 
  Users, 
  CheckCircle, 
  ShieldCheck, 
  Sparkles,
  Calendar,
  AlertCircle,
  FileSpreadsheet,
  Edit3
} from 'lucide-react';
import { Branch, DutyStatus, Personnel, Role, Section, UserProfile } from '../types';
import { formatArabicDate, getDutyStatusDetails } from '../utils/dateCalculations';

interface DailyRollCallProps {
  personnelList: Personnel[];
  branches: Branch[];
  sections: Section[];
  currentUser: UserProfile;
  onUpdateDutyStatus: (personnelId: string, status: DutyStatus, notes?: string) => void;
}

export const DailyRollCall: React.FC<DailyRollCallProps> = ({
  personnelList,
  branches,
  sections,
  currentUser,
  onUpdateDutyStatus
}) => {
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  const [selectedSectionId, setSelectedSectionId] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedLeaveType, setSelectedLeaveType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingPersonnelId, setEditingPersonnelId] = useState<string | null>(null);
  const [newStatus, setNewStatus] = useState<DutyStatus>('present');
  const [statusNotes, setStatusNotes] = useState<string>('');

  const todayStr = useMemo(() => {
    return new Intl.DateTimeFormat('ar-JO-u-ca-gregory', {
      timeZone: 'Asia/Amman',
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    }).format(new Date());
  }, []);

  // Filter sections by selected branch
  const filteredSections = useMemo(() => {
    if (selectedBranchId === 'all') return sections;
    return sections.filter(s => s.branch_id === selectedBranchId);
  }, [sections, selectedBranchId]);

  // Statistics calculation for the unit roll-call
  const stats = useMemo(() => {
    const total = personnelList.length;
    let present = 0;
    let annualLeave = 0;
    let grantLeave = 0;
    let sickLeave = 0;
    let courses = 0;
    let officialMissions = 0;
    let shiftRest = 0;
    let absent = 0;

    personnelList.forEach(p => {
      switch (p.current_duty_status) {
        case 'present': present++; break;
        case 'annual_leave': annualLeave++; break;
        case 'grant_leave': grantLeave++; break;
        case 'sick_leave': sickLeave++; break;
        case 'course': courses++; break;
        case 'official_mission': officialMissions++; break;
        case 'shift_rest': shiftRest++; break;
        case 'absent': absent++; break;
      }
    });

    const totalLeaves = annualLeave + grantLeave + sickLeave;
    const readinessRate = total > 0 ? Math.round(((present + officialMissions) / total) * 100) : 0;

    return {
      total,
      present,
      totalLeaves,
      annualLeave,
      grantLeave,
      sickLeave,
      courses,
      officialMissions,
      shiftRest,
      absent,
      readinessRate
    };
  }, [personnelList]);

  // Filter personnel based on criteria
  const filteredPersonnel = useMemo(() => {
    return personnelList.filter(p => {
      if (selectedBranchId !== 'all' && p.branch_id !== selectedBranchId) return false;
      if (selectedSectionId !== 'all' && p.section_id !== selectedSectionId) return false;
      if (selectedStatus !== 'all' && p.current_duty_status !== selectedStatus) return false;
      
      // Filter by Leave Type (الكل / سنوية / منحة / مرضية)
      if (selectedLeaveType !== 'all') {
        if (selectedLeaveType === 'annual' && p.current_duty_status !== 'annual_leave') return false;
        if (selectedLeaveType === 'grant' && p.current_duty_status !== 'grant_leave') return false;
        if (selectedLeaveType === 'sick' && p.current_duty_status !== 'sick_leave') return false;
      }

      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchName = p.name.toLowerCase().includes(query);
        const matchNumber = p.military_number.includes(query);
        const matchRank = p.rank.toLowerCase().includes(query);
        if (!matchName && !matchNumber && !matchRank) return false;
      }
      return true;
    });
  }, [personnelList, selectedBranchId, selectedSectionId, selectedStatus, selectedLeaveType, searchQuery]);

  const handlePrint = () => {
    window.print();
  };

  const handleSaveStatusChange = (personnelId: string) => {
    onUpdateDutyStatus(personnelId, newStatus, statusNotes.trim());
    setEditingPersonnelId(null);
    setStatusNotes('');
  };

  const canManageRollCall = currentUser.role === 'force_adjutant';

  return (
    <div className="space-y-6">
      
      {/* Official Printable Header (Visible only during Print) */}
      <div className="hidden print:block text-center border-b-2 border-black pb-4 mb-6">
        <div className="text-sm font-bold">المملكة الأردنية الهاشمية</div>
        <div className="text-sm font-bold">القيادة العامة للقوات المسلحة الأردنية - الجيش العربي • الوحدة الميدانية</div>
        <h2 className="text-xl font-black mt-2 underline">
          كشف التمام اليومي الشامل للقوة
        </h2>
        <div className="text-xs mt-1 flex justify-between px-6">
          <span>التاريخ (توقيت عمّان): {todayStr}</span>
          <span>نسبة الجاهزية العامة: {stats.readinessRate}%</span>
        </div>
      </div>

      {/* Screen Header & Print action */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white">
                كشف التمام اليومي للقوة
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                متابعة الحضور الميداني، الإجازات، المهمات، والدورات • {todayStr}
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white text-xs font-bold transition-all flex items-center gap-2 shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة كشف التمام الرسمي</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
        
        {/* Total Strength */}
        <div className="p-3 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-center shadow-xs">
          <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400">القوة الكلية</div>
          <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
            {stats.total}
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5">فرد وضابط</div>
        </div>

        {/* Present (موجود / على رأس عمله) */}
        <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-center shadow-xs">
          <div className="text-[11px] font-bold text-emerald-800 dark:text-emerald-300">حاضر بالعمل</div>
          <div className="text-2xl font-black text-emerald-700 dark:text-emerald-400 mt-1">
            {stats.present}
          </div>
          <div className="text-[10px] text-emerald-600 dark:text-emerald-400 mt-0.5">جاهزية تامة</div>
        </div>

        {/* On Leave (مجازين) */}
        <div className="p-3 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-300 dark:border-blue-800 text-center shadow-xs">
          <div className="text-[11px] font-bold text-blue-800 dark:text-blue-300">إجمالي المجازين</div>
          <div className="text-2xl font-black text-blue-700 dark:text-blue-400 mt-1">
            {stats.totalLeaves}
          </div>
          <div className="text-[10px] text-blue-600 dark:text-blue-400 mt-0.5">سنوية/منح/مرضية</div>
        </div>

        {/* Courses */}
        <div className="p-3 rounded-2xl bg-violet-50 dark:bg-violet-950/40 border border-violet-300 dark:border-violet-800 text-center shadow-xs">
          <div className="text-[11px] font-bold text-violet-800 dark:text-violet-300">دورات تدريبية</div>
          <div className="text-2xl font-black text-violet-700 dark:text-violet-400 mt-1">
            {stats.courses}
          </div>
          <div className="text-[10px] text-violet-600 dark:text-violet-400 mt-0.5">بالمعاهد</div>
        </div>

        {/* Missions */}
        <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-800 text-center shadow-xs">
          <div className="text-[11px] font-bold text-amber-800 dark:text-amber-300">مهمة رسمية</div>
          <div className="text-2xl font-black text-amber-700 dark:text-amber-400 mt-1">
            {stats.officialMissions}
          </div>
          <div className="text-[10px] text-amber-600 dark:text-amber-400 mt-0.5">واجبات خارجية</div>
        </div>

        {/* Shift Rest */}
        <div className="p-3 rounded-2xl bg-sky-50 dark:bg-sky-950/40 border border-sky-300 dark:border-sky-800 text-center shadow-xs">
          <div className="text-[11px] font-bold text-sky-800 dark:text-sky-300">استراحة/مناوبة</div>
          <div className="text-2xl font-black text-sky-700 dark:text-sky-400 mt-1">
            {stats.shiftRest}
          </div>
          <div className="text-[10px] text-sky-600 dark:text-sky-400 mt-0.5">بدل خفارة</div>
        </div>

        {/* Absent */}
        <div className="p-3 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-300 dark:border-red-800 text-center shadow-xs">
          <div className="text-[11px] font-bold text-red-800 dark:text-red-300">غياب</div>
          <div className="text-2xl font-black text-red-700 dark:text-red-400 mt-1">
            {stats.absent}
          </div>
          <div className="text-[10px] text-red-600 dark:text-red-400 mt-0.5">غير مبرر</div>
        </div>

        {/* Readiness Rate % */}
        <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white text-center shadow-sm">
          <div className="text-[11px] font-bold text-emerald-100">نسبة الجاهزية</div>
          <div className="text-2xl font-black mt-1">
            {stats.readinessRate}%
          </div>
          <div className="text-[10px] text-emerald-200 mt-0.5">حاضر + مهمات</div>
        </div>

      </div>

      {/* Filters & Search Toolbar (Hidden during print) */}
      <div className="no-print bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
        
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="البحث بالاسم أو الرقم العسكري أو الرتبة..."
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pr-9 pl-4 py-2 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        {/* Branch Filter */}
        <select
          value={selectedBranchId}
          onChange={(e) => {
            setSelectedBranchId(e.target.value);
            setSelectedSectionId('all');
          }}
          className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
        >
          <option value="all">جميع الفروع</option>
          {branches.map(b => (
            <option key={b.id} value={b.id}>{b.name}</option>
          ))}
        </select>

        {/* Section Filter */}
        <select
          value={selectedSectionId}
          onChange={(e) => setSelectedSectionId(e.target.value)}
          className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
        >
          <option value="all">جميع الأقسام</option>
          {filteredSections.map(s => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        {/* Status Filter */}
        <select
          value={selectedStatus}
          onChange={(e) => {
            setSelectedStatus(e.target.value);
            if (e.target.value !== 'all') setSelectedLeaveType('all');
          }}
          className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200 focus:ring-2 focus:ring-emerald-500"
        >
          <option value="all">كافة الحالات الإدارية</option>
          <option value="present">على رأس عمله / حاضر</option>
          <option value="annual_leave">إجازة سنوية</option>
          <option value="grant_leave">إجازة منح</option>
          <option value="sick_leave">إجازة مرضية</option>
          <option value="shift_rest">استراحة / بدل مناوبة</option>
          <option value="course">دورة تدريبية</option>
          <option value="official_mission">مهمة رسمية</option>
          <option value="absent">غياب</option>
        </select>

        {/* Dedicated Leave Type Filter (المطلوب: الكل / سنوية / منحة / مرضية) */}
        <select
          value={selectedLeaveType}
          onChange={(e) => {
            setSelectedLeaveType(e.target.value);
            if (e.target.value !== 'all') setSelectedStatus('all');
          }}
          className="bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-300 dark:border-emerald-800 rounded-xl px-3 py-2 text-xs font-black text-emerald-800 dark:text-emerald-300 focus:ring-2 focus:ring-emerald-500"
        >
          <option value="all">فلتر نوع الإجازة: (الكل)</option>
          <option value="annual">إجازة سنوية فقط (annual)</option>
          <option value="grant">إجازة منحة فقط (grant)</option>
          <option value="sick">إجازة مرضية فقط (sick)</option>
        </select>

        {canManageRollCall && (
          <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-2.5 py-1.5 rounded-lg border border-emerald-300 dark:border-emerald-800">
            صلاحية تعديل التمام مفعلة (وكيل القوة)
          </span>
        )}
      </div>

      {/* Roll Call Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-black">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">الرتبة والاسم الرباعي</th>
                <th className="py-3 px-4">الرقم العسكري</th>
                <th className="py-3 px-4">الفرع والقسم</th>
                <th className="py-3 px-4">حالة التمام اليومي</th>
                <th className="py-3 px-4">أرصدة الإجازات (سنوية / منحة / مرضية)</th>
                <th className="py-3 px-4">تاريخ آخر إجازة</th>
                <th className="py-3 px-4">ملاحظات التمام</th>
                {canManageRollCall && (
                  <th className="no-print py-3 px-4 text-center">إجراء الوكيل</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredPersonnel.length === 0 ? (
                <tr>
                  <td colSpan={canManageRollCall ? 9 : 8} className="py-12 text-center text-slate-400">
                    لا توجد بيانات مطابقة لخيارات البحث والتصفية.
                  </td>
                </tr>
              ) : (
                filteredPersonnel.map((p, idx) => {
                  const statusInfo = getDutyStatusDetails(p.current_duty_status);
                  const isEditing = editingPersonnelId === p.id;

                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-mono text-slate-400 font-bold">
                        {idx + 1}
                      </td>

                      <td className="py-3 px-4">
                        <div className="font-black text-slate-900 dark:text-white">
                          {p.rank} / {p.name}
                        </div>
                      </td>

                      <td className="py-3 px-4 font-mono font-bold text-slate-600 dark:text-slate-300">
                        {p.military_number}
                      </td>

                      <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                        <div>{p.branch_name}</div>
                        <div className="text-[11px] text-slate-400">{p.section_name}</div>
                      </td>

                      <td className="py-3 px-4">
                        {isEditing ? (
                          <select
                            value={newStatus}
                            onChange={(e) => setNewStatus(e.target.value as DutyStatus)}
                            className="bg-white dark:bg-slate-800 border border-emerald-500 rounded-lg p-1 text-xs font-bold"
                          >
                            <option value="present">على رأس عمله / حاضر</option>
                            <option value="annual_leave">إجازة سنوية</option>
                            <option value="grant_leave">إجازة منح</option>
                            <option value="sick_leave">إجازة مرضية</option>
                            <option value="shift_rest">استراحة / بدل مناوبة</option>
                            <option value="course">دورة تدريبية</option>
                            <option value="official_mission">مهمة رسمية</option>
                            <option value="absent">غياب</option>
                          </select>
                        ) : (
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border ${statusInfo.badgeClass}`}>
                            <span className={`w-2 h-2 rounded-full ${statusInfo.dotColor}`} />
                            {statusInfo.label}
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300" title="رصيد السنوية">
                            سنوية: {p.annual_leave_balance}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300" title="رصيد المنح">
                            منحة: {p.grant_leave_balance}
                          </span>
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300" title="رصيد المرضية">
                            مرضية: {p.sick_leave_balance}
                          </span>
                        </div>
                      </td>

                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400">
                        {p.last_leave_start ? (
                          <div>
                            <div>{formatArabicDate(p.last_leave_start)}</div>
                            <div className="text-[10px] text-slate-400">إلى {formatArabicDate(p.last_leave_end)}</div>
                          </div>
                        ) : (
                          '—'
                        )}
                      </td>

                      <td className="py-3 px-4 text-slate-500 dark:text-slate-400 max-w-[200px] truncate">
                        {isEditing ? (
                          <input
                            type="text"
                            value={statusNotes}
                            onChange={(e) => setStatusNotes(e.target.value)}
                            placeholder="ملاحظات الحالة..."
                            className="bg-white dark:bg-slate-800 border border-slate-300 rounded px-2 py-1 text-xs w-full"
                          />
                        ) : (
                          p.duty_notes || '—'
                        )}
                      </td>

                      {canManageRollCall && (
                        <td className="no-print py-3 px-4 text-center">
                          {isEditing ? (
                            <div className="flex items-center justify-center gap-1">
                              <button
                                onClick={() => handleSaveStatusChange(p.id)}
                                className="px-2.5 py-1 rounded bg-emerald-600 text-white text-[11px] font-bold"
                              >
                                حفظ
                              </button>
                              <button
                                onClick={() => setEditingPersonnelId(null)}
                                className="px-2 py-1 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px]"
                              >
                                إلغاء
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => {
                                setEditingPersonnelId(p.id);
                                setNewStatus(p.current_duty_status);
                                setStatusNotes(p.duty_notes || '');
                              }}
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors"
                              title="تعديل حالة التمام"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Official Signatures Section (Visible during Print) */}
      <div className="hidden print:block mt-12 pt-8 border-t-2 border-black">
        <div className="grid grid-cols-4 gap-6 text-center text-xs">
          <div>
            <div className="font-bold">كاتب التمام</div>
            <div className="mt-8 text-slate-600">........................</div>
            <div className="text-[10px] mt-1">التوقيع والتاريخ</div>
          </div>
          <div>
            <div className="font-bold">وكيل القوة</div>
            <div className="text-xs font-black mt-1">وكيل أول / سلطان المجالي</div>
            <div className="mt-6 text-slate-600">........................</div>
            <div className="text-[10px] mt-1">التوقيع والختم</div>
          </div>
          <div>
            <div className="font-bold">مساعد قائد الوحدة</div>
            <div className="text-xs font-black mt-1">عقيد ركن / فهد الطراونة</div>
            <div className="mt-6 text-slate-600">........................</div>
            <div className="text-[10px] mt-1">التوقيع والاعتماد</div>
          </div>
          <div>
            <div className="font-bold">قائد التشكيل / الوحدة</div>
            <div className="text-xs font-black mt-1">العميد الركن</div>
            <div className="mt-6 text-slate-600">........................</div>
            <div className="text-[10px] mt-1">المصادقة الرسمية</div>
          </div>
        </div>
      </div>

    </div>
  );
};
