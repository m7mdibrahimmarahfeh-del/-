import { DutyStatus, LeaveRequest, LeaveRequestStatus, LeaveType } from '../types';

/**
 * حساب الأيام الفعلية بعد استثناء يومي الجمعة والسبت
 * Friday = 5, Saturday = 6 (في جافاسكريبت: 0 = الأحد، 1 = الإثنين، 2 = الثلاثاء، 3 = الأربعاء، 4 = الخميس، 5 = الجمعة، 6 = السبت)
 */
export function calculateBusinessDays(startDateStr: string, endDateStr: string): {
  actualDays: number;
  calendarDays: number;
  weekendsCount: number;
  isValidRange: boolean;
} {
  if (!startDateStr || !endDateStr) {
    return { actualDays: 0, calendarDays: 0, weekendsCount: 0, isValidRange: false };
  }

  const start = new Date(startDateStr + 'T00:00:00');
  const end = new Date(endDateStr + 'T00:00:00');

  if (isNaN(start.getTime()) || isNaN(end.getTime()) || start > end) {
    return { actualDays: 0, calendarDays: 0, weekendsCount: 0, isValidRange: false };
  }

  let calendarDays = 0;
  let weekendsCount = 0;
  let actualDays = 0;

  const current = new Date(start);
  while (current <= end) {
    calendarDays++;
    const dayOfWeek = current.getDay();
    // 5 = Friday (الجمعة), 6 = Saturday (السبت)
    if (dayOfWeek === 5 || dayOfWeek === 6) {
      weekendsCount++;
    } else {
      actualDays++;
    }
    // انتقل إلى اليوم التالي
    current.setDate(current.getDate() + 1);
  }

  return {
    actualDays,
    calendarDays,
    weekendsCount,
    isValidRange: true
  };
}

/**
 * حساب عدد الإجازات السنوية المستهلكة أو المعتمدة في نفس الشهر للفرد
 * الحد الأقصى المسموح به: 2 سنوية شهرياً
 */
export function getAnnualLeavesInMonth(
  personnelId: string,
  targetDateStr: string, // YYYY-MM-DD
  requests: LeaveRequest[],
  excludeRequestId?: string
): {
  count: number;
  isLimitReached: boolean;
  monthName: string;
} {
  if (!targetDateStr) {
    return { count: 0, isLimitReached: false, monthName: '' };
  }

  const targetDate = new Date(targetDateStr + 'T00:00:00');
  if (isNaN(targetDate.getTime())) {
    return { count: 0, isLimitReached: false, monthName: '' };
  }

  const targetYear = targetDate.getFullYear();
  const targetMonth = targetDate.getMonth(); // 0-indexed

  const monthNames = [
    'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
    'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'
  ];
  const monthName = `${monthNames[targetMonth]} ${targetYear}`;

  // ابحث عن كل الإجازات السنوية لهذا الفرد التي تبدأ أو تنتهي في هذا الشهر وتكون غير مرفوضة أو ملغية
  const monthlyAnnuals = requests.filter(req => {
    if (req.personnel_id !== personnelId) return false;
    if (req.id === excludeRequestId) return false;
    if (req.leave_type !== 'annual') return false;
    if (req.status === 'rejected' || req.status === 'cancelled') return false;

    const reqStart = new Date(req.start_date + 'T00:00:00');
    return (
      reqStart.getFullYear() === targetYear &&
      reqStart.getMonth() === targetMonth
    );
  });

  const count = monthlyAnnuals.length;
  return {
    count,
    isLimitReached: count >= 2,
    monthName
  };
}

/**
 * تنسيق التاريخ باللغة العربية
 */
export function formatArabicDate(dateStr?: string): string {
  if (!dateStr) return '—';
  try {
    const date = new Date(dateStr + (dateStr.includes('T') ? '' : 'T00:00:00'));
    if (isNaN(date.getTime())) return dateStr;

    return new Intl.DateTimeFormat('ar-JO-u-ca-gregory', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      timeZone: 'Asia/Amman'
    }).format(date);
  } catch {
    return dateStr;
  }
}

/**
 * تنسيق التاريخ والوقت لسجل الأحداث بتوقيت عمّان
 */
export function formatArabicDateTime(dateStr?: string): string {
  if (!dateStr) return '—';
  try {
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;

    return new Intl.DateTimeFormat('ar-JO-u-ca-gregory', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
      timeZone: 'Asia/Amman'
    }).format(date);
  } catch {
    return dateStr;
  }
}

/**
 * بيانات نوع الإجازة
 */
export function getLeaveTypeDetails(type: LeaveType): {
  label: string;
  bgLight: string;
  textColor: string;
  borderColor: string;
  chipColor: string;
} {
  switch (type) {
    case 'annual':
      return {
        label: 'سنوية',
        bgLight: 'bg-emerald-50 dark:bg-emerald-950/40',
        textColor: 'text-emerald-700 dark:text-emerald-400',
        borderColor: 'border-emerald-200 dark:border-emerald-800',
        chipColor: 'bg-emerald-600 text-white'
      };
    case 'grant':
      return {
        label: 'منح (اضطرارية)',
        bgLight: 'bg-indigo-50 dark:bg-indigo-950/40',
        textColor: 'text-indigo-700 dark:text-indigo-400',
        borderColor: 'border-indigo-200 dark:border-indigo-800',
        chipColor: 'bg-indigo-600 text-white'
      };
    case 'sick':
      return {
        label: 'مرضية',
        bgLight: 'bg-rose-50 dark:bg-rose-950/40',
        textColor: 'text-rose-700 dark:text-rose-400',
        borderColor: 'border-rose-200 dark:border-rose-800',
        chipColor: 'bg-rose-600 text-white'
      };
  }
}

/**
 * بيانات حالة الطلب ومسار الاعتماد
 */
export function getLeaveStatusDetails(status: LeaveRequestStatus): {
  label: string;
  badgeClass: string;
  stepNumber: number;
  nextActor: string;
} {
  switch (status) {
    case 'submitted':
      return {
        label: 'مرفوع - بانتظار اعتماد رئيس الفرع',
        badgeClass: 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
        stepNumber: 1,
        nextActor: 'رئيس الفرع'
      };
    case 'branch_approved':
      return {
        label: 'معتمد من الفرع - بانتظار مساعد قائد الوحدة',
        badgeClass: 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300 border-blue-200 dark:border-blue-800',
        stepNumber: 2,
        nextActor: 'مساعد قائد الوحدة'
      };
    case 'deputy_approved':
      return {
        label: 'معتمد قيادياً - بانتظار تدقيق وتثبيت وكيل القوة',
        badgeClass: 'bg-purple-100 dark:bg-purple-950/70 text-purple-800 dark:text-purple-300 border-purple-200 dark:border-purple-800',
        stepNumber: 3,
        nextActor: 'وكيل القوة (التثبيت النهائي)'
      };
    case 'final_confirmed':
      return {
        label: 'مثبّت نهائياً ومخصوم من الرصيد',
        badgeClass: 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700',
        stepNumber: 4,
        nextActor: 'مكتمل ومعتمد'
      };
    case 'rejected':
      return {
        label: 'مرفوض',
        badgeClass: 'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border-rose-300 dark:border-rose-800',
        stepNumber: 0,
        nextActor: 'انتهى بالرفض'
      };
    case 'cancelled':
      return {
        label: 'ملغى من وكيل القوة',
        badgeClass: 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-700',
        stepNumber: 0,
        nextActor: 'ملغى'
      };
    case 'interrupted':
      return {
        label: 'مقطوع (عودة مبكرة)',
        badgeClass: 'bg-teal-100 dark:bg-teal-950/70 text-teal-800 dark:text-teal-300 border-teal-300 dark:border-teal-700',
        stepNumber: 4,
        nextActor: 'تم قطع الإجازة وحساب الأيام الفعلية'
      };
  }
}

/**
 * بيانات كشف التمام وحالاته
 */
export function getDutyStatusDetails(status: DutyStatus): {
  label: string;
  badgeClass: string;
  dotColor: string;
  category: 'present' | 'on_leave' | 'special';
} {
  switch (status) {
    case 'present':
      return {
        label: 'على رأس عمله / حاضر',
        badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-300',
        dotColor: 'bg-emerald-500',
        category: 'present'
      };
    case 'annual_leave':
      return {
        label: 'إجازة سنوية',
        badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300 border-blue-300',
        dotColor: 'bg-blue-500',
        category: 'on_leave'
      };
    case 'grant_leave':
      return {
        label: 'إجازة منح',
        badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 border-indigo-300',
        dotColor: 'bg-indigo-500',
        category: 'on_leave'
      };
    case 'sick_leave':
      return {
        label: 'إجازة مرضية',
        badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-950/50 dark:text-rose-300 border-rose-300',
        dotColor: 'bg-rose-500',
        category: 'on_leave'
      };
    case 'shift_rest':
      return {
        label: 'استراحة / بدل مناوبة',
        badgeClass: 'bg-sky-100 text-sky-800 dark:bg-sky-950/50 dark:text-sky-300 border-sky-300',
        dotColor: 'bg-sky-500',
        category: 'special'
      };
    case 'course':
      return {
        label: 'دورة تدريبية',
        badgeClass: 'bg-violet-100 text-violet-800 dark:bg-violet-950/50 dark:text-violet-300 border-violet-300',
        dotColor: 'bg-violet-500',
        category: 'special'
      };
    case 'official_mission':
      return {
        label: 'مهمة رسمية',
        badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 border-amber-300',
        dotColor: 'bg-amber-500',
        category: 'special'
      };
    case 'absent':
      return {
        label: 'غياب',
        badgeClass: 'bg-red-100 text-red-800 dark:bg-red-950/50 dark:text-red-300 border-red-300',
        dotColor: 'bg-red-500',
        category: 'special'
      };
  }
}
