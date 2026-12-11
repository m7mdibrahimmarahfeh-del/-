import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  ShieldCheck, 
  Edit, 
  X, 
  Check, 
  Calendar, 
  Award,
  Phone,
  Building
} from 'lucide-react';
import { Branch, LeaveRequest, Personnel, Section, UserProfile } from '../types';
import { PersonnelAuditCard } from './PersonnelAuditCard';

interface PersonnelRosterProps {
  personnelList: Personnel[];
  branches: Branch[];
  sections: Section[];
  requests: LeaveRequest[];
  currentUser: UserProfile;
  onAddPersonnel: (personnel: Omit<Personnel, 'id'>) => void;
  onUpdateBalances: (personnelId: string, annual: number, grant: number, sick: number) => void;
}

export const PersonnelRoster: React.FC<PersonnelRosterProps> = ({
  personnelList,
  branches,
  sections,
  requests,
  currentUser,
  onAddPersonnel,
  onUpdateBalances
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBranchId, setSelectedBranchId] = useState<string>('all');
  const [selectedPersonnelForCard, setSelectedPersonnelForCard] = useState<Personnel | null>(null);
  
  // Add Personnel Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newRank, setNewRank] = useState<string>('جندي أول');
  const [newName, setNewName] = useState<string>('');
  const [newMilNumber, setNewMilNumber] = useState<string>('');
  const [newBranchId, setNewBranchId] = useState<string>(branches[0]?.id || '');
  const [newSectionId, setNewSectionId] = useState<string>(sections[0]?.id || '');
  const [newPhone, setNewPhone] = useState<string>('0790000000');
  const [newAnnual, setNewAnnual] = useState<number>(30);
  const [newGrant, setNewGrant] = useState<number>(5);
  const [newSick, setNewSick] = useState<number>(15);

  // Edit Balances Modal State
  const [editingPersonnel, setEditingPersonnel] = useState<Personnel | null>(null);
  const [editAnnual, setEditAnnual] = useState<number>(30);
  const [editGrant, setEditGrant] = useState<number>(5);
  const [editSick, setEditSick] = useState<number>(15);

  const canManage = currentUser.role === 'force_adjutant';

  // Sections for new personnel modal
  const modalSections = useMemo(() => {
    return sections.filter(s => s.branch_id === newBranchId);
  }, [sections, newBranchId]);

  // Filtered list
  const filteredPersonnel = useMemo(() => {
    return personnelList.filter(p => {
      if (selectedBranchId !== 'all' && p.branch_id !== selectedBranchId) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchName = p.name.toLowerCase().includes(q);
        const matchNum = p.military_number.includes(q);
        const matchRank = p.rank.toLowerCase().includes(q);
        if (!matchName && !matchNum && !matchRank) return false;
      }
      return true;
    });
  }, [personnelList, selectedBranchId, searchQuery]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newMilNumber.trim()) {
      alert('يرجى ملء الاسم والرقم العسكري');
      return;
    }

    const branch = branches.find(b => b.id === newBranchId);
    const section = sections.find(s => s.id === newSectionId);

    onAddPersonnel({
      military_number: newMilNumber.trim(),
      rank: newRank,
      name: newName.trim(),
      branch_id: newBranchId,
      branch_name: branch?.name || '',
      section_id: newSectionId,
      section_name: section?.name || '',
      phone: newPhone.trim(),
      annual_leave_balance: newAnnual,
      grant_leave_balance: newGrant,
      sick_leave_balance: newSick,
      current_duty_status: 'present'
    });

    setIsAddModalOpen(false);
    setNewName('');
    setNewMilNumber('');
  };

  const handleSaveEditBalances = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingPersonnel) return;

    onUpdateBalances(editingPersonnel.id, editAnnual, editGrant, editSick);
    setEditingPersonnel(null);
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div>
          <h2 className="text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>سجل القوة والأفراد وبطاقات التدقيق</span>
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            متابعة أرصدة الإجازات السنوية، المنح، والمرضية وتاريخ آخر إجازة لكل فرد
          </p>
        </div>

        {canManage && (
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-600/20 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة فرد جديد للقوة</span>
          </button>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="البحث بالاسم أو الرقم العسكري أو الرتبة..."
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pr-9 pl-4 py-2 text-xs text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500"
          />
        </div>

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
      </div>

      {/* Grid of Personnel with quick Audit Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredPersonnel.map((p) => (
          <div key={p.id} className="relative group">
            <PersonnelAuditCard
              personnel={p}
              requests={requests}
              isCompact={false}
            />

            {/* Quick Action Button for Adjutant (تعديل الأرصدة) */}
            {canManage && (
              <div className="mt-2 flex justify-end">
                <button
                  onClick={() => {
                    setEditingPersonnel(p);
                    setEditAnnual(p.annual_leave_balance);
                    setEditGrant(p.grant_leave_balance);
                    setEditSick(p.sick_leave_balance);
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 flex items-center gap-1.5 transition-colors"
                >
                  <Edit className="w-3.5 h-3.5 text-slate-500" />
                  <span>تعديل الأرصدة اليدوي (وكيل القوة)</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add Personnel Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="relative w-full max-w-lg my-8 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                إضافة فرد عسكري جديد لسجل القوة
              </h3>
              <button onClick={() => setIsAddModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">الرتبة:</label>
                  <select
                    value={newRank}
                    onChange={(e) => setNewRank(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                  >
                    <option value="جندي">جندي</option>
                    <option value="جندي أول">جندي أول</option>
                    <option value="عريف">عريف</option>
                    <option value="وكيل رقيب">وكيل رقيب</option>
                    <option value="رقيب">رقيب</option>
                    <option value="رقيب أول">رقيب أول</option>
                    <option value="رئيس رقباء">رئيس رقباء</option>
                    <option value="ملازم">ملازم</option>
                    <option value="ملازم أول">ملازم أول</option>
                    <option value="نقيب">نقيب</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">الرقم العسكري:</label>
                  <input
                    type="text"
                    value={newMilNumber}
                    onChange={(e) => setNewMilNumber(e.target.value)}
                    placeholder="مثال: 71203"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">الاسم الرباعي:</label>
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="الاسم الكامل للفرد..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">الفرع:</label>
                  <select
                    value={newBranchId}
                    onChange={(e) => {
                      setNewBranchId(e.target.value);
                      const firstSection = sections.find(s => s.branch_id === e.target.value);
                      if (firstSection) setNewSectionId(firstSection.id);
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                  >
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">القسم:</label>
                  <select
                    value={newSectionId}
                    onChange={(e) => setNewSectionId(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                  >
                    {modalSections.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">رقم الجوال:</label>
                <input
                  type="text"
                  value={newPhone}
                  onChange={(e) => setNewPhone(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="grid grid-cols-3 gap-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl">
                <div>
                  <label className="block font-bold text-slate-500 mb-1">رصيد السنوية:</label>
                  <input
                    type="number"
                    value={newAnnual}
                    onChange={(e) => setNewAnnual(parseInt(e.target.value) || 0)}
                    className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">رصيد المنح:</label>
                  <input
                    type="number"
                    value={newGrant}
                    onChange={(e) => setNewGrant(parseInt(e.target.value) || 0)}
                    className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-500 mb-1">رصيد المرضية:</label>
                  <input
                    type="number"
                    value={newSick}
                    onChange={(e) => setNewSick(parseInt(e.target.value) || 0)}
                    className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900 font-bold"
                  />
                </div>
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-black text-xs"
                >
                  إضافة وسجل بالقوة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Balances Modal */}
      {editingPersonnel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="relative w-full max-w-md my-8 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                تعديل أرصدة الإجازات (وكيل القوة)
              </h3>
              <button onClick={() => setEditingPersonnel(null)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="text-xs text-slate-600 dark:text-slate-300">
              تعديل مباشر لأرصدة الفرد: <span className="font-black">{editingPersonnel.rank} / {editingPersonnel.name}</span>
            </div>

            <form onSubmit={handleSaveEditBalances} className="space-y-4 text-xs">
              <div className="space-y-3">
                <div>
                  <label className="block font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                    رصيد الإجازة السنوية (أيام):
                  </label>
                  <input
                    type="number"
                    value={editAnnual}
                    onChange={(e) => setEditAnnual(parseInt(e.target.value) || 0)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-black text-sm"
                  />
                </div>

                <div>
                  <label className="block font-bold text-indigo-700 dark:text-indigo-400 mb-1">
                    رصيد إجازات المنح (أيام):
                  </label>
                  <input
                    type="number"
                    value={editGrant}
                    onChange={(e) => setEditGrant(parseInt(e.target.value) || 0)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-black text-sm"
                  />
                </div>

                <div>
                  <label className="block font-bold text-rose-700 dark:text-rose-400 mb-1">
                    رصيد الإجازات المرضية (أيام):
                  </label>
                  <input
                    type="number"
                    value={editSick}
                    onChange={(e) => setEditSick(parseInt(e.target.value) || 0)}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 font-black text-sm"
                  />
                </div>
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingPersonnel(null)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-black text-xs"
                >
                  حفظ وتحديث الأرصدة
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
