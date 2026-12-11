import React, { useState, useMemo } from 'react';
import { 
  Building2, 
  GitBranch, 
  Users, 
  ShieldCheck, 
  Plus, 
  Edit3, 
  Trash2, 
  Key, 
  Eye, 
  EyeOff, 
  Check, 
  X, 
  Search, 
  Filter, 
  RefreshCw, 
  ArrowLeftRight, 
  Database, 
  Calendar, 
  AlertTriangle,
  FolderTree,
  UserCheck,
  ShieldAlert,
  Crown,
  Lock,
  Mail,
  Phone,
  Layers,
  ChevronDown,
  Download,
  Upload
} from 'lucide-react';
import { 
  Branch, 
  DutyStatus, 
  LeaveRequest, 
  LeaveType, 
  Personnel, 
  Role, 
  Section, 
  UserProfile 
} from '../types';
import { formatArabicDate, getDutyStatusDetails } from '../utils/dateCalculations';
import { getSupabaseClient } from '../services/supabaseClient';

interface StructureAndPersonnelManagementProps {
  branches: Branch[];
  sections: Section[];
  personnelList: Personnel[];
  systemUsers: UserProfile[];
  currentRole: Role;
  currentUser: UserProfile;
  isSupabaseConnected: boolean;
  onOpenSupabaseModal: () => void;
  onRoleChange: (role: Role) => void;
  // Branch handlers
  onAddBranch: (branch: Omit<Branch, 'id'>) => void;
  onUpdateBranch: (branchId: string, data: Partial<Branch>) => void;
  onDeleteBranch: (branchId: string) => void;
  // Section handlers
  onAddSection: (section: Omit<Section, 'id'>) => void;
  onUpdateSection: (sectionId: string, data: Partial<Section>) => void;
  onDeleteSection: (sectionId: string) => void;
  // Officer / System Accounts handlers
  onAddSystemUser: (user: Omit<UserProfile, 'id'>) => void;
  onUpdateSystemUser: (userId: string, data: Partial<UserProfile>) => void;
  onDeleteSystemUser: (userId: string) => void;
  // Personnel handlers
  onAddPersonnel: (personnel: Omit<Personnel, 'id'>) => void;
  onUpdatePersonnel: (personnelId: string, data: Partial<Personnel>) => void;
  onDeletePersonnel: (personnelId: string) => void;
  // Sync
  onSyncAllWithSupabase: () => Promise<{ success: boolean; message: string }>;
}

export const StructureAndPersonnelManagement: React.FC<StructureAndPersonnelManagementProps> = ({
  branches,
  sections,
  personnelList,
  systemUsers,
  currentRole,
  currentUser,
  isSupabaseConnected,
  onOpenSupabaseModal,
  onRoleChange,
  onAddBranch,
  onUpdateBranch,
  onDeleteBranch,
  onAddSection,
  onUpdateSection,
  onDeleteSection,
  onAddSystemUser,
  onUpdateSystemUser,
  onDeleteSystemUser,
  onAddPersonnel,
  onUpdatePersonnel,
  onDeletePersonnel,
  onSyncAllWithSupabase
}) => {
  const [activeTab, setActiveTab] = useState<'branches_sections' | 'officers' | 'personnel' | 'sync_supabase'>('branches_sections');

  // Search & Filter States
  const [branchSearch, setBranchSearch] = useState<string>('');
  const [officerSearch, setOfficerSearch] = useState<string>('');
  const [personnelSearch, setPersonnelSearch] = useState<string>('');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<string>('all');
  const [selectedSectionFilter, setSelectedSectionFilter] = useState<string>('all');
  const [revealedPasswords, setRevealedPasswords] = useState<Record<string, boolean>>({});

  // Sync state
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // -------------------------------------------------------------
  // Modals States
  // -------------------------------------------------------------
  
  // Branch Modal
  const [branchModalOpen, setBranchModalOpen] = useState<boolean>(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [branchForm, setBranchForm] = useState({
    code: '',
    name: '',
    description: '',
    head_officer_id: '',
    head_officer_name: '',
    head_officer_rank: 'رائد'
  });

  // Section Modal
  const [sectionModalOpen, setSectionModalOpen] = useState<boolean>(false);
  const [editingSection, setEditingSection] = useState<Section | null>(null);
  const [sectionForm, setSectionForm] = useState({
    branch_id: branches[0]?.id || '',
    code: '',
    name: '',
    head_officer_id: '',
    head_officer_name: '',
    head_officer_rank: 'نقيب'
  });

  // Officer Modal
  const [officerModalOpen, setOfficerModalOpen] = useState<boolean>(false);
  const [editingOfficer, setEditingOfficer] = useState<UserProfile | null>(null);
  const [officerForm, setOfficerForm] = useState({
    name: '',
    rank: 'نقيب',
    military_number: '',
    role: 'section_head' as Role,
    role_title_ar: '',
    username: '',
    email: '',
    password: '',
    branch_id: branches[0]?.id || '',
    section_id: sections[0]?.id || '',
    phone: ''
  });

  // Personnel Modal
  const [personnelModalOpen, setPersonnelModalOpen] = useState<boolean>(false);
  const [editingPersonnel, setEditingPersonnel] = useState<Personnel | null>(null);
  const [personnelForm, setPersonnelForm] = useState({
    military_number: '',
    rank: 'عريف',
    name: '',
    branch_id: branches[0]?.id || '',
    section_id: sections[0]?.id || '',
    phone: '0790000000',
    annual_leave_balance: 30,
    grant_leave_balance: 5,
    sick_leave_balance: 15,
    last_leave_start: '',
    last_leave_end: '',
    last_leave_type: 'annual' as LeaveType,
    current_duty_status: 'present' as DutyStatus,
    duty_notes: ''
  });

  // Sections dynamic for personnel form branch selection
  const formDynamicSections = useMemo(() => {
    return sections.filter(s => s.branch_id === personnelForm.branch_id);
  }, [sections, personnelForm.branch_id]);

  // Sections dynamic for officer form branch selection
  const officerDynamicSections = useMemo(() => {
    return sections.filter(s => s.branch_id === officerForm.branch_id);
  }, [sections, officerForm.branch_id]);

  // Filtered branches
  const filteredBranches = useMemo(() => {
    if (!branchSearch.trim()) return branches;
    const q = branchSearch.toLowerCase().trim();
    return branches.filter(b => b.name.toLowerCase().includes(q) || b.code.toLowerCase().includes(q));
  }, [branches, branchSearch]);

  // Filtered officers
  const filteredOfficers = useMemo(() => {
    if (!officerSearch.trim()) return systemUsers;
    const q = officerSearch.toLowerCase().trim();
    return systemUsers.filter(u => 
      u.name.toLowerCase().includes(q) || 
      u.military_number.includes(q) ||
      (u.username && u.username.toLowerCase().includes(q)) ||
      u.role_title_ar.toLowerCase().includes(q)
    );
  }, [systemUsers, officerSearch]);

  // Filtered personnel
  const filteredPersonnel = useMemo(() => {
    return personnelList.filter(p => {
      if (selectedBranchFilter !== 'all' && p.branch_id !== selectedBranchFilter) return false;
      if (selectedSectionFilter !== 'all' && p.section_id !== selectedSectionFilter) return false;
      if (personnelSearch.trim()) {
        const q = personnelSearch.toLowerCase().trim();
        const matchName = p.name.toLowerCase().includes(q);
        const matchNum = p.military_number.includes(q);
        const matchRank = p.rank.toLowerCase().includes(q);
        if (!matchName && !matchNum && !matchRank) return false;
      }
      return true;
    });
  }, [personnelList, selectedBranchFilter, selectedSectionFilter, personnelSearch]);

  // Filter sections for personnel table dropdown
  const filterSectionsForTable = useMemo(() => {
    if (selectedBranchFilter === 'all') return sections;
    return sections.filter(s => s.branch_id === selectedBranchFilter);
  }, [sections, selectedBranchFilter]);

  // Available Branch Head candidates from systemUsers
  const branchHeadCandidates = useMemo(() => {
    return systemUsers.filter(u => u.role === 'branch_head');
  }, [systemUsers]);

  // Available Section Head candidates from systemUsers
  const sectionHeadCandidates = useMemo(() => {
    return systemUsers.filter(u => u.role === 'section_head');
  }, [systemUsers]);

  // -------------------------------------------------------------
  // Branch Handlers
  // -------------------------------------------------------------
  const handleOpenAddBranch = () => {
    setEditingBranch(null);
    setBranchForm({
      code: `BR-${branches.length + 1}`,
      name: '',
      description: '',
      head_officer_id: '',
      head_officer_name: '',
      head_officer_rank: 'رائد'
    });
    setBranchModalOpen(true);
  };

  const handleOpenEditBranch = (b: Branch) => {
    setEditingBranch(b);
    setBranchForm({
      code: b.code,
      name: b.name,
      description: b.description || '',
      head_officer_id: b.head_officer_id || '',
      head_officer_name: b.head_officer_name || '',
      head_officer_rank: b.head_officer_rank || 'رائد'
    });
    setBranchModalOpen(true);
  };

  const handleSaveBranch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!branchForm.name.trim() || !branchForm.code.trim()) {
      alert('يرجى إدخال اسم الفرع والرمز الإداري');
      return;
    }

    let headName = branchForm.head_officer_name;
    let headRank = branchForm.head_officer_rank;
    if (branchForm.head_officer_id) {
      const selectedOfficer = systemUsers.find(u => u.id === branchForm.head_officer_id);
      if (selectedOfficer) {
        headName = selectedOfficer.name;
        headRank = selectedOfficer.rank;
      }
    }

    if (editingBranch) {
      onUpdateBranch(editingBranch.id, {
        code: branchForm.code.trim(),
        name: branchForm.name.trim(),
        description: branchForm.description.trim(),
        head_officer_id: branchForm.head_officer_id || undefined,
        head_officer_name: headName || undefined,
        head_officer_rank: headRank || undefined
      });
    } else {
      onAddBranch({
        code: branchForm.code.trim(),
        name: branchForm.name.trim(),
        description: branchForm.description.trim(),
        head_officer_id: branchForm.head_officer_id || undefined,
        head_officer_name: headName || undefined,
        head_officer_rank: headRank || undefined
      });
    }
    setBranchModalOpen(false);
  };

  const handleDeleteBranchClick = (branchId: string, branchName: string) => {
    const hasSections = sections.some(s => s.branch_id === branchId);
    const hasPersonnel = personnelList.some(p => p.branch_id === branchId);

    if (hasPersonnel || hasSections) {
      if (!window.confirm(`تحذير: هذا الفرع (${branchName}) يحتوي على أقسام أو أفراد تابعين له. هل أنت متأكد من حذفه؟`)) {
        return;
      }
    } else {
      if (!window.confirm(`هل أنت متأكد من حذف الفرع (${branchName})؟`)) {
        return;
      }
    }
    onDeleteBranch(branchId);
  };

  // -------------------------------------------------------------
  // Section Handlers
  // -------------------------------------------------------------
  const handleOpenAddSection = (preferredBranchId?: string) => {
    setEditingSection(null);
    const targetBranchId = preferredBranchId || branches[0]?.id || '';
    setSectionForm({
      branch_id: targetBranchId,
      code: `SEC-${sections.length + 1}`,
      name: '',
      head_officer_id: '',
      head_officer_name: '',
      head_officer_rank: 'نقيب'
    });
    setSectionModalOpen(true);
  };

  const handleOpenEditSection = (s: Section) => {
    setEditingSection(s);
    setSectionForm({
      branch_id: s.branch_id,
      code: s.code,
      name: s.name,
      head_officer_id: s.head_officer_id || '',
      head_officer_name: s.head_officer_name || '',
      head_officer_rank: s.head_officer_rank || 'نقيب'
    });
    setSectionModalOpen(true);
  };

  const handleSaveSection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sectionForm.name.trim() || !sectionForm.code.trim()) {
      alert('يرجى إدخال اسم القسم ورمزه');
      return;
    }

    let headName = sectionForm.head_officer_name;
    let headRank = sectionForm.head_officer_rank;
    if (sectionForm.head_officer_id) {
      const selectedOfficer = systemUsers.find(u => u.id === sectionForm.head_officer_id);
      if (selectedOfficer) {
        headName = selectedOfficer.name;
        headRank = selectedOfficer.rank;
      }
    }

    if (editingSection) {
      onUpdateSection(editingSection.id, {
        branch_id: sectionForm.branch_id,
        code: sectionForm.code.trim(),
        name: sectionForm.name.trim(),
        head_officer_id: sectionForm.head_officer_id || undefined,
        head_officer_name: headName || undefined,
        head_officer_rank: headRank || undefined
      });
    } else {
      onAddSection({
        branch_id: sectionForm.branch_id,
        code: sectionForm.code.trim(),
        name: sectionForm.name.trim(),
        head_officer_id: sectionForm.head_officer_id || undefined,
        head_officer_name: headName || undefined,
        head_officer_rank: headRank || undefined
      });
    }
    setSectionModalOpen(false);
  };

  const handleDeleteSectionClick = (sectionId: string, sectionName: string) => {
    const hasPersonnel = personnelList.some(p => p.section_id === sectionId);
    if (hasPersonnel) {
      if (!window.confirm(`تحذير: هذا القسم (${sectionName}) يضم أفراداً مسجلين. هل أنت متأكد من حذفه؟`)) {
        return;
      }
    } else {
      if (!window.confirm(`هل أنت متأكد من حذف القسم (${sectionName})؟`)) {
        return;
      }
    }
    onDeleteSection(sectionId);
  };

  // -------------------------------------------------------------
  // Officer Handlers
  // -------------------------------------------------------------
  const handleOpenAddOfficer = (role?: Role) => {
    setEditingOfficer(null);
    const targetRole = role || 'section_head';
    setOfficerForm({
      name: '',
      rank: targetRole === 'deputy_commander' ? 'عقيد ركن' : targetRole === 'branch_head' ? 'رائد' : targetRole === 'force_adjutant' ? 'رئيس رقباء' : 'نقيب',
      military_number: '',
      role: targetRole,
      role_title_ar: targetRole === 'deputy_commander' ? 'مساعد قائد الوحدة' : targetRole === 'force_adjutant' ? 'وكيل القوة' : '',
      username: '',
      email: '',
      password: 'Pass@2026_User',
      branch_id: branches[0]?.id || '',
      section_id: sections[0]?.id || '',
      phone: '0790000000'
    });
    setOfficerModalOpen(true);
  };

  const handleOpenEditOfficer = (u: UserProfile) => {
    setEditingOfficer(u);
    setOfficerForm({
      name: u.name,
      rank: u.rank,
      military_number: u.military_number,
      role: u.role,
      role_title_ar: u.role_title_ar,
      username: u.username || '',
      email: u.email || '',
      password: u.password || 'Pass@2026_User',
      branch_id: u.branch_id || branches[0]?.id || '',
      section_id: u.section_id || sections[0]?.id || '',
      phone: u.phone || ''
    });
    setOfficerModalOpen(true);
  };

  const handleSaveOfficer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!officerForm.name.trim() || !officerForm.military_number.trim()) {
      alert('يرجى إدخال اسم المسؤول ورقمه العسكري');
      return;
    }

    const branch = branches.find(b => b.id === officerForm.branch_id);
    const section = sections.find(s => s.id === officerForm.section_id);

    let roleTitle = officerForm.role_title_ar.trim();
    if (!roleTitle) {
      if (officerForm.role === 'deputy_commander') roleTitle = 'مساعد قائد الوحدة';
      else if (officerForm.role === 'force_adjutant') roleTitle = 'وكيل القوة';
      else if (officerForm.role === 'branch_head') roleTitle = `رئيس ${branch?.name || 'الفرع'}`;
      else if (officerForm.role === 'section_head') roleTitle = `رئيس ${section?.name || 'القسم'}`;
    }

    const officerData: Partial<UserProfile> = {
      name: officerForm.name.trim(),
      rank: officerForm.rank.trim(),
      military_number: officerForm.military_number.trim(),
      role: officerForm.role,
      role_title_ar: roleTitle,
      username: officerForm.username.trim() || `user_${officerForm.military_number}`,
      email: officerForm.email.trim() || `${officerForm.username || officerForm.military_number}@tamam.mil`,
      password: officerForm.password || 'Pass@2026_User',
      branch_id: officerForm.role === 'deputy_commander' || officerForm.role === 'force_adjutant' ? undefined : officerForm.branch_id,
      branch_name: officerForm.role === 'deputy_commander' || officerForm.role === 'force_adjutant' ? undefined : branch?.name,
      section_id: officerForm.role === 'section_head' ? officerForm.section_id : undefined,
      section_name: officerForm.role === 'section_head' ? section?.name : undefined,
      phone: officerForm.phone.trim()
    };

    if (editingOfficer) {
      onUpdateSystemUser(editingOfficer.id, officerData);
    } else {
      onAddSystemUser(officerData as Omit<UserProfile, 'id'>);
    }
    setOfficerModalOpen(false);
  };

  // -------------------------------------------------------------
  // Personnel Handlers
  // -------------------------------------------------------------
  const handleOpenAddPersonnel = (preferredBranchId?: string, preferredSectionId?: string) => {
    setEditingPersonnel(null);
    const bId = preferredBranchId || branches[0]?.id || '';
    const relevantSecs = sections.filter(s => s.branch_id === bId);
    const sId = preferredSectionId || relevantSecs[0]?.id || sections[0]?.id || '';

    setPersonnelForm({
      military_number: '',
      rank: 'جندي أول',
      name: '',
      branch_id: bId,
      section_id: sId,
      phone: '0790000000',
      annual_leave_balance: 30,
      grant_leave_balance: 5,
      sick_leave_balance: 15,
      last_leave_start: '',
      last_leave_end: '',
      last_leave_type: 'annual',
      current_duty_status: 'present',
      duty_notes: ''
    });
    setPersonnelModalOpen(true);
  };

  const handleOpenEditPersonnel = (p: Personnel) => {
    setEditingPersonnel(p);
    setPersonnelForm({
      military_number: p.military_number,
      rank: p.rank,
      name: p.name,
      branch_id: p.branch_id,
      section_id: p.section_id,
      phone: p.phone,
      annual_leave_balance: p.annual_leave_balance,
      grant_leave_balance: p.grant_leave_balance,
      sick_leave_balance: p.sick_leave_balance,
      last_leave_start: p.last_leave_start || '',
      last_leave_end: p.last_leave_end || '',
      last_leave_type: p.last_leave_type || 'annual',
      current_duty_status: p.current_duty_status,
      duty_notes: p.duty_notes || ''
    });
    setPersonnelModalOpen(true);
  };

  const handleSavePersonnel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!personnelForm.name.trim() || !personnelForm.military_number.trim()) {
      alert('يرجى إدخال اسم الفرد ورقمه العسكري');
      return;
    }

    const branch = branches.find(b => b.id === personnelForm.branch_id);
    const section = sections.find(s => s.id === personnelForm.section_id);

    const personnelData = {
      military_number: personnelForm.military_number.trim(),
      rank: personnelForm.rank.trim(),
      name: personnelForm.name.trim(),
      branch_id: personnelForm.branch_id,
      branch_name: branch?.name || '',
      section_id: personnelForm.section_id,
      section_name: section?.name || '',
      phone: personnelForm.phone.trim(),
      annual_leave_balance: Number(personnelForm.annual_leave_balance) || 0,
      grant_leave_balance: Number(personnelForm.grant_leave_balance) || 0,
      sick_leave_balance: Number(personnelForm.sick_leave_balance) || 0,
      last_leave_start: personnelForm.last_leave_start || undefined,
      last_leave_end: personnelForm.last_leave_end || undefined,
      last_leave_type: personnelForm.last_leave_start ? personnelForm.last_leave_type : undefined,
      current_duty_status: personnelForm.current_duty_status,
      duty_notes: personnelForm.duty_notes.trim() || undefined
    };

    if (editingPersonnel) {
      onUpdatePersonnel(editingPersonnel.id, personnelData);
    } else {
      onAddPersonnel(personnelData);
    }
    setPersonnelModalOpen(false);
  };

  // -------------------------------------------------------------
  // Full Sync Handler
  // -------------------------------------------------------------
  const handleTriggerSync = async () => {
    setIsSyncing(true);
    setSyncStatusMsg(null);
    try {
      const res = await onSyncAllWithSupabase();
      setSyncStatusMsg({
        type: res.success ? 'success' : 'error',
        text: res.message
      });
    } catch (err: any) {
      setSyncStatusMsg({
        type: 'error',
        text: err?.message || 'حدث خطأ أثناء المزامنة'
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const togglePasswordVisibility = (id: string) => {
    setRevealedPasswords(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Export full JSON backup
  const handleExportBackup = () => {
    const data = {
      version: '1.0',
      timestamp: new Date().toISOString(),
      branches,
      sections,
      systemUsers,
      personnelList
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tamam_system_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner & Control Center Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white p-6 rounded-3xl shadow-lg border border-slate-700/60 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-emerald-600/30 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shadow-inner">
              <FolderTree className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl sm:text-2xl font-black">
                  إدارة الهيكلية والأفراد والمستخدمين
                </h2>
                <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-xs px-2.5 py-0.5 rounded-full font-bold">
                  مركز تحكم وكيل القوة
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                إضافة وتعديل وحذف الفروع والأقسام، حسابات القيادة والمسؤولين، وسجل أفراد القوة مع الربط الفوري
              </p>
            </div>
          </div>

          {/* Quick Stats Badges */}
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <div className="bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/10 font-bold">
              الفروع: <span className="text-emerald-300 font-mono text-sm">{branches.length}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/10 font-bold">
              الأقسام: <span className="text-emerald-300 font-mono text-sm">{sections.length}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/10 font-bold">
              المسؤولون: <span className="text-emerald-300 font-mono text-sm">{systemUsers.length}</span>
            </div>
            <div className="bg-white/10 backdrop-blur-xs px-3 py-1.5 rounded-xl border border-white/10 font-bold">
              أفراد القوة: <span className="text-emerald-300 font-mono text-sm">{personnelList.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Tab Bar */}
      <div className="bg-white dark:bg-slate-900 p-2 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveTab('branches_sections')}
          className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === 'branches_sections'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-700/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <GitBranch className="w-4 h-4" />
          <span>1. الفروع والأقسام ({branches.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('officers')}
          className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === 'officers'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-700/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>2. القيادة والمسؤولون ({systemUsers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('personnel')}
          className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === 'personnel'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-700/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>3. إدارة الأفراد والأرصدة ({personnelList.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('sync_supabase')}
          className={`flex-1 min-w-[160px] py-3 px-4 rounded-xl text-xs sm:text-sm font-black transition-all flex items-center justify-center gap-2 ${
            activeTab === 'sync_supabase'
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-700/20'
              : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          }`}
        >
          <Database className="w-4 h-4" />
          <span>4. الربط والحفظ الفوري</span>
          {isSupabaseConnected && <span className="w-2 h-2 rounded-full bg-emerald-400" />}
        </button>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: الفروع والأقسام (Branches & Sections)                               */}
      {/* ========================================================================= */}
      {activeTab === 'branches_sections' && (
        <div className="space-y-5">
          {/* Action Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              <input
                type="text"
                value={branchSearch}
                onChange={(e) => setBranchSearch(e.target.value)}
                placeholder="البحث في الفروع بالاسم أو الرمز الإداري..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pr-9 pl-4 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleOpenAddSection()}
                className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4 text-emerald-600" />
                <span>إضافة قسم جديد</span>
              </button>
              <button
                onClick={handleOpenAddBranch}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-700/20 transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة فرع جديد</span>
              </button>
            </div>
          </div>

          {/* Branches & Sub-sections Tree View */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filteredBranches.map(branch => {
              const branchSections = sections.filter(s => s.branch_id === branch.id);
              const branchPersonnelCount = personnelList.filter(p => p.branch_id === branch.id).length;

              return (
                <div 
                  key={branch.id}
                  className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 shadow-xs space-y-4"
                >
                  {/* Branch Card Header */}
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 flex items-center justify-center text-emerald-700 dark:text-emerald-400 font-bold shrink-0">
                        {branch.code.slice(0, 3)}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-black text-slate-900 dark:text-white">
                            {branch.name}
                          </h3>
                          <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                            {branch.code}
                          </span>
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                          رئيس الفرع: <span className="font-bold text-slate-800 dark:text-slate-200">{branch.head_officer_name || 'غير معيّن'}</span>
                        </div>
                        {branch.description && (
                          <p className="text-[11px] text-slate-400 mt-1 line-clamp-1">
                            {branch.description}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => handleOpenEditBranch(branch)}
                        title="تعديل الفرع"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-slate-800"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteBranchClick(branch.id, branch.name)}
                        title="حذف الفرع"
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-slate-800"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Sections List in this Branch */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 px-1">
                      <span>الأقسام التابعة ({branchSections.length}) • إجمالي الأفراد: {branchPersonnelCount}</span>
                      <button
                        onClick={() => handleOpenAddSection(branch.id)}
                        className="text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-bold"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>إضافة قسم لهذا الفرع</span>
                      </button>
                    </div>

                    {branchSections.length === 0 ? (
                      <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/40 text-center text-xs text-slate-400 italic">
                        لا توجد أقسام مضافة تحت هذا الفرع حتى الآن.
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800 border border-slate-100 dark:border-slate-800 rounded-xl overflow-hidden">
                        {branchSections.map(sec => {
                          const secPersonnelCount = personnelList.filter(p => p.section_id === sec.id).length;
                          return (
                            <div 
                              key={sec.id}
                              className="p-3 bg-slate-50/50 dark:bg-slate-800/30 hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors flex items-center justify-between gap-3 text-xs"
                            >
                              <div className="flex items-center gap-2.5">
                                <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300">
                                  {sec.code}
                                </span>
                                <div>
                                  <div className="font-black text-slate-900 dark:text-white">
                                    {sec.name}
                                  </div>
                                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                                    رئيس القسم: <span className="font-semibold">{sec.head_officer_name || 'غير معيّن'}</span> • القوة: <span className="font-bold text-emerald-600 dark:text-emerald-400">{secPersonnelCount} فرد</span>
                                  </div>
                                </div>
                              </div>

                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => handleOpenAddPersonnel(branch.id, sec.id)}
                                  title="إضافة فرد لهذا القسم"
                                  className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-700 hover:bg-emerald-50 dark:hover:bg-emerald-950 text-slate-600 dark:text-slate-300 hover:text-emerald-600 text-[10px] font-bold flex items-center gap-1"
                                >
                                  <Plus className="w-3 h-3" />
                                  <span>فرد</span>
                                </button>
                                <button
                                  onClick={() => handleOpenEditSection(sec)}
                                  title="تعديل القسم"
                                  className="p-1 rounded text-slate-400 hover:text-emerald-600"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteSectionClick(sec.id, sec.name)}
                                  title="حذف القسم"
                                  className="p-1 rounded text-slate-400 hover:text-rose-600"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: القيادة والمسؤولون (حسابات النظام)                                   */}
      {/* ========================================================================= */}
      {activeTab === 'officers' && (
        <div className="space-y-5">
          {/* Action Bar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              <input
                type="text"
                value={officerSearch}
                onChange={(e) => setOfficerSearch(e.target.value)}
                placeholder="البحث بالاسم أو الرقم العسكري أو اسم المستخدم أو المنصب..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pr-9 pl-4 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => handleOpenAddOfficer()}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-700/20 transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة حساب مسؤول / ضابط جديد</span>
              </button>
            </div>
          </div>

          {/* Officers Table */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-black">
                  <tr>
                    <th className="py-3 px-4">الرتبة والاسم</th>
                    <th className="py-3 px-4">الرقم العسكري</th>
                    <th className="py-3 px-4">الصلاحية والمنصب</th>
                    <th className="py-3 px-4">النطاق والتبعية</th>
                    <th className="py-3 px-4">اسم الدخول والبريد</th>
                    <th className="py-3 px-4">كلمة المرور</th>
                    <th className="py-3 px-4 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredOfficers.map((u) => {
                    const isRevealed = revealedPasswords[u.id];
                    const isCurrentActive = currentUser.id === u.id || currentRole === u.role;

                    return (
                      <tr key={u.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                        <td className="py-3.5 px-4">
                          <div className="font-black text-slate-900 dark:text-white flex items-center gap-2">
                            <span>{u.rank} / {u.name}</span>
                            {isCurrentActive && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-300">
                                الحساب النشط
                              </span>
                            )}
                          </div>
                          {u.phone && (
                            <div className="text-[11px] text-slate-400 mt-0.5 font-mono">{u.phone}</div>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-mono font-bold text-slate-600 dark:text-slate-300">
                          {u.military_number}
                        </td>

                        <td className="py-3.5 px-4">
                          <span className={`inline-block px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                            u.role === 'deputy_commander' 
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-950/60 dark:text-purple-300 border-purple-200'
                              : u.role === 'force_adjutant'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200'
                              : u.role === 'branch_head'
                              ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200'
                              : 'bg-blue-100 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300 border-blue-200'
                          }`}>
                            {u.role_title_ar}
                          </span>
                        </td>

                        <td className="py-3.5 px-4 text-slate-600 dark:text-slate-300">
                          {u.branch_name ? (
                            <div>
                              <div className="font-bold">{u.branch_name}</div>
                              {u.section_name && <div className="text-[11px] text-slate-400">{u.section_name}</div>}
                            </div>
                          ) : (
                            <span className="text-slate-400 font-medium">كامل قيادة الوحدة</span>
                          )}
                        </td>

                        <td className="py-3.5 px-4 font-mono">
                          <div className="font-bold text-slate-800 dark:text-slate-200">{u.username || '—'}</div>
                          <div className="text-[11px] text-slate-400">{u.email || '—'}</div>
                        </td>

                        <td className="py-3.5 px-4 font-mono">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs">
                              {isRevealed ? (u.password || '—') : '••••••••'}
                            </span>
                            <button
                              onClick={() => togglePasswordVisibility(u.id)}
                              className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 p-1"
                              title={isRevealed ? 'إخفاء' : 'عرض'}
                            >
                              {isRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                        </td>

                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => onRoleChange(u.role)}
                              title="تسجيل الدخول / تجربة هذا الحساب فوراً"
                              className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 hover:bg-emerald-100 text-emerald-700 dark:text-emerald-300 text-[11px] font-bold border border-emerald-300 dark:border-emerald-800 flex items-center gap-1"
                            >
                              <ArrowLeftRight className="w-3 h-3" />
                              <span>تجربة الدور</span>
                            </button>
                            <button
                              onClick={() => handleOpenEditOfficer(u)}
                              title="تعديل الحساب ونقل المسؤولية"
                              className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            {u.id !== 'user-force-adjutant' && (
                              <button
                                onClick={() => {
                                  if (window.confirm(`هل أنت متأكد من حذف حساب (${u.name})؟`)) {
                                    onDeleteSystemUser(u.id);
                                  }
                                }}
                                title="حذف الحساب"
                                className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: إدارة الأفراد والأرصدة (Personnel & Balances)                        */}
      {/* ========================================================================= */}
      {activeTab === 'personnel' && (
        <div className="space-y-5">
          {/* Action & Filter Toolbar */}
          <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-slate-400 absolute right-3 top-3" />
              <input
                type="text"
                value={personnelSearch}
                onChange={(e) => setPersonnelSearch(e.target.value)}
                placeholder="البحث بالاسم، الرقم العسكري، أو الرتبة..."
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pr-9 pl-4 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedBranchFilter}
                onChange={(e) => {
                  setSelectedBranchFilter(e.target.value);
                  setSelectedSectionFilter('all');
                }}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="all">كافة الفروع</option>
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>

              <select
                value={selectedSectionFilter}
                onChange={(e) => setSelectedSectionFilter(e.target.value)}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 dark:text-slate-200"
              >
                <option value="all">كافة الأقسام</option>
                {filterSectionsForTable.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>

              <button
                onClick={() => handleOpenAddPersonnel()}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-700/20 transition-all flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>إضافة فرد جديد للقوة</span>
              </button>
            </div>
          </div>

          {/* Personnel Roster Table with In-line Edit & Transfer */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 font-black">
                  <tr>
                    <th className="py-3 px-4">#</th>
                    <th className="py-3 px-4">الرتبة والاسم الرباعي</th>
                    <th className="py-3 px-4">الرقم العسكري</th>
                    <th className="py-3 px-4">الفرع والقسم</th>
                    <th className="py-3 px-4">رصيد السنوية</th>
                    <th className="py-3 px-4">رصيد المنح</th>
                    <th className="py-3 px-4">رصيد المرضية</th>
                    <th className="py-3 px-4">تاريخ آخر إجازة</th>
                    <th className="py-3 px-4">حالة التمام</th>
                    <th className="py-3 px-4 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredPersonnel.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="py-12 text-center text-slate-400">
                        لا يوجد أفراد مطابقين للبحث أو التصفية الحالية.
                      </td>
                    </tr>
                  ) : (
                    filteredPersonnel.map((p, idx) => {
                      const dutyInfo = getDutyStatusDetails(p.current_duty_status);

                      return (
                        <tr key={p.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-4 font-mono text-slate-400 font-bold">
                            {idx + 1}
                          </td>

                          <td className="py-3 px-4 font-black text-slate-900 dark:text-white">
                            {p.rank} / {p.name}
                          </td>

                          <td className="py-3 px-4 font-mono font-bold text-slate-600 dark:text-slate-300">
                            {p.military_number}
                          </td>

                          <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                            <div className="font-bold">{p.branch_name}</div>
                            <div className="text-[11px] text-slate-400">{p.section_name}</div>
                          </td>

                          <td className="py-3 px-4 font-bold text-emerald-700 dark:text-emerald-400">
                            <span className="text-sm font-black">{p.annual_leave_balance}</span> يوم
                          </td>

                          <td className="py-3 px-4 font-bold text-indigo-700 dark:text-indigo-400">
                            <span className="text-sm font-black">{p.grant_leave_balance}</span> يوم
                          </td>

                          <td className="py-3 px-4 font-bold text-rose-700 dark:text-rose-400">
                            <span className="text-sm font-black">{p.sick_leave_balance}</span> يوم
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

                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg text-[11px] font-bold border ${dutyInfo.badgeClass}`}>
                              <span className={`w-1.5 h-1.5 rounded-full ${dutyInfo.dotColor}`} />
                              {dutyInfo.label}
                            </span>
                          </td>

                          <td className="py-3 px-4 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => handleOpenEditPersonnel(p)}
                                title="تعديل البيانات ونقل القسم أو تعديل الأرصدة"
                                className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-bold flex items-center gap-1 transition-colors"
                              >
                                <Edit3 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>تعديل</span>
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm(`هل أنت متأكد من حذف الفرد (${p.rank} / ${p.name}) من سجل القوة؟`)) {
                                    onDeletePersonnel(p.id);
                                  }
                                }}
                                title="حذف الفرد"
                                className="p-1 rounded-lg text-slate-400 hover:text-rose-600"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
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
      )}

      {/* ========================================================================= */}
      {/* TAB 4: الربط والحفظ الفوري (Supabase & System Status)                       */}
      {/* ========================================================================= */}
      {activeTab === 'sync_supabase' && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 space-y-6 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
            <div>
              <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white flex items-center gap-2">
                <Database className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                <span>حالة الربط السحابي والحفظ الفوري</span>
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                تأكيد المزامنة مع قاعدة بيانات Supabase والتحديث الفوري لجميع شاشات النظام
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleExportBackup}
                className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>تصدير نسخة احتياطية (JSON)</span>
              </button>
              <button
                onClick={handleTriggerSync}
                disabled={isSyncing}
                className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black shadow-md shadow-emerald-700/20 transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                <span>{isSyncing ? 'جارِ المزامنة...' : 'مزامنة كامل البيانات الآن مع Supabase'}</span>
              </button>
            </div>
          </div>

          {/* Sync Status Banner */}
          {syncStatusMsg && (
            <div className={`p-4 rounded-2xl border text-xs font-bold flex items-center gap-2.5 ${
              syncStatusMsg.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-800 dark:text-emerald-200'
                : 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-800 dark:text-rose-200'
            }`}>
              {syncStatusMsg.type === 'success' ? <Check className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
              <span>{syncStatusMsg.text}</span>
            </div>
          )}

          {/* Verification Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-400 font-bold">جدول الفروع (branches)</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {branches.length} <span className="text-xs font-normal text-slate-400">فرع</span>
              </div>
              <div className="mt-2 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>محدّث ومحفوظ</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-400 font-bold">جدول الأقسام (sections)</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {sections.length} <span className="text-xs font-normal text-slate-400">قسم</span>
              </div>
              <div className="mt-2 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>محدّث ومحفوظ</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-400 font-bold">جدول المسؤولين (profiles)</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {systemUsers.length} <span className="text-xs font-normal text-slate-400">مسؤول</span>
              </div>
              <div className="mt-2 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>محدّث ومحفوظ</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <span className="text-xs text-slate-400 font-bold">جدول الأفراد (personnel)</span>
              <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
                {personnelList.length} <span className="text-xs font-normal text-slate-400">فرد</span>
              </div>
              <div className="mt-2 text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                <span>محدّث ومحفوظ</span>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-black text-slate-900 dark:text-white">
                حالة الاتصال المباشر مع Supabase:
              </div>
              <div className="text-slate-500 dark:text-slate-400 mt-0.5">
                {isSupabaseConnected ? 'تم التحقق من بيانات الاتصال والجداول بنجاح.' : 'النظام يعمل حالياً في وضع الذاكرة المحلية (Offline / Local Storage).'}
              </div>
            </div>

            <button
              onClick={onOpenSupabaseModal}
              className="px-4 py-2 rounded-xl border border-slate-300 dark:border-slate-600 text-xs font-bold text-slate-800 dark:text-slate-200 hover:bg-slate-100 transition-colors"
            >
              عرض إعدادات وكود SQL
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Branch Add/Edit                                                    */}
      {/* ========================================================================= */}
      {branchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="relative w-full max-w-lg my-8 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {editingBranch ? 'تعديل بيانات الفرع' : 'إضافة فرع عسكري جديد'}
              </h3>
              <button onClick={() => setBranchModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveBranch} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">الرمز الإداري: *</label>
                  <input
                    type="text"
                    value={branchForm.code}
                    onChange={(e) => setBranchForm({ ...branchForm, code: e.target.value })}
                    placeholder="مثال: OPS, LOG"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-bold mb-1">اسم الفرع: *</label>
                  <input
                    type="text"
                    value={branchForm.name}
                    onChange={(e) => setBranchForm({ ...branchForm, name: e.target.value })}
                    placeholder="مثال: فرع الاستطلاع والأمن"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">تعيين رئيس الفرع المسؤول عنه:</label>
                <select
                  value={branchForm.head_officer_id}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    const found = systemUsers.find(u => u.id === selectedId);
                    setBranchForm({
                      ...branchForm,
                      head_officer_id: selectedId,
                      head_officer_name: found?.name || '',
                      head_officer_rank: found?.rank || 'رائد'
                    });
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                >
                  <option value="">— اختيار من قائمة الضباط —</option>
                  {systemUsers.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.rank} / {u.name} ({u.role_title_ar})
                    </option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-400 mt-1">
                  أو يمكنك كتابة اسم ورتبة المسؤول يدوياً إذا لم يكن مضافاً كحساب نظام:
                </p>
                <input
                  type="text"
                  value={branchForm.head_officer_name}
                  onChange={(e) => setBranchForm({ ...branchForm, head_officer_name: e.target.value })}
                  placeholder="الرتبة والاسم الرباعي لرئيس الفرع..."
                  className="w-full mt-1 p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>

              <div>
                <label className="block font-bold mb-1">وصف واختصاصات الفرع:</label>
                <textarea
                  value={branchForm.description}
                  onChange={(e) => setBranchForm({ ...branchForm, description: e.target.value })}
                  placeholder="وصف المهام الميدانية والإدارية للفرع..."
                  rows={2}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800"
                />
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setBranchModalOpen(false)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-black text-xs"
                >
                  {editingBranch ? 'حفظ التعديلات' : 'إضافة وتثبيت الفرع'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Section Add/Edit                                                   */}
      {/* ========================================================================= */}
      {sectionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="relative w-full max-w-lg my-8 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {editingSection ? 'تعديل بيانات القسم' : 'إضافة قسم جديد'}
              </h3>
              <button onClick={() => setSectionModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveSection} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold mb-1">الفرع التابع له القسم: *</label>
                <select
                  value={sectionForm.branch_id}
                  onChange={(e) => setSectionForm({ ...sectionForm, branch_id: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                  required
                >
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>{b.name} ({b.code})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">رمز القسم: *</label>
                  <input
                    type="text"
                    value={sectionForm.code}
                    onChange={(e) => setSectionForm({ ...sectionForm, code: e.target.value })}
                    placeholder="مثال: SEC-1"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold"
                    required
                  />
                </div>
                <div className="col-span-2">
                  <label className="block font-bold mb-1">اسم القسم: *</label>
                  <input
                    type="text"
                    value={sectionForm.name}
                    onChange={(e) => setSectionForm({ ...sectionForm, name: e.target.value })}
                    placeholder="مثال: قسم الأمن السيبراني"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">تعيين رئيس القسم المسؤول عنه:</label>
                <select
                  value={sectionForm.head_officer_id}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    const found = systemUsers.find(u => u.id === selectedId);
                    setSectionForm({
                      ...sectionForm,
                      head_officer_id: selectedId,
                      head_officer_name: found?.name || '',
                      head_officer_rank: found?.rank || 'نقيب'
                    });
                  }}
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                >
                  <option value="">— اختيار من قائمة الضباط —</option>
                  {systemUsers.map(u => (
                    <option key={u.id} value={u.id}>
                      {u.rank} / {u.name} ({u.role_title_ar})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={sectionForm.head_officer_name}
                  onChange={(e) => setSectionForm({ ...sectionForm, head_officer_name: e.target.value })}
                  placeholder="أو اكتب الرتبة والاسم يدوياً..."
                  className="w-full mt-1.5 p-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSectionModalOpen(false)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-black text-xs"
                >
                  {editingSection ? 'حفظ التعديلات' : 'إضافة القسم'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Officer Add/Edit (حسابات النظام)                                     */}
      {/* ========================================================================= */}
      {officerModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="relative w-full max-w-lg my-8 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {editingOfficer ? 'تعديل بيانات المسؤول وحسابه' : 'إضافة وتعيين صاحب صلاحية جديد'}
              </h3>
              <button onClick={() => setOfficerModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSaveOfficer} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">نوع الصلاحية / الدور: *</label>
                  <select
                    value={officerForm.role}
                    onChange={(e) => setOfficerForm({ ...officerForm, role: e.target.value as Role })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                  >
                    <option value="section_head">رئيس قسم (يرفع ويتابع طلبات قسمه)</option>
                    <option value="branch_head">رئيس فرع (يعتمد طلبات الأقسام)</option>
                    <option value="deputy_commander">مساعد قائد الوحدة (اعتماد قيادي)</option>
                    <option value="force_adjutant">وكيل القوة (تدقيق وتثبيت وإدارة كاملة)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">الرتبة العسكرية: *</label>
                  <input
                    type="text"
                    value={officerForm.rank}
                    onChange={(e) => setOfficerForm({ ...officerForm, rank: e.target.value })}
                    placeholder="مثال: نقيب، رائد، عقيد ركن..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block font-bold mb-1">الاسم الرباعي: *</label>
                  <input
                    type="text"
                    value={officerForm.name}
                    onChange={(e) => setOfficerForm({ ...officerForm, name: e.target.value })}
                    placeholder="اسم الضابط / المسؤول الكامل..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">الرقم العسكري: *</label>
                  <input
                    type="text"
                    value={officerForm.military_number}
                    onChange={(e) => setOfficerForm({ ...officerForm, military_number: e.target.value })}
                    placeholder="مثال: 51092"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold"
                    required
                  />
                </div>
              </div>

              {/* Branch / Section assignment if applicable */}
              {(officerForm.role === 'branch_head' || officerForm.role === 'section_head') && (
                <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                  <div>
                    <label className="block font-bold mb-1">الفرع المسؤول عنه: *</label>
                    <select
                      value={officerForm.branch_id}
                      onChange={(e) => setOfficerForm({ ...officerForm, branch_id: e.target.value })}
                      className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900 font-bold"
                    >
                      {branches.map(b => (
                        <option key={b.id} value={b.id}>{b.name}</option>
                      ))}
                    </select>
                  </div>

                  {officerForm.role === 'section_head' && (
                    <div>
                      <label className="block font-bold mb-1">القسم المسؤول عنه: *</label>
                      <select
                        value={officerForm.section_id}
                        onChange={(e) => setOfficerForm({ ...officerForm, section_id: e.target.value })}
                        className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900 font-bold"
                      >
                        {officerDynamicSections.map(s => (
                          <option key={s.id} value={s.id}>{s.name}</option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              {/* Credentials */}
              <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 space-y-3">
                <span className="font-bold text-slate-700 dark:text-slate-300 block">
                  بيانات الدخول للنظام (Credentials):
                </span>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium mb-1">اسم المستخدم / المعرّف:</label>
                    <input
                      type="text"
                      value={officerForm.username}
                      onChange={(e) => setOfficerForm({ ...officerForm, username: e.target.value })}
                      placeholder="مثال: ahmed51092"
                      className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900 font-mono text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">البريد الإلكتروني:</label>
                    <input
                      type="email"
                      value={officerForm.email}
                      onChange={(e) => setOfficerForm({ ...officerForm, email: e.target.value })}
                      placeholder="name@tamam.mil"
                      className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900 font-mono text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-medium mb-1">كلمة المرور:</label>
                  <input
                    type="text"
                    value={officerForm.password}
                    onChange={(e) => setOfficerForm({ ...officerForm, password: e.target.value })}
                    placeholder="كلمة المرور..."
                    className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900 font-mono text-xs font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">رقم الهاتف للتواصل:</label>
                <input
                  type="text"
                  value={officerForm.phone}
                  onChange={(e) => setOfficerForm({ ...officerForm, phone: e.target.value })}
                  placeholder="05xxxxxxxx"
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                />
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setOfficerModalOpen(false)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-black text-xs"
                >
                  {editingOfficer ? 'حفظ بيانات الحساب' : 'إنشاء وتفعيل الحساب'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: Personnel Add/Edit (أفراد القوة والأرصدة)                           */}
      {/* ========================================================================= */}
      {personnelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto animate-in fade-in">
          <div className="relative w-full max-w-2xl my-8 bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-base font-black text-slate-900 dark:text-white">
                {editingPersonnel ? 'تعديل بيانات الفرد ونقل القسم والأرصدة' : 'تسجيل وإضافة فرد جديد للقوة'}
              </h3>
              <button onClick={() => setPersonnelModalOpen(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSavePersonnel} className="space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">الرتبة العسكرية: *</label>
                  <select
                    value={personnelForm.rank}
                    onChange={(e) => setPersonnelForm({ ...personnelForm, rank: e.target.value })}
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

                <div className="col-span-2">
                  <label className="block font-bold mb-1">الرقم العسكري / الوظيفي: *</label>
                  <input
                    type="text"
                    value={personnelForm.military_number}
                    onChange={(e) => setPersonnelForm({ ...personnelForm, military_number: e.target.value })}
                    placeholder="مثال: 62104"
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono font-bold"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold mb-1">الاسم الرباعي الكامل: *</label>
                <input
                  type="text"
                  value={personnelForm.name}
                  onChange={(e) => setPersonnelForm({ ...personnelForm, name: e.target.value })}
                  placeholder="الاسم الرباعي للفرد..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold text-sm"
                  required
                />
              </div>

              {/* Dynamic Branch and Section linkage */}
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
                <div>
                  <label className="block font-bold mb-1">الفرع التابع له: *</label>
                  <select
                    value={personnelForm.branch_id}
                    onChange={(e) => {
                      const newBId = e.target.value;
                      const newSecs = sections.filter(s => s.branch_id === newBId);
                      setPersonnelForm({
                        ...personnelForm,
                        branch_id: newBId,
                        section_id: newSecs[0]?.id || ''
                      });
                    }}
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-900 font-bold"
                  >
                    {branches.map(b => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold mb-1">القسم (يتحدث تلقائياً حسب الفرع): *</label>
                  <select
                    value={personnelForm.section_id}
                    onChange={(e) => setPersonnelForm({ ...personnelForm, section_id: e.target.value })}
                    className="w-full p-2.5 rounded-xl border bg-white dark:bg-slate-900 font-bold"
                  >
                    {formDynamicSections.map(s => (
                      <option key={s.id} value={s.id}>{s.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Initial Balances */}
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-2">
                <span className="font-black text-slate-900 dark:text-white block">
                  أرصدة الإجازات الابتدائية:
                </span>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-emerald-700 dark:text-emerald-400 mb-1">
                      السنوية (يوم):
                    </label>
                    <input
                      type="number"
                      value={personnelForm.annual_leave_balance}
                      onChange={(e) => setPersonnelForm({ ...personnelForm, annual_leave_balance: parseInt(e.target.value) || 0 })}
                      className="w-full p-2 rounded-xl border bg-white dark:bg-slate-900 font-black text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-indigo-700 dark:text-indigo-400 mb-1">
                      المنح (يوم):
                    </label>
                    <input
                      type="number"
                      value={personnelForm.grant_leave_balance}
                      onChange={(e) => setPersonnelForm({ ...personnelForm, grant_leave_balance: parseInt(e.target.value) || 0 })}
                      className="w-full p-2 rounded-xl border bg-white dark:bg-slate-900 font-black text-sm"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-rose-700 dark:text-rose-400 mb-1">
                      المرضية (يوم):
                    </label>
                    <input
                      type="number"
                      value={personnelForm.sick_leave_balance}
                      onChange={(e) => setPersonnelForm({ ...personnelForm, sick_leave_balance: parseInt(e.target.value) || 0 })}
                      className="w-full p-2 rounded-xl border bg-white dark:bg-slate-900 font-black text-sm"
                    />
                  </div>
                </div>
              </div>

              {/* Optional Last Leave Dates for initialization */}
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                <span className="font-bold text-slate-700 dark:text-slate-300 block">
                  تاريخ آخر إجازة (اختياري للإدخال التأسيسي):
                </span>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-medium mb-1">تاريخ البدء:</label>
                    <input
                      type="date"
                      value={personnelForm.last_leave_start}
                      onChange={(e) => setPersonnelForm({ ...personnelForm, last_leave_start: e.target.value })}
                      className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">تاريخ الانتهاء:</label>
                    <input
                      type="date"
                      value={personnelForm.last_leave_end}
                      onChange={(e) => setPersonnelForm({ ...personnelForm, last_leave_end: e.target.value })}
                      className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">النوع:</label>
                    <select
                      value={personnelForm.last_leave_type}
                      onChange={(e) => setPersonnelForm({ ...personnelForm, last_leave_type: e.target.value as LeaveType })}
                      className="w-full p-2 rounded-lg border bg-white dark:bg-slate-900 text-xs"
                    >
                      <option value="annual">سنوية</option>
                      <option value="grant">منح</option>
                      <option value="sick">مرضية</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">رقم الهاتف:</label>
                  <input
                    type="text"
                    value={personnelForm.phone}
                    onChange={(e) => setPersonnelForm({ ...personnelForm, phone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">الحالة الإدارية الحالية (التمام):</label>
                  <select
                    value={personnelForm.current_duty_status}
                    onChange={(e) => setPersonnelForm({ ...personnelForm, current_duty_status: e.target.value as DutyStatus })}
                    className="w-full p-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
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
                </div>
              </div>

              <div className="pt-3 border-t flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPersonnelModalOpen(false)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-black text-xs"
                >
                  {editingPersonnel ? 'حفظ ونقل البيانات' : 'تسجيل الفرد وحفظ الأرصدة'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
