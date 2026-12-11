import { Branch, LeaveRequest, Personnel, Role, Section, UserProfile } from '../types';

export const DEMO_USERS: Record<Role, UserProfile> = {
  section_head: {
    id: 'user-section-head',
    name: 'النقيب / أحمد الخصاونة',
    military_number: '51092',
    rank: 'نقيب',
    role: 'section_head',
    role_title_ar: 'رئيس قسم الاتصالات اللاسلكية',
    username: 'ahmed51092',
    email: 'ahmed.khasawneh@tamam.mil.jo',
    password: 'Sec@2026_password',
    branch_id: 'branch-4',
    branch_name: 'فرع الاتصالات ونظم المعلومات',
    section_id: 'section-7',
    section_name: 'قسم الاتصالات اللاسلكية',
    phone: '0795112233'
  },
  branch_head: {
    id: 'user-branch-head',
    name: 'الرائد / خالد العبادي',
    military_number: '40281',
    rank: 'رائد',
    role: 'branch_head',
    role_title_ar: 'رئيس فرع الاتصالات ونظم المعلومات',
    username: 'khaled40281',
    email: 'khaled.abbadi@tamam.mil.jo',
    password: 'Branch@2026_pass',
    branch_id: 'branch-4',
    branch_name: 'فرع الاتصالات ونظم المعلومات',
    phone: '0774028100'
  },
  deputy_commander: {
    id: 'user-deputy-commander',
    name: 'العقيد ركن / فهد الطراونة',
    military_number: '29103',
    rank: 'عقيد ركن',
    role: 'deputy_commander',
    role_title_ar: 'مساعد قائد الوحدة',
    username: 'fahad29103',
    email: 'fahad.tarawneh@tamam.mil.jo',
    password: 'Deputy@2026_pass',
    phone: '0782910300'
  },
  force_adjutant: {
    id: 'user-force-adjutant',
    name: 'الوكيل أول / سلطان المجالي',
    military_number: '18940',
    rank: 'وكيل أول (وكيل القوة)',
    role: 'force_adjutant',
    role_title_ar: 'وكيل القوة (المرجع الإداري الأخير)',
    username: 'sultan18940',
    email: 'sultan.majali@tamam.mil.jo',
    password: 'Force@2026_admin',
    phone: '0791894000'
  }
};

export const INITIAL_SYSTEM_USERS: UserProfile[] = [
  {
    id: 'user-deputy-commander',
    name: 'العقيد ركن / فهد الطراونة',
    military_number: '29103',
    rank: 'عقيد ركن',
    role: 'deputy_commander',
    role_title_ar: 'مساعد قائد الوحدة',
    username: 'fahad29103',
    email: 'fahad.tarawneh@tamam.mil.jo',
    password: 'Deputy@2026_pass',
    phone: '0782910300',
    created_at: '2026-01-01'
  },
  {
    id: 'user-force-adjutant',
    name: 'الوكيل أول / سلطان المجالي',
    military_number: '18940',
    rank: 'وكيل أول (وكيل القوة)',
    role: 'force_adjutant',
    role_title_ar: 'وكيل القوة (المرجع الإداري الأخير)',
    username: 'sultan18940',
    email: 'sultan.majali@tamam.mil.jo',
    password: 'Force@2026_admin',
    phone: '0791894000',
    created_at: '2026-01-01'
  },
  {
    id: 'user-branch-head',
    name: 'الرائد / خالد العبادي',
    military_number: '40281',
    rank: 'رائد',
    role: 'branch_head',
    role_title_ar: 'رئيس فرع الاتصالات ونظم المعلومات',
    username: 'khaled40281',
    email: 'khaled.abbadi@tamam.mil.jo',
    password: 'Branch@2026_pass',
    branch_id: 'branch-4',
    branch_name: 'فرع الاتصالات ونظم المعلومات',
    phone: '0774028100',
    created_at: '2026-01-01'
  },
  {
    id: 'user-branch-ops',
    name: 'المقدم ركن / منصور الزعبي',
    military_number: '38102',
    rank: 'مقدم ركن',
    role: 'branch_head',
    role_title_ar: 'رئيس فرع العمليات والتدريب',
    username: 'mansour38102',
    email: 'mansour.zoubi@tamam.mil.jo',
    password: 'Ops@2026_pass',
    branch_id: 'branch-1',
    branch_name: 'فرع العمليات والتدريب',
    phone: '0793810200',
    created_at: '2026-01-01'
  },
  {
    id: 'user-branch-log',
    name: 'المقدم / عبدالله العدوان',
    military_number: '39511',
    rank: 'مقدم',
    role: 'branch_head',
    role_title_ar: 'رئيس فرع الإمداد والتموين',
    username: 'abdullah39511',
    email: 'abdullah.adwan@tamam.mil.jo',
    password: 'Log@2026_pass',
    branch_id: 'branch-2',
    branch_name: 'فرع الإمداد والتموين',
    phone: '0783951100',
    created_at: '2026-01-01'
  },
  {
    id: 'user-branch-admin',
    name: 'الرائد / بندر الفايز',
    military_number: '41005',
    rank: 'رائد',
    role: 'branch_head',
    role_title_ar: 'رئيس فرع الإدارة والأفراد',
    username: 'bandar41005',
    email: 'bandar.fayez@tamam.mil.jo',
    password: 'Admin@2026_pass',
    branch_id: 'branch-3',
    branch_name: 'فرع الإدارة والأفراد',
    phone: '0774100500',
    created_at: '2026-01-01'
  },
  {
    id: 'user-section-head',
    name: 'النقيب / أحمد الخصاونة',
    military_number: '51092',
    rank: 'نقيب',
    role: 'section_head',
    role_title_ar: 'رئيس قسم الاتصالات اللاسلكية',
    username: 'ahmed51092',
    email: 'ahmed.khasawneh@tamam.mil.jo',
    password: 'Sec@2026_password',
    branch_id: 'branch-4',
    branch_name: 'فرع الاتصالات ونظم المعلومات',
    section_id: 'section-7',
    section_name: 'قسم الاتصالات اللاسلكية',
    phone: '0795112233',
    created_at: '2026-01-01'
  },
  {
    id: 'user-section-plans',
    name: 'النقيب / عبدالله الروسان',
    military_number: '52140',
    rank: 'نقيب',
    role: 'section_head',
    role_title_ar: 'رئيس قسم الخطط والعمليات',
    username: 'plans52140',
    email: 'plans.rousan@tamam.mil.jo',
    password: 'Plans@2026_pass',
    branch_id: 'branch-1',
    branch_name: 'فرع العمليات والتدريب',
    section_id: 'section-1',
    section_name: 'قسم الخطط والعمليات',
    phone: '0785214000',
    created_at: '2026-01-01'
  },
  {
    id: 'user-section-maint',
    name: 'النقيب / فهد الفاعوري',
    military_number: '53018',
    rank: 'نقيب',
    role: 'section_head',
    role_title_ar: 'رئيس قسم الصيانة والإدامة',
    username: 'maint53018',
    email: 'maint.faouri@tamam.mil.jo',
    password: 'Maint@2026_pass',
    branch_id: 'branch-2',
    branch_name: 'فرع الإمداد والتموين',
    section_id: 'section-4',
    section_name: 'قسم الصيانة والإدامة',
    phone: '0775301800',
    created_at: '2026-01-01'
  },
  {
    id: 'user-section-hr',
    name: 'النقيب / طارق الحديد',
    military_number: '54109',
    rank: 'نقيب',
    role: 'section_head',
    role_title_ar: 'رئيس قسم شؤون الأفراد',
    username: 'hr54109',
    email: 'hr.hadid@tamam.mil.jo',
    password: 'Hr@2026_pass',
    branch_id: 'branch-3',
    branch_name: 'فرع الإدارة والأفراد',
    section_id: 'section-5',
    section_name: 'قسم شؤون الأفراد',
    phone: '0795410900',
    created_at: '2026-01-01'
  }
];

export const INITIAL_BRANCHES: Branch[] = [
  { 
    id: 'branch-1', 
    code: 'OPS', 
    name: 'فرع العمليات والتدريب', 
    description: 'مسؤول عن الجاهزية القتالية والخطط الميدانية وميادين الرماية',
    head_officer_id: 'user-branch-ops',
    head_officer_name: 'المقدم ركن / منصور الزعبي',
    head_officer_rank: 'مقدم ركن'
  },
  { 
    id: 'branch-2', 
    code: 'LOG', 
    name: 'فرع الإمداد والتموين', 
    description: 'مسؤول عن الصيانة والإدامة الفنية وتزويد المحروقات والنقليات',
    head_officer_id: 'user-branch-log',
    head_officer_name: 'المقدم / عبدالله العدوان',
    head_officer_rank: 'مقدم'
  },
  { 
    id: 'branch-3', 
    code: 'ADMIN', 
    name: 'فرع الإدارة والأفراد', 
    description: 'مسؤول عن شؤون القوة والتمام اليومي وسجلات الخدمة والإجازات',
    head_officer_id: 'user-branch-admin',
    head_officer_name: 'الرائد / بندر الفايز',
    head_officer_rank: 'رائد'
  },
  { 
    id: 'branch-4', 
    code: 'COMM', 
    name: 'فرع الاتصالات ونظم المعلومات', 
    description: 'مسؤول عن الاتصالات اللاسلكية التكتيكية والشبكات والربط الميداني',
    head_officer_id: 'user-branch-head',
    head_officer_name: 'الرائد / خالد العبادي',
    head_officer_rank: 'رائد'
  }
];

export const INITIAL_SECTIONS: Section[] = [
  { 
    id: 'section-1', 
    branch_id: 'branch-1', 
    code: 'OPS-1', 
    name: 'قسم الخطط والعمليات',
    head_officer_id: 'user-section-plans',
    head_officer_name: 'النقيب / عبدالله الروسان',
    head_officer_rank: 'نقيب'
  },
  { 
    id: 'section-2', 
    branch_id: 'branch-1', 
    code: 'OPS-2', 
    name: 'قسم التدريب والرماية' 
  },
  { 
    id: 'section-3', 
    branch_id: 'branch-2', 
    code: 'LOG-1', 
    name: 'قسم النقليات والمحروقات' 
  },
  { 
    id: 'section-4', 
    branch_id: 'branch-2', 
    code: 'LOG-2', 
    name: 'قسم الصيانة والإدامة',
    head_officer_id: 'user-section-maint',
    head_officer_name: 'النقيب / فهد الفاعوري',
    head_officer_rank: 'نقيب'
  },
  { 
    id: 'section-5', 
    branch_id: 'branch-3', 
    code: 'ADMIN-1', 
    name: 'قسم شؤون الأفراد',
    head_officer_id: 'user-section-hr',
    head_officer_name: 'النقيب / طارق الحديد',
    head_officer_rank: 'نقيب'
  },
  { 
    id: 'section-6', 
    branch_id: 'branch-3', 
    code: 'ADMIN-2', 
    name: 'قسم السجلات والأرشيف' 
  },
  { 
    id: 'section-7', 
    branch_id: 'branch-4', 
    code: 'COMM-1', 
    name: 'قسم الاتصالات اللاسلكية',
    head_officer_id: 'user-section-head',
    head_officer_name: 'النقيب / أحمد الخصاونة',
    head_officer_rank: 'نقيب'
  },
  { 
    id: 'section-8', 
    branch_id: 'branch-4', 
    code: 'COMM-2', 
    name: 'قسم الشبكات والدعم الفني' 
  }
];

export const INITIAL_PERSONNEL: Personnel[] = [
  {
    id: 'p-1',
    military_number: '62104',
    rank: 'عريف',
    name: 'سعد بن عبدالعزيز الشوبكي',
    branch_id: 'branch-4',
    branch_name: 'فرع الاتصالات ونظم المعلومات',
    section_id: 'section-7',
    section_name: 'قسم الاتصالات اللاسلكية',
    phone: '0791112233',
    annual_leave_balance: 24,
    grant_leave_balance: 4,
    sick_leave_balance: 15,
    last_leave_start: '2026-11-10',
    last_leave_end: '2026-11-18',
    last_leave_type: 'annual',
    current_duty_status: 'present'
  },
  {
    id: 'p-2',
    military_number: '62109',
    rank: 'وكيل رقيب',
    name: 'ماجد بن ناصر الحباشنة',
    branch_id: 'branch-4',
    branch_name: 'فرع الاتصالات ونظم المعلومات',
    section_id: 'section-7',
    section_name: 'قسم الاتصالات اللاسلكية',
    phone: '0772223344',
    annual_leave_balance: 18,
    grant_leave_balance: 2,
    sick_leave_balance: 12,
    last_leave_start: '2026-10-05',
    last_leave_end: '2026-10-12',
    last_leave_type: 'annual',
    current_duty_status: 'present'
  },
  {
    id: 'p-3',
    military_number: '63550',
    rank: 'جندي أول',
    name: 'تركي بن محمد البطاينة',
    branch_id: 'branch-4',
    branch_name: 'فرع الاتصالات ونظم المعلومات',
    section_id: 'section-7',
    section_name: 'قسم الاتصالات اللاسلكية',
    phone: '0783334455',
    annual_leave_balance: 8,
    grant_leave_balance: 5,
    sick_leave_balance: 20,
    last_leave_start: '2026-12-01',
    last_leave_end: '2026-12-04',
    last_leave_type: 'annual',
    current_duty_status: 'present'
  },
  {
    id: 'p-4',
    military_number: '59812',
    rank: 'رقيب',
    name: 'منصور بن هادي بني هاني',
    branch_id: 'branch-4',
    branch_name: 'فرع الاتصالات ونظم المعلومات',
    section_id: 'section-8',
    section_name: 'قسم الشبكات والدعم الفني',
    phone: '0794445566',
    annual_leave_balance: 15,
    grant_leave_balance: 3,
    sick_leave_balance: 14,
    last_leave_start: '2026-09-14',
    last_leave_end: '2026-09-22',
    last_leave_type: 'annual',
    current_duty_status: 'course',
    duty_notes: 'دورة نظم وتراسل لاسلكي - معهد سلاح اللاسلكي الملكي'
  },
  {
    id: 'p-5',
    military_number: '48901',
    rank: 'ملازم أول',
    name: 'عبدالله بن فيصل الخريشا',
    branch_id: 'branch-1',
    branch_name: 'فرع العمليات والتدريب',
    section_id: 'section-1',
    section_name: 'قسم الخطط والعمليات',
    phone: '0775556677',
    annual_leave_balance: 30,
    grant_leave_balance: 5,
    sick_leave_balance: 15,
    last_leave_start: '2026-08-01',
    last_leave_end: '2026-08-15',
    last_leave_type: 'annual',
    current_duty_status: 'present'
  },
  {
    id: 'p-6',
    military_number: '55610',
    rank: 'عريف',
    name: 'راشد بن سالم الجازي',
    branch_id: 'branch-1',
    branch_name: 'فرع العمليات والتدريب',
    section_id: 'section-2',
    section_name: 'قسم التدريب والرماية',
    phone: '0786667788',
    annual_leave_balance: 12,
    grant_leave_balance: 1,
    sick_leave_balance: 10,
    last_leave_start: '2026-11-20',
    last_leave_end: '2026-11-25',
    last_leave_type: 'grant',
    current_duty_status: 'official_mission',
    duty_notes: 'مهمة تأمين ميدان الرماية والجاهزية'
  },
  {
    id: 'p-7',
    military_number: '52409',
    rank: 'رقيب أول',
    name: 'سليمان بن إبراهيم الحنيطي',
    branch_id: 'branch-2',
    branch_name: 'فرع الإمداد والتموين',
    section_id: 'section-4',
    section_name: 'قسم الصيانة والإدامة',
    phone: '0797778899',
    annual_leave_balance: 22,
    grant_leave_balance: 4,
    sick_leave_balance: 18,
    last_leave_start: '2026-10-18',
    last_leave_end: '2026-10-25',
    last_leave_type: 'annual',
    current_duty_status: 'present'
  },
  {
    id: 'p-8',
    military_number: '67001',
    rank: 'جندي',
    name: 'بدر بن صالح العزام',
    branch_id: 'branch-2',
    branch_name: 'فرع الإمداد والتموين',
    section_id: 'section-3',
    section_name: 'قسم النقليات والمحروقات',
    phone: '0778889900',
    annual_leave_balance: 28,
    grant_leave_balance: 5,
    sick_leave_balance: 15,
    last_leave_start: '2026-07-10',
    last_leave_end: '2026-07-20',
    last_leave_type: 'annual',
    current_duty_status: 'shift_rest',
    duty_notes: 'استراحة بدل خفارة ليلية وحراسة المستودعات'
  },
  {
    id: 'p-9',
    military_number: '53112',
    rank: 'وكيل رقيب',
    name: 'عمر بن خالد الغزاوي',
    branch_id: 'branch-3',
    branch_name: 'فرع الإدارة والأفراد',
    section_id: 'section-5',
    section_name: 'قسم شؤون الأفراد',
    phone: '0789990011',
    annual_leave_balance: 19,
    grant_leave_balance: 3,
    sick_leave_balance: 14,
    last_leave_start: '2026-11-01',
    last_leave_end: '2026-11-08',
    last_leave_type: 'annual',
    current_duty_status: 'annual_leave'
  },
  {
    id: 'p-10',
    military_number: '68920',
    rank: 'جندي أول',
    name: 'فيصل بن حمد العقرباوي',
    branch_id: 'branch-3',
    branch_name: 'فرع الإدارة والأفراد',
    section_id: 'section-6',
    section_name: 'قسم السجلات والأرشيف',
    phone: '0791234567',
    annual_leave_balance: 25,
    grant_leave_balance: 4,
    sick_leave_balance: 15,
    last_leave_start: '2026-09-01',
    last_leave_end: '2026-09-07',
    last_leave_type: 'annual',
    current_duty_status: 'absent',
    duty_notes: 'غياب بدون إجازة رسمية - قيد المتابعة الإدارية'
  }
];

export const INITIAL_LEAVE_REQUESTS: LeaveRequest[] = [
  {
    id: 'req-001',
    request_number: 'طلب-2026-001',
    personnel_id: 'p-1',
    personnel_name: 'سعد بن عبدالعزيز الشوبكي',
    personnel_rank: 'عريف',
    military_number: '62104',
    branch_id: 'branch-4',
    branch_name: 'فرع الاتصالات ونظم المعلومات',
    section_id: 'section-7',
    section_name: 'قسم الاتصالات اللاسلكية',
    leave_type: 'annual',
    start_date: '2026-12-14',
    end_date: '2026-12-17',
    actual_days: 4,
    calendar_days: 4,
    weekends_count: 0,
    reason: 'ظروف عائلية خاصة وقضاء الإجازة في محافظة إربد',
    destination: 'إربد',
    substitute_name: 'ماجد بن ناصر الحباشنة',
    status: 'submitted',
    created_by_id: 'user-section-head',
    created_by_name: 'النقيب / أحمد الخصاونة',
    created_by_role: 'section_head',
    created_at: '2026-12-11T08:30:00Z',
    updated_at: '2026-12-11T08:30:00Z',
    timeline: [
      {
        id: 'tl-1',
        action: 'رفع طلب الإجازة',
        actor_name: 'النقيب / أحمد الخصاونة',
        actor_rank: 'نقيب',
        actor_role: 'section_head',
        actor_role_ar: 'رئيس قسم الاتصالات اللاسلكية',
        created_at: '2026-12-11T08:30:00Z',
        notes: 'تم التأكد من توفر البديل وعدم تعارضها مع خطة المناوبات.',
        status: 'submitted'
      }
    ]
  },
  {
    id: 'req-002',
    request_number: 'طلب-2026-002',
    personnel_id: 'p-2',
    personnel_name: 'ماجد بن ناصر الحباشنة',
    personnel_rank: 'وكيل رقيب',
    military_number: '62109',
    branch_id: 'branch-4',
    branch_name: 'فرع الاتصالات ونظم المعلومات',
    section_id: 'section-7',
    section_name: 'قسم الاتصالات اللاسلكية',
    leave_type: 'grant',
    start_date: '2026-12-13',
    end_date: '2026-12-17',
    actual_days: 5,
    calendar_days: 5,
    weekends_count: 0,
    reason: 'إجازة منحة اضطرارية لظرف قاهر في محافظة العاصمة عمان',
    destination: 'عمان',
    substitute_name: 'سعد بن عبدالعزيز الشوبكي',
    status: 'branch_approved',
    created_by_id: 'user-section-head',
    created_by_name: 'النقيب / أحمد الخصاونة',
    created_by_role: 'section_head',
    created_at: '2026-12-10T09:15:00Z',
    updated_at: '2026-12-10T11:45:00Z',
    timeline: [
      {
        id: 'tl-2',
        action: 'رفع طلب الإجازة',
        actor_name: 'النقيب / أحمد الخصاونة',
        actor_rank: 'نقيب',
        actor_role: 'section_head',
        actor_role_ar: 'رئيس قسم الاتصالات اللاسلكية',
        created_at: '2026-12-10T09:15:00Z',
        notes: 'مرفق طلب المنحة الاضطرارية مع التحقق من الأسباب.',
        status: 'submitted'
      },
      {
        id: 'tl-3',
        action: 'اعتماد رئيس الفرع',
        actor_name: 'الرائد / خالد العبادي',
        actor_rank: 'رائد',
        actor_role: 'branch_head',
        actor_role_ar: 'رئيس فرع الاتصالات ونظم المعلومات',
        created_at: '2026-12-10T11:45:00Z',
        notes: 'تمت الموافقة والتأييد والرفع لسعادة مساعد قائد الوحدة.',
        status: 'branch_approved'
      }
    ]
  },
  {
    id: 'req-003',
    request_number: 'طلب-2026-003',
    personnel_id: 'p-7',
    personnel_name: 'سليمان بن إبراهيم الحنيطي',
    personnel_rank: 'رقيب أول',
    military_number: '52409',
    branch_id: 'branch-2',
    branch_name: 'فرع الإمداد والتموين',
    section_id: 'section-4',
    section_name: 'قسم الصيانة والإدامة',
    leave_type: 'annual',
    start_date: '2026-12-15',
    end_date: '2026-12-22',
    actual_days: 6, // 8 days total minus Friday & Saturday = 6 actual
    calendar_days: 8,
    weekends_count: 2,
    reason: 'إجازة سنوية اعتيادية للراحة وقضاء شؤون أسرية في محافظة العقبة',
    destination: 'العقبة',
    substitute_name: 'رقيب / فهد التميمي',
    status: 'deputy_approved',
    created_by_id: 'user-section-head',
    created_by_name: 'النقيب / فهد الفاعوري',
    created_by_role: 'section_head',
    created_at: '2026-12-09T08:00:00Z',
    updated_at: '2026-12-10T14:20:00Z',
    timeline: [
      {
        id: 'tl-4',
        action: 'رفع طلب الإجازة',
        actor_name: 'النقيب / فهد الفاعوري',
        actor_rank: 'نقيب',
        actor_role: 'section_head',
        actor_role_ar: 'رئيس قسم الصيانة والإدامة',
        created_at: '2026-12-09T08:00:00Z',
        notes: 'تم تأمين بديل الورشة ولا مانع من التمتع بالإجازة.',
        status: 'submitted'
      },
      {
        id: 'tl-5',
        action: 'اعتماد رئيس الفرع',
        actor_name: 'المقدم / عبدالله العدوان',
        actor_rank: 'مقدم',
        actor_role: 'branch_head',
        actor_role_ar: 'رئيس فرع الإمداد والتموين',
        created_at: '2026-12-09T12:30:00Z',
        notes: 'موافق لعدم تعارضها مع خطة الصيانة السنوية.',
        status: 'branch_approved'
      },
      {
        id: 'tl-6',
        action: 'الاعتماد القيادي لمساعد قائد الوحدة',
        actor_name: 'العقيد ركن / فهد الطراونة',
        actor_rank: 'عقيد ركن',
        actor_role: 'deputy_commander',
        actor_role_ar: 'مساعد قائد الوحدة',
        created_at: '2026-12-10T14:20:00Z',
        notes: 'يعتمد وترفع لسعادة وكيل القوة للتدقيق والتثبيت وحسم الرصيد.',
        status: 'deputy_approved'
      }
    ]
  },
  {
    id: 'req-004',
    request_number: 'طلب-2026-004',
    personnel_id: 'p-9',
    personnel_name: 'عمر بن خالد الغزاوي',
    personnel_rank: 'وكيل رقيب',
    military_number: '53112',
    branch_id: 'branch-3',
    branch_name: 'فرع الإدارة والأفراد',
    section_id: 'section-5',
    section_name: 'قسم شؤون الأفراد',
    leave_type: 'annual',
    start_date: '2026-12-01',
    end_date: '2026-12-08',
    actual_days: 6,
    calendar_days: 8,
    weekends_count: 2,
    reason: 'إجازة سنوية لظروف خاصة في محافظة الكرك',
    destination: 'الكرك',
    status: 'final_confirmed',
    created_by_id: 'user-section-head',
    created_by_name: 'النقيب / طارق الحديد',
    created_by_role: 'section_head',
    created_at: '2026-11-28T10:00:00Z',
    updated_at: '2026-11-30T13:00:00Z',
    confirmed_at: '2026-11-30T13:00:00Z',
    confirmed_by: 'الوكيل أول / سلطان المجالي',
    timeline: [
      {
        id: 'tl-7',
        action: 'رفع طلب الإجازة',
        actor_name: 'النقيب / طارق الحديد',
        actor_rank: 'نقيب',
        actor_role: 'section_head',
        actor_role_ar: 'رئيس قسم شؤون الأفراد',
        created_at: '2026-11-28T10:00:00Z',
        status: 'submitted'
      },
      {
        id: 'tl-8',
        action: 'اعتماد رئيس الفرع',
        actor_name: 'الرائد / بندر الفايز',
        actor_rank: 'رائد',
        actor_role: 'branch_head',
        actor_role_ar: 'رئيس فرع الإدارة والأفراد',
        created_at: '2026-11-29T09:00:00Z',
        status: 'branch_approved'
      },
      {
        id: 'tl-9',
        action: 'الاعتماد القيادي لمساعد قائد الوحدة',
        actor_name: 'العقيد ركن / فهد الطراونة',
        actor_rank: 'عقيد ركن',
        actor_role: 'deputy_commander',
        actor_role_ar: 'مساعد قائد الوحدة',
        created_at: '2026-11-29T14:00:00Z',
        status: 'deputy_approved'
      },
      {
        id: 'tl-10',
        action: 'التدقيق والتثبيت النهائي وحسم الرصيد',
        actor_name: 'الوكيل أول / سلطان المجالي',
        actor_rank: 'وكيل أول',
        actor_role: 'force_adjutant',
        actor_role_ar: 'وكيل القوة',
        created_at: '2026-11-30T13:00:00Z',
        notes: 'تم تدقيق الرصيد (متبقي 19 يوم بعد الحسم) وتثبيت الإجازة في كشف التمام.',
        status: 'final_confirmed'
      }
    ]
  }
];

const STORAGE_KEYS = {
  CURRENT_ROLE: 'tamam_current_role',
  BRANCHES: 'tamam_branches',
  SECTIONS: 'tamam_sections',
  PERSONNEL: 'tamam_personnel',
  LEAVE_REQUESTS: 'tamam_leave_requests',
  SYSTEM_USERS: 'tamam_system_users',
  SUPABASE_CONFIG: 'tamam_supabase_config',
  THEME: 'tamam_theme',
  DATA_VERSION: 'tamam_data_version'
};

const CURRENT_DATA_VERSION = 'jordan_v2';

export class StorageService {
  private static checkVersionMigration(): void {
    const version = localStorage.getItem(STORAGE_KEYS.DATA_VERSION);
    if (version !== CURRENT_DATA_VERSION) {
      this.resetToDefault();
      localStorage.setItem(STORAGE_KEYS.DATA_VERSION, CURRENT_DATA_VERSION);
    }
  }

  static getCurrentRole(): Role {
    this.checkVersionMigration();
    const saved = localStorage.getItem(STORAGE_KEYS.CURRENT_ROLE);
    if (saved && (saved === 'section_head' || saved === 'branch_head' || saved === 'deputy_commander' || saved === 'force_adjutant')) {
      return saved as Role;
    }
    return 'section_head';
  }

  static setCurrentRole(role: Role): void {
    localStorage.setItem(STORAGE_KEYS.CURRENT_ROLE, role);
  }

  static getCurrentUserProfile(role: Role): UserProfile {
    this.checkVersionMigration();
    const systemUsers = this.getSystemUsers();
    const matched = systemUsers.find(u => u.role === role);
    if (matched) return matched;
    return DEMO_USERS[role];
  }

  static getSystemUsers(): UserProfile[] {
    this.checkVersionMigration();
    const saved = localStorage.getItem(STORAGE_KEYS.SYSTEM_USERS);
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    this.saveSystemUsers(INITIAL_SYSTEM_USERS);
    return INITIAL_SYSTEM_USERS;
  }

  static saveSystemUsers(users: UserProfile[]): void {
    localStorage.setItem(STORAGE_KEYS.SYSTEM_USERS, JSON.stringify(users));
  }

  static getBranches(): Branch[] {
    this.checkVersionMigration();
    const saved = localStorage.getItem(STORAGE_KEYS.BRANCHES);
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    this.saveBranches(INITIAL_BRANCHES);
    return INITIAL_BRANCHES;
  }

  static saveBranches(branches: Branch[]): void {
    localStorage.setItem(STORAGE_KEYS.BRANCHES, JSON.stringify(branches));
  }

  static getSections(): Section[] {
    this.checkVersionMigration();
    const saved = localStorage.getItem(STORAGE_KEYS.SECTIONS);
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    this.saveSections(INITIAL_SECTIONS);
    return INITIAL_SECTIONS;
  }

  static saveSections(sections: Section[]): void {
    localStorage.setItem(STORAGE_KEYS.SECTIONS, JSON.stringify(sections));
  }

  static getPersonnel(): Personnel[] {
    this.checkVersionMigration();
    const saved = localStorage.getItem(STORAGE_KEYS.PERSONNEL);
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    this.savePersonnel(INITIAL_PERSONNEL);
    return INITIAL_PERSONNEL;
  }

  static savePersonnel(personnel: Personnel[]): void {
    localStorage.setItem(STORAGE_KEYS.PERSONNEL, JSON.stringify(personnel));
  }

  static getLeaveRequests(): LeaveRequest[] {
    this.checkVersionMigration();
    const saved = localStorage.getItem(STORAGE_KEYS.LEAVE_REQUESTS);
    if (saved) {
      try { return JSON.parse(saved); } catch {}
    }
    this.saveLeaveRequests(INITIAL_LEAVE_REQUESTS);
    return INITIAL_LEAVE_REQUESTS;
  }

  static saveLeaveRequests(requests: LeaveRequest[]): void {
    localStorage.setItem(STORAGE_KEYS.LEAVE_REQUESTS, JSON.stringify(requests));
  }

  static resetToDefault(): void {
    localStorage.setItem(STORAGE_KEYS.BRANCHES, JSON.stringify(INITIAL_BRANCHES));
    localStorage.setItem(STORAGE_KEYS.SECTIONS, JSON.stringify(INITIAL_SECTIONS));
    localStorage.setItem(STORAGE_KEYS.PERSONNEL, JSON.stringify(INITIAL_PERSONNEL));
    localStorage.setItem(STORAGE_KEYS.LEAVE_REQUESTS, JSON.stringify(INITIAL_LEAVE_REQUESTS));
    localStorage.setItem(STORAGE_KEYS.SYSTEM_USERS, JSON.stringify(INITIAL_SYSTEM_USERS));
    localStorage.setItem(STORAGE_KEYS.DATA_VERSION, CURRENT_DATA_VERSION);
  }
}
