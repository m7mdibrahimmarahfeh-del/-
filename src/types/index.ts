export type Role = 
  | 'section_head'     // رئيس القسم
  | 'branch_head'      // رئيس الفرع
  | 'deputy_commander' // مساعد قائد الوحدة
  | 'force_adjutant';  // وكيل القوة (المرجع الأخير)

export const JORDAN_GOVERNORATES = [
  'عمان',
  'إربد',
  'الزرقاء',
  'البلقاء',
  'المفرق',
  'الكرك',
  'الطفيلة',
  'معان',
  'العقبة',
  'جرش',
  'عجلون',
  'مادبا'
] as const;

export type JordanGovernorate = typeof JORDAN_GOVERNORATES[number];

export type DutyStatus = 
  | 'present'          // على رأس عمله / حاضر
  | 'annual_leave'     // إجازة سنوية
  | 'grant_leave'      // إجازة منح
  | 'sick_leave'       // إجازة مرضية
  | 'shift_rest'       // استراحة / بدل مناوبة
  | 'course'           // دورة تدريبية
  | 'official_mission' // مهمة رسمية
  | 'absent';          // غياب

export type LeaveType = 
  | 'annual' // سنوية
  | 'grant'  // منح
  | 'sick';  // مرضية

export type LeaveRequestStatus =
  | 'submitted'         // مرفوع من رئيس القسم -> بانتظار رئيس الفرع
  | 'branch_approved'   // معتمد من رئيس الفرع -> بانتظار مساعد قائد الوحدة
  | 'deputy_approved'   // معتمد من مساعد قائد الوحدة -> بانتظار تدقيق وتثبيت وكيل القوة
  | 'final_confirmed'   // مثبّت نهائياً ومخصوم من الرصيد بواسطة وكيل القوة
  | 'rejected'          // مرفوض
  | 'cancelled'         // ملغى
  | 'interrupted';      // مقطوع (تمت العودة مبكراً)

export interface UserProfile {
  id: string;
  name: string;
  military_number: string;
  rank: string;
  role: Role;
  role_title_ar: string;
  username?: string;
  email?: string;
  password?: string;
  branch_id?: string;
  branch_name?: string;
  section_id?: string;
  section_name?: string;
  avatar?: string;
  phone?: string;
  created_at?: string;
}

export interface Branch {
  id: string;
  code: string;
  name: string;
  description?: string;
  head_officer_id?: string;
  head_officer_name?: string;
  head_officer_rank?: string;
}

export interface Section {
  id: string;
  branch_id: string;
  code: string;
  name: string;
  head_officer_id?: string;
  head_officer_name?: string;
  head_officer_rank?: string;
}

export interface Personnel {
  id: string;
  military_number: string; // الرقم العسكري
  rank: string;            // الرتبة
  name: string;            // الاسم الرباعي
  branch_id: string;
  branch_name: string;
  section_id: string;
  section_name: string;
  phone: string;
  annual_leave_balance: number; // رصيد سنوية
  grant_leave_balance: number;  // رصيد منح
  sick_leave_balance: number;   // رصيد مرضية
  last_leave_start?: string;    // تاريخ آخر إجازة (بدء)
  last_leave_end?: string;      // تاريخ آخر إجازة (انتهاء)
  last_leave_type?: LeaveType;  // نوع آخر إجازة
  current_duty_status: DutyStatus; // الحالة الحالية للتمام
  duty_notes?: string;
}

export interface TimelineEvent {
  id: string;
  action: string;
  actor_name: string;
  actor_rank: string;
  actor_role: Role;
  actor_role_ar: string;
  created_at: string;
  notes?: string;
  status: LeaveRequestStatus;
}

export interface LeaveRequest {
  id: string;
  request_number: string; // e.g. طلب-2026-001
  personnel_id: string;
  personnel_name: string;
  personnel_rank: string;
  military_number: string;
  branch_id: string;
  branch_name: string;
  section_id: string;
  section_name: string;
  leave_type: LeaveType;
  start_date: string;     // YYYY-MM-DD
  end_date: string;       // YYYY-MM-DD
  actual_days: number;    // عدد الأيام الفعلية بعد استثناء الجمعة والسبت
  calendar_days: number;  // عدد الأيام الكلية
  weekends_count: number; // عدد أيام الجمعة والسبت المستثناة
  reason: string;         // سبب الإجازة أو الملاحظات
  destination?: string;   // مكان قضاء الإجازة (المدينة / السفر)
  substitute_name?: string; // القائم بالعمل البديل
  status: LeaveRequestStatus;
  created_by_id: string;
  created_by_name: string;
  created_by_role: Role;
  created_at: string;
  updated_at: string;
  rejection_reason?: string;
  timeline: TimelineEvent[];
  // تفاصيل التثبيت أو القطع
  confirmed_at?: string;
  confirmed_by?: string;
  interrupted_at?: string;
  interrupted_days_used?: number;
  interrupted_notes?: string;
}

export interface DailyRollCallSummary {
  totalForce: number;
  present: number;
  onLeave: number;
  courses: number;
  officialMissions: number;
  shiftRest: number;
  absent: number;
  readinessRate: number; // نسبة الجاهزية %
}
