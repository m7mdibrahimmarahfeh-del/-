import React, { useState, useEffect, useMemo } from 'react';
import { Header } from './components/Header';
import { RoleBanner } from './components/RoleBanner';
import { LeaveRequestsTable } from './components/LeaveRequestsTable';
import { NewLeaveModal } from './components/NewLeaveModal';
import { LeaveRequestDetailsModal } from './components/LeaveRequestDetailsModal';
import { DailyRollCall } from './components/DailyRollCall';
import { PersonnelRoster } from './components/PersonnelRoster';
import { StructureAndPersonnelManagement } from './components/StructureAndPersonnelManagement';
import { SupabaseModal } from './components/SupabaseModal';
import { 
  DutyStatus, 
  LeaveRequest, 
  Personnel, 
  Role, 
  UserProfile,
  Branch,
  Section
} from './types';
import { 
  DEMO_USERS, 
  StorageService 
} from './services/storageService';
import { 
  getSupabaseClient, 
  testSupabaseConnection, 
  getStoredSupabaseConfig 
} from './services/supabaseClient';

export default function App() {
  // Theme State
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('tamam_theme') === 'dark' || 
      window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  // Role State
  const [currentRole, setCurrentRole] = useState<Role>(() => {
    return StorageService.getCurrentRole();
  });

  // Active Tab: 'requests' | 'rollcall' | 'personnel' | 'management'
  const [activeTab, setActiveTab] = useState<'requests' | 'rollcall' | 'personnel' | 'management'>('requests');

  // Core Data
  const [branches, setBranches] = useState<Branch[]>(() => StorageService.getBranches());
  const [sections, setSections] = useState<Section[]>(() => StorageService.getSections());
  const [personnelList, setPersonnelList] = useState<Personnel[]>(() => StorageService.getPersonnel());
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>(() => StorageService.getLeaveRequests());
  const [systemUsers, setSystemUsers] = useState<UserProfile[]>(() => StorageService.getSystemUsers());

  // Modal States
  const [isNewLeaveModalOpen, setIsNewLeaveModalOpen] = useState<boolean>(false);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [isSupabaseModalOpen, setIsSupabaseModalOpen] = useState<boolean>(false);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState<boolean>(false);

  // Sync dark mode with document.documentElement
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('tamam_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('tamam_theme', 'light');
    }
  }, [darkMode]);

  // Check Supabase connection on mount
  useEffect(() => {
    const config = getStoredSupabaseConfig();
    if (config.url && config.anonKey) {
      testSupabaseConnection(config.url, config.anonKey).then(res => {
        setIsSupabaseConnected(res.success);
      }).catch(() => {
        setIsSupabaseConnected(false);
      });
    } else {
      setIsSupabaseConnected(false);
    }
  }, []);

  const currentUser: UserProfile = useMemo(() => {
    const matched = systemUsers.find(u => u.role === currentRole);
    if (matched) return matched;
    return DEMO_USERS[currentRole];
  }, [currentRole, systemUsers]);

  // Save changes to localStorage
  const persistPersonnel = (updated: Personnel[]) => {
    setPersonnelList(updated);
    StorageService.savePersonnel(updated);
  };

  const persistBranches = (updated: Branch[]) => {
    setBranches(updated);
    StorageService.saveBranches(updated);
  };

  const persistSections = (updated: Section[]) => {
    setSections(updated);
    StorageService.saveSections(updated);
  };

  const persistSystemUsers = (updated: UserProfile[]) => {
    setSystemUsers(updated);
    StorageService.saveSystemUsers(updated);
  };

  const persistRequests = (updated: LeaveRequest[]) => {
    setLeaveRequests(updated);
    StorageService.saveLeaveRequests(updated);
  };

  const handleRoleChange = (role: Role) => {
    setCurrentRole(role);
    StorageService.setCurrentRole(role);
  };

  // Reset demo data
  const handleResetData = () => {
    if (window.confirm('هل أنت متأكد من إعادة ضبط البيانات إلى الحالة النموذجية الأولية؟')) {
      StorageService.resetToDefault();
      setBranches(StorageService.getBranches());
      setSections(StorageService.getSections());
      setPersonnelList(StorageService.getPersonnel());
      setLeaveRequests(StorageService.getLeaveRequests());
      setSystemUsers(StorageService.getSystemUsers());
      setSelectedRequest(null);
    }
  };

  // Create new Leave Request (رئيس القسم أو وكيل القوة)
  const handleCreateLeave = (
    data: Omit<LeaveRequest, 'id' | 'request_number' | 'status' | 'created_at' | 'updated_at' | 'timeline'>
  ) => {
    const newId = `req-${Date.now()}`;
    const reqNum = `طلب-2026-${String(leaveRequests.length + 1).padStart(3, '0')}`;
    const now = new Date().toISOString();

    const newRequest: LeaveRequest = {
      ...data,
      id: newId,
      request_number: reqNum,
      status: 'submitted', // تبدأ مرفوعة بانتظار رئيس الفرع
      created_at: now,
      updated_at: now,
      timeline: [
        {
          id: `tl-${Date.now()}`,
          action: 'رفع طلب الإجازة',
          actor_name: currentUser.name,
          actor_rank: currentUser.rank,
          actor_role: currentUser.role,
          actor_role_ar: currentUser.role_title_ar,
          created_at: now,
          notes: data.reason,
          status: 'submitted'
        }
      ]
    };

    const updated = [newRequest, ...leaveRequests];
    persistRequests(updated);
  };

  // Workflow Approval (رئيس الفرع أو مساعد القائد)
  const handleApprove = (requestId: string, notes: string) => {
    const now = new Date().toISOString();
    const updated = leaveRequests.map(req => {
      if (req.id !== requestId) return req;

      let nextStatus = req.status;
      let actionTitle = '';

      if (currentUser.role === 'branch_head' && req.status === 'submitted') {
        nextStatus = 'branch_approved';
        actionTitle = 'اعتماد رئيس الفرع والرفع للمساعد';
      } else if (currentUser.role === 'deputy_commander' && req.status === 'branch_approved') {
        nextStatus = 'deputy_approved';
        actionTitle = 'الاعتماد القيادي لمساعد قائد الوحدة';
      }

      const newTimelineEvent = {
        id: `tl-${Date.now()}`,
        action: actionTitle,
        actor_name: currentUser.name,
        actor_rank: currentUser.rank,
        actor_role: currentUser.role,
        actor_role_ar: currentUser.role_title_ar,
        created_at: now,
        notes: notes,
        status: nextStatus
      };

      return {
        ...req,
        status: nextStatus,
        updated_at: now,
        timeline: [...req.timeline, newTimelineEvent]
      };
    });

    persistRequests(updated);

    // تحديث الطلب المفتوح
    if (selectedRequest && selectedRequest.id === requestId) {
      setSelectedRequest(updated.find(r => r.id === requestId) || null);
    }
  };

  // Workflow Rejection (في أي مرحلة)
  const handleReject = (requestId: string, reason: string) => {
    const now = new Date().toISOString();
    const updated = leaveRequests.map(req => {
      if (req.id !== requestId) return req;

      const newTimelineEvent = {
        id: `tl-${Date.now()}`,
        action: `رفض الطلب بواسطة ${currentUser.role_title_ar}`,
        actor_name: currentUser.name,
        actor_rank: currentUser.rank,
        actor_role: currentUser.role,
        actor_role_ar: currentUser.role_title_ar,
        created_at: now,
        notes: reason,
        status: 'rejected' as const
      };

      return {
        ...req,
        status: 'rejected' as const,
        rejection_reason: reason,
        updated_at: now,
        timeline: [...req.timeline, newTimelineEvent]
      };
    });

    persistRequests(updated);

    if (selectedRequest && selectedRequest.id === requestId) {
      setSelectedRequest(updated.find(r => r.id === requestId) || null);
    }
  };

  // Final Confirmation by Force Adjutant (التدقيق والتثبيت النهائي - خصم الرصيد وتحديث التمام)
  const handleFinalConfirm = (requestId: string, notes: string) => {
    const now = new Date().toISOString();
    const targetRequest = leaveRequests.find(r => r.id === requestId);
    if (!targetRequest) return;

    // 1. تحديث رصيد الفرد وتاريخ آخر إجازة وحالة التمام
    const updatedPersonnel = personnelList.map(p => {
      if (p.id !== targetRequest.personnel_id) return p;

      let newAnnual = p.annual_leave_balance;
      let newGrant = p.grant_leave_balance;
      let newSick = p.sick_leave_balance;

      if (targetRequest.leave_type === 'annual') {
        newAnnual = Math.max(0, p.annual_leave_balance - targetRequest.actual_days);
      } else if (targetRequest.leave_type === 'grant') {
        newGrant = Math.max(0, p.grant_leave_balance - targetRequest.actual_days);
      } else if (targetRequest.leave_type === 'sick') {
        newSick = Math.max(0, p.sick_leave_balance - targetRequest.actual_days);
      }

      // تحديد نوع إجازة التمام
      let newDutyStatus: DutyStatus = p.current_duty_status;
      if (targetRequest.leave_type === 'annual') newDutyStatus = 'annual_leave';
      else if (targetRequest.leave_type === 'grant') newDutyStatus = 'grant_leave';
      else if (targetRequest.leave_type === 'sick') newDutyStatus = 'sick_leave';

      return {
        ...p,
        annual_leave_balance: newAnnual,
        grant_leave_balance: newGrant,
        sick_leave_balance: newSick,
        last_leave_start: targetRequest.start_date,
        last_leave_end: targetRequest.end_date,
        last_leave_type: targetRequest.leave_type,
        current_duty_status: newDutyStatus,
        duty_notes: `مجاز ${targetRequest.actual_days} أيام (${targetRequest.request_number})`
      };
    });

    persistPersonnel(updatedPersonnel);

    // 2. تحديث حالة الطلب إلى final_confirmed وإضافة حدث السجل الزمني
    const updatedRequests = leaveRequests.map(req => {
      if (req.id !== requestId) return req;

      const newTimelineEvent = {
        id: `tl-${Date.now()}`,
        action: 'التدقيق والتثبيت النهائي وحسم الرصيد',
        actor_name: currentUser.name,
        actor_rank: currentUser.rank,
        actor_role: currentUser.role,
        actor_role_ar: currentUser.role_title_ar,
        created_at: now,
        notes: notes,
        status: 'final_confirmed' as const
      };

      return {
        ...req,
        status: 'final_confirmed' as const,
        confirmed_at: now,
        confirmed_by: currentUser.name,
        updated_at: now,
        timeline: [...req.timeline, newTimelineEvent]
      };
    });

    persistRequests(updatedRequests);

    if (selectedRequest && selectedRequest.id === requestId) {
      setSelectedRequest(updatedRequests.find(r => r.id === requestId) || null);
    }
  };

  // Interrupt Leave (قطع الإجازة بواسطة وكيل القوة - إعادة الأيام غير المستهلكة)
  const handleInterruptLeave = (
    requestId: string, 
    returnDate: string, 
    daysUsed: number, 
    notes: string
  ) => {
    const now = new Date().toISOString();
    const targetRequest = leaveRequests.find(r => r.id === requestId);
    if (!targetRequest) return;

    const daysToRefund = Math.max(0, targetRequest.actual_days - daysUsed);

    // إعادة الأيام غير المستهلكة لرصيد الفرد وإعادته للعمل
    const updatedPersonnel = personnelList.map(p => {
      if (p.id !== targetRequest.personnel_id) return p;

      let newAnnual = p.annual_leave_balance;
      let newGrant = p.grant_leave_balance;
      let newSick = p.sick_leave_balance;

      if (targetRequest.leave_type === 'annual') newAnnual += daysToRefund;
      else if (targetRequest.leave_type === 'grant') newGrant += daysToRefund;
      else if (targetRequest.leave_type === 'sick') newSick += daysToRefund;

      return {
        ...p,
        annual_leave_balance: newAnnual,
        grant_leave_balance: newGrant,
        sick_leave_balance: newSick,
        last_leave_end: returnDate,
        current_duty_status: 'present' as DutyStatus,
        duty_notes: `تم قطع الإجازة والعودة للعمل بتاريخ ${returnDate}`
      };
    });

    persistPersonnel(updatedPersonnel);

    // تحديث الطلب
    const updatedRequests = leaveRequests.map(req => {
      if (req.id !== requestId) return req;

      const newTimelineEvent = {
        id: `tl-${Date.now()}`,
        action: `قطع الإجازة (استهلك ${daysUsed} أيام وأُعيد ${daysToRefund} للرصيد)`,
        actor_name: currentUser.name,
        actor_rank: currentUser.rank,
        actor_role: currentUser.role,
        actor_role_ar: currentUser.role_title_ar,
        created_at: now,
        notes: notes,
        status: 'interrupted' as const
      };

      return {
        ...req,
        status: 'interrupted' as const,
        interrupted_at: now,
        interrupted_days_used: daysUsed,
        interrupted_notes: notes,
        updated_at: now,
        timeline: [...req.timeline, newTimelineEvent]
      };
    });

    persistRequests(updatedRequests);

    if (selectedRequest && selectedRequest.id === requestId) {
      setSelectedRequest(updatedRequests.find(r => r.id === requestId) || null);
    }
  };

  // Cancel Leave (إلغاء الإجازة نهائياً وإعادة كامل الرصيد)
  const handleCancelLeave = (requestId: string, notes: string) => {
    const now = new Date().toISOString();
    const targetRequest = leaveRequests.find(r => r.id === requestId);
    if (!targetRequest) return;

    // إعادة كامل الرصيد للفرد إذا كانت مثبتة
    if (targetRequest.status === 'final_confirmed') {
      const updatedPersonnel = personnelList.map(p => {
        if (p.id !== targetRequest.personnel_id) return p;

        let newAnnual = p.annual_leave_balance;
        let newGrant = p.grant_leave_balance;
        let newSick = p.sick_leave_balance;

        if (targetRequest.leave_type === 'annual') newAnnual += targetRequest.actual_days;
        else if (targetRequest.leave_type === 'grant') newGrant += targetRequest.actual_days;
        else if (targetRequest.leave_type === 'sick') newSick += targetRequest.actual_days;

        return {
          ...p,
          annual_leave_balance: newAnnual,
          grant_leave_balance: newGrant,
          sick_leave_balance: newSick,
          current_duty_status: 'present' as DutyStatus,
          duty_notes: 'تم إلغاء الإجازة وإعادة الرصيد'
        };
      });

      persistPersonnel(updatedPersonnel);
    }

    const updatedRequests = leaveRequests.map(req => {
      if (req.id !== requestId) return req;

      const newTimelineEvent = {
        id: `tl-${Date.now()}`,
        action: 'إلغاء الإجازة رسمياً بواسطة وكيل القوة',
        actor_name: currentUser.name,
        actor_rank: currentUser.rank,
        actor_role: currentUser.role,
        actor_role_ar: currentUser.role_title_ar,
        created_at: now,
        notes: notes,
        status: 'cancelled' as const
      };

      return {
        ...req,
        status: 'cancelled' as const,
        updated_at: now,
        timeline: [...req.timeline, newTimelineEvent]
      };
    });

    persistRequests(updatedRequests);

    if (selectedRequest && selectedRequest.id === requestId) {
      setSelectedRequest(updatedRequests.find(r => r.id === requestId) || null);
    }
  };

  // Update Duty Status (من كشف التمام)
  const handleUpdateDutyStatus = (personnelId: string, status: DutyStatus, notes?: string) => {
    const updated = personnelList.map(p => {
      if (p.id !== personnelId) return p;
      return {
        ...p,
        current_duty_status: status,
        duty_notes: notes !== undefined ? notes : p.duty_notes
      };
    });
    persistPersonnel(updated);
  };

  // Add Personnel
  const handleAddPersonnel = (newP: Omit<Personnel, 'id'>) => {
    const id = `p-${Date.now()}`;
    const updated = [...personnelList, { ...newP, id }];
    persistPersonnel(updated);
  };

  const handleUpdatePersonnel = (personnelId: string, data: Partial<Personnel>) => {
    const updated = personnelList.map(p => p.id === personnelId ? { ...p, ...data } : p);
    persistPersonnel(updated);
  };

  const handleDeletePersonnel = (personnelId: string) => {
    const updated = personnelList.filter(p => p.id !== personnelId);
    persistPersonnel(updated);
  };

  // Branch CRUD Handlers
  const handleAddBranch = (branchData: Omit<Branch, 'id'>) => {
    const id = `branch-${Date.now()}`;
    const newBranch: Branch = { ...branchData, id };
    const updated = [...branches, newBranch];
    persistBranches(updated);
  };

  const handleUpdateBranch = (branchId: string, data: Partial<Branch>) => {
    const updated = branches.map(b => b.id === branchId ? { ...b, ...data } : b);
    persistBranches(updated);

    // If branch name changed, cascade to personnel
    if (data.name) {
      const updatedPersonnel = personnelList.map(p => 
        p.branch_id === branchId ? { ...p, branch_name: data.name! } : p
      );
      persistPersonnel(updatedPersonnel);
    }
  };

  const handleDeleteBranch = (branchId: string) => {
    const updated = branches.filter(b => b.id !== branchId);
    persistBranches(updated);
  };

  // Section CRUD Handlers
  const handleAddSection = (sectionData: Omit<Section, 'id'>) => {
    const id = `section-${Date.now()}`;
    const newSection: Section = { ...sectionData, id };
    const updated = [...sections, newSection];
    persistSections(updated);
  };

  const handleUpdateSection = (sectionId: string, data: Partial<Section>) => {
    const updated = sections.map(s => s.id === sectionId ? { ...s, ...data } : s);
    persistSections(updated);

    // If section name changed, cascade to personnel
    if (data.name) {
      const updatedPersonnel = personnelList.map(p => 
        p.section_id === sectionId ? { ...p, section_name: data.name! } : p
      );
      persistPersonnel(updatedPersonnel);
    }
  };

  const handleDeleteSection = (sectionId: string) => {
    const updated = sections.filter(s => s.id !== sectionId);
    persistSections(updated);
  };

  // System Users / Officer Accounts CRUD Handlers
  const handleAddSystemUser = (userData: Omit<UserProfile, 'id'>) => {
    const id = `user-${Date.now()}`;
    const newUser: UserProfile = { ...userData, id };
    const updated = [...systemUsers, newUser];
    persistSystemUsers(updated);

    // If assigned to a branch or section as head, reflect in branch/section
    if (newUser.role === 'branch_head' && newUser.branch_id) {
      handleUpdateBranch(newUser.branch_id, {
        head_officer_id: id,
        head_officer_name: newUser.name,
        head_officer_rank: newUser.rank
      });
    } else if (newUser.role === 'section_head' && newUser.section_id) {
      handleUpdateSection(newUser.section_id, {
        head_officer_id: id,
        head_officer_name: newUser.name,
        head_officer_rank: newUser.rank
      });
    }
  };

  const handleUpdateSystemUser = (userId: string, data: Partial<UserProfile>) => {
    const updated = systemUsers.map(u => u.id === userId ? { ...u, ...data } : u);
    persistSystemUsers(updated);

    const targetUser = updated.find(u => u.id === userId);
    if (targetUser) {
      if (targetUser.role === 'branch_head' && targetUser.branch_id) {
        handleUpdateBranch(targetUser.branch_id, {
          head_officer_id: userId,
          head_officer_name: targetUser.name,
          head_officer_rank: targetUser.rank
        });
      } else if (targetUser.role === 'section_head' && targetUser.section_id) {
        handleUpdateSection(targetUser.section_id, {
          head_officer_id: userId,
          head_officer_name: targetUser.name,
          head_officer_rank: targetUser.rank
        });
      }
    }
  };

  const handleDeleteSystemUser = (userId: string) => {
    const updated = systemUsers.filter(u => u.id !== userId);
    persistSystemUsers(updated);
  };

  // Full Supabase Synchronization
  const handleSyncAllWithSupabase = async (): Promise<{ success: boolean; message: string }> => {
    const client = getSupabaseClient();
    if (!client) {
      return {
        success: false,
        message: 'لم يتم ربط مشروع Supabase بعد. يرجى إدخال الرابط والمفتاح في إعدادات سوبابيس أولاً.'
      };
    }

    try {
      // 1. Sync branches
      const branchRows = branches.map(b => ({
        id: b.id,
        code: b.code,
        name: b.name,
        description: b.description || ''
      }));
      const { error: branchErr } = await client.from('branches').upsert(branchRows);
      if (branchErr) throw new Error(`خطأ في مزامنة الفروع: ${branchErr.message}`);

      // 2. Sync sections
      const sectionRows = sections.map(s => ({
        id: s.id,
        branch_id: s.branch_id,
        code: s.code,
        name: s.name
      }));
      const { error: secErr } = await client.from('sections').upsert(sectionRows);
      if (secErr) throw new Error(`خطأ في مزامنة الأقسام: ${secErr.message}`);

      // 3. Sync personnel
      const personnelRows = personnelList.map(p => ({
        id: p.id,
        military_number: p.military_number,
        rank: p.rank,
        name: p.name,
        branch_id: p.branch_id,
        branch_name: p.branch_name,
        section_id: p.section_id,
        section_name: p.section_name,
        phone: p.phone,
        annual_leave_balance: p.annual_leave_balance,
        grant_leave_balance: p.grant_leave_balance,
        sick_leave_balance: p.sick_leave_balance,
        last_leave_start: p.last_leave_start || null,
        last_leave_end: p.last_leave_end || null,
        last_leave_type: p.last_leave_type || null,
        current_duty_status: p.current_duty_status,
        duty_notes: p.duty_notes || null
      }));
      const { error: pErr } = await client.from('personnel').upsert(personnelRows);
      if (pErr) throw new Error(`خطأ في مزامنة الأفراد: ${pErr.message}`);

      return {
        success: true,
        message: `تمت مزامنة (${branches.length} فروع، ${sections.length} أقسام، ${personnelList.length} أفراد) بنجاح مع جداول Supabase!`
      };
    } catch (err: any) {
      return {
        success: false,
        message: err?.message || 'فشلت عملية المزامنة مع قاعدة البيانات'
      };
    }
  };

  // Update Balances directly
  const handleUpdateBalances = (personnelId: string, annual: number, grant: number, sick: number) => {
    const updated = personnelList.map(p => {
      if (p.id !== personnelId) return p;
      return {
        ...p,
        annual_leave_balance: annual,
        grant_leave_balance: grant,
        sick_leave_balance: sick
      };
    });
    persistPersonnel(updated);
  };

  // Calculate pending count for current role
  const pendingCountForRole = useMemo(() => {
    return leaveRequests.filter(req => {
      if (currentRole === 'branch_head') {
        return req.status === 'submitted' && (currentUser.branch_id ? req.branch_id === currentUser.branch_id : true);
      }
      if (currentRole === 'deputy_commander') {
        return req.status === 'branch_approved';
      }
      if (currentRole === 'force_adjutant') {
        return req.status === 'deputy_approved';
      }
      if (currentRole === 'section_head') {
        return req.status === 'submitted' && (currentUser.section_id ? req.section_id === currentUser.section_id : true);
      }
      return false;
    }).length;
  }, [leaveRequests, currentRole, currentUser]);

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-800 dark:text-slate-100 transition-colors">
      
      {/* Top Header */}
      <Header
        currentRole={currentRole}
        onRoleChange={handleRoleChange}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
        onResetData={handleResetData}
        isSupabaseConnected={isSupabaseConnected}
        pendingCount={pendingCountForRole}
        activeTab={activeTab}
        onTabChange={setActiveTab}
      />

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Role Authority Banner */}
        <RoleBanner
          currentRole={currentRole}
          onRoleChange={handleRoleChange}
          pendingForThisRole={pendingCountForRole}
          onNavigateManagement={() => setActiveTab('management')}
        />

        {/* Content based on Active Tab */}
        {activeTab === 'requests' && (
          <LeaveRequestsTable
            requests={leaveRequests}
            branches={branches}
            currentUser={currentUser}
            onOpenNewLeaveModal={() => setIsNewLeaveModalOpen(true)}
            onSelectRequest={(req) => setSelectedRequest(req)}
          />
        )}

        {activeTab === 'rollcall' && (
          <DailyRollCall
            personnelList={personnelList}
            branches={branches}
            sections={sections}
            currentUser={currentUser}
            onUpdateDutyStatus={handleUpdateDutyStatus}
          />
        )}

        {activeTab === 'personnel' && (
          <PersonnelRoster
            personnelList={personnelList}
            branches={branches}
            sections={sections}
            requests={leaveRequests}
            currentUser={currentUser}
            onAddPersonnel={handleAddPersonnel}
            onUpdateBalances={handleUpdateBalances}
          />
        )}

        {activeTab === 'management' && (
          <StructureAndPersonnelManagement
            branches={branches}
            sections={sections}
            personnelList={personnelList}
            systemUsers={systemUsers}
            currentRole={currentRole}
            currentUser={currentUser}
            isSupabaseConnected={isSupabaseConnected}
            onOpenSupabaseModal={() => setIsSupabaseModalOpen(true)}
            onRoleChange={handleRoleChange}
            onAddBranch={handleAddBranch}
            onUpdateBranch={handleUpdateBranch}
            onDeleteBranch={handleDeleteBranch}
            onAddSection={handleAddSection}
            onUpdateSection={handleUpdateSection}
            onDeleteSection={handleDeleteSection}
            onAddSystemUser={handleAddSystemUser}
            onUpdateSystemUser={handleUpdateSystemUser}
            onDeleteSystemUser={handleDeleteSystemUser}
            onAddPersonnel={handleAddPersonnel}
            onUpdatePersonnel={handleUpdatePersonnel}
            onDeletePersonnel={handleDeletePersonnel}
            onSyncAllWithSupabase={handleSyncAllWithSupabase}
          />
        )}

      </main>

      {/* New Leave Request Modal */}
      <NewLeaveModal
        isOpen={isNewLeaveModalOpen}
        onClose={() => setIsNewLeaveModalOpen(false)}
        personnelList={personnelList}
        leaveRequests={leaveRequests}
        currentUser={currentUser}
        onSubmit={handleCreateLeave}
      />

      {/* Leave Details & Workflow Action Modal */}
      {selectedRequest && (
        <LeaveRequestDetailsModal
          isOpen={!!selectedRequest}
          onClose={() => setSelectedRequest(null)}
          request={selectedRequest}
          personnel={personnelList.find(p => p.id === selectedRequest.personnel_id)}
          allRequests={leaveRequests}
          currentUser={currentUser}
          onApprove={handleApprove}
          onReject={handleReject}
          onFinalConfirm={handleFinalConfirm}
          onInterruptLeave={handleInterruptLeave}
          onCancelLeave={handleCancelLeave}
        />
      )}

      {/* Supabase Config & SQL Modal */}
      <SupabaseModal
        isOpen={isSupabaseModalOpen}
        onClose={() => setIsSupabaseModalOpen(false)}
        onConfigSaved={() => {
          const config = getStoredSupabaseConfig();
          if (config.url && config.anonKey) {
            testSupabaseConnection(config.url, config.anonKey).then(res => {
              setIsSupabaseConnected(res.success);
            });
          }
        }}
      />

    </div>
  );
}
