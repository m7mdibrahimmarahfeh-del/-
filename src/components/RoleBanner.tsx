import React from 'react';
import { 
  ShieldCheck, 
  UserCheck, 
  Crown, 
  Sliders, 
  ArrowLeftRight, 
  Info,
  AlertCircle
} from 'lucide-react';
import { Role, UserProfile } from '../types';
import { DEMO_USERS } from '../services/storageService';

interface RoleBannerProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
  pendingForThisRole: number;
  onNavigateManagement?: () => void;
}

export const RoleBanner: React.FC<RoleBannerProps> = ({
  currentRole,
  onRoleChange,
  pendingForThisRole,
  onNavigateManagement
}) => {
  const user: UserProfile = DEMO_USERS[currentRole];

  const getRoleConfig = () => {
    switch (currentRole) {
      case 'section_head':
        return {
          title: 'رئيس القسم (المستوى 1)',
          color: 'from-blue-600 to-indigo-700',
          borderColor: 'border-blue-200 dark:border-blue-900',
          bgColor: 'bg-blue-50/70 dark:bg-blue-950/30',
          textColor: 'text-blue-900 dark:text-blue-100',
          accentColor: 'text-blue-600 dark:text-blue-400',
          icon: <UserCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />,
          powersDescription: 'رفع طلبات الإجازة لمنسوبي قسمك فقط، مراجعة الأرصدة وبطاقات التدقيق، ومتابعة مسار اعتماد الطلب حتى التثبيت.',
          actionHint: 'يمكنك النقر على "رفع طلب إجازة جديد" للبدء برفع طلب لأحد أفراد قسمك.'
        };
      case 'branch_head':
        return {
          title: 'رئيس الفرع (المستوى 2)',
          color: 'from-amber-600 to-orange-700',
          borderColor: 'border-amber-200 dark:border-amber-900',
          bgColor: 'bg-amber-50/70 dark:bg-amber-950/30',
          textColor: 'text-amber-900 dark:text-amber-100',
          accentColor: 'text-amber-600 dark:text-amber-400',
          icon: <Sliders className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
          powersDescription: 'الإشراف على جميع الأقسام التابعة لفرعك، مراجعة طلبات رؤساء الأقسام، واعتمادها لترتفع للمساعد أو رفضها مع بيان السبب.',
          actionHint: pendingForThisRole > 0 
            ? `لديك (${pendingForThisRole}) طلبات جديدة مرفوعة من رؤساء الأقسام بانتظار اعتمادك.`
            : 'لا توجد طلبات جديدة بانتظار اعتمادك حالياً.'
        };
      case 'deputy_commander':
        return {
          title: 'مساعد قائد الوحدة (المستوى 3 - الاعتماد القيادي)',
          color: 'from-purple-600 to-violet-800',
          borderColor: 'border-purple-200 dark:border-purple-900',
          bgColor: 'bg-purple-50/70 dark:bg-purple-950/30',
          textColor: 'text-purple-900 dark:text-purple-100',
          accentColor: 'text-purple-600 dark:text-purple-400',
          icon: <Crown className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
          powersDescription: 'الإشراف الشامل على جميع الفروع والأقسام في الوحدة، منح الاعتماد القيادي للطلبات لترتفع إلى وكيل القوة للتدقيق النهائي والتثبيت.',
          actionHint: pendingForThisRole > 0 
            ? `لديك (${pendingForThisRole}) طلبات معتمدة من رؤساء الفروع بانتظار الاعتماد القيادي.`
            : 'لا توجد طلبات بانتظار الاعتماد القيادي حالياً.'
        };
      case 'force_adjutant':
        return {
          title: 'وكيل القوة (المستوى 4 - المرجع الإداري الأخير والتثبيت)',
          color: 'from-emerald-600 to-teal-800',
          borderColor: 'border-emerald-200 dark:border-emerald-900',
          bgColor: 'bg-emerald-50/70 dark:bg-emerald-950/30',
          textColor: 'text-emerald-900 dark:text-emerald-100',
          accentColor: 'text-emerald-600 dark:text-emerald-400',
          icon: <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
          powersDescription: 'التدقيق النهائي للرصيد والتمام الفعلي، التثبيت النهائي (يخصم الرصيد تلقائياً ويحدّث كشف التمام)، قطع أو إلغاء الإجازات، وإدارة القوة والطباعة.',
          actionHint: pendingForThisRole > 0 
            ? `لديك (${pendingForThisRole}) طلبات معتمدة قيادياً بانتظار تدقيقك والتثبيت النهائي لحسم الرصيد.`
            : 'جميع الطلبات المعتمدة قيادياً تم تدقيقها وتثبيتها بنجاح.'
        };
    }
  };

  const config = getRoleConfig();

  return (
    <div className={`no-print rounded-2xl border ${config.borderColor} ${config.bgColor} p-4 sm:p-5 mb-6 shadow-sm transition-all`}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        {/* Role & User details */}
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 shadow-sm border border-slate-200 dark:border-slate-800 shrink-0">
            {config.icon}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                {config.title}
              </span>
              <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                {user.name} <span className="text-xs font-normal text-slate-500">({user.military_number})</span>
              </h2>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
              {config.powersDescription}
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <div className="flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-slate-400" />
                <span>{config.actionHint}</span>
              </div>
              {currentRole === 'force_adjutant' && onNavigateManagement && (
                <button
                  onClick={onNavigateManagement}
                  className="px-3 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-xs transition-all flex items-center gap-1.5"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>فتح شاشة إدارة الهيكلية والأفراد والمستخدمين</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Quick Role Switch Buttons */}
        <div className="flex items-center gap-1.5 self-start md:self-auto shrink-0 bg-white/80 dark:bg-slate-900/80 p-1.5 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <span className="text-[11px] font-bold text-slate-500 px-2 flex items-center gap-1">
            <ArrowLeftRight className="w-3 h-3" />
            <span>تجربة دور:</span>
          </span>
          <button
            onClick={() => onRoleChange('section_head')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              currentRole === 'section_head'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            رئيس قسم
          </button>
          <button
            onClick={() => onRoleChange('branch_head')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              currentRole === 'branch_head'
                ? 'bg-amber-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            رئيس فرع
          </button>
          <button
            onClick={() => onRoleChange('deputy_commander')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              currentRole === 'deputy_commander'
                ? 'bg-purple-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            مساعد القائد
          </button>
          <button
            onClick={() => onRoleChange('force_adjutant')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
              currentRole === 'force_adjutant'
                ? 'bg-emerald-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            وكيل القوة
          </button>
        </div>

      </div>
    </div>
  );
};
