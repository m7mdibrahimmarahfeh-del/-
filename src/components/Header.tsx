import React from 'react';
import { 
  Shield, 
  Users, 
  Database, 
  Moon, 
  Sun, 
  RotateCcw, 
  CheckCircle2, 
  AlertTriangle,
  ChevronDown,
  Building2,
  FileCheck
} from 'lucide-react';
import { Role, UserProfile } from '../types';
import { DEMO_USERS } from '../services/storageService';

interface HeaderProps {
  currentRole: Role;
  onRoleChange: (role: Role) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenSupabaseModal: () => void;
  onResetData: () => void;
  isSupabaseConnected: boolean;
  pendingCount: number;
  activeTab: 'requests' | 'rollcall' | 'personnel' | 'management';
  onTabChange: (tab: 'requests' | 'rollcall' | 'personnel' | 'management') => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentRole,
  onRoleChange,
  darkMode,
  onToggleDarkMode,
  onOpenSupabaseModal,
  onResetData,
  isSupabaseConnected,
  pendingCount,
  activeTab,
  onTabChange
}) => {
  const currentUser: UserProfile = DEMO_USERS[currentRole];

  return (
    <header className="no-print bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 shadow-sm transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Logo & System Title */}
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-600 via-teal-700 to-slate-900 flex items-center justify-center text-white shadow-md shadow-emerald-900/20 ring-2 ring-emerald-500/20">
              <Shield className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                  نظام الإجازات والتمام الإداري
                </h1>
                <span className="hidden md:inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/80 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-800">
                  إصدار القوة المتكامل
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                مسار الاعتماد الرباعي • كشف التمام اليومي • تدقيق الأرصدة
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="hidden lg:flex items-center gap-1 bg-slate-100 dark:bg-slate-800/80 p-1.5 rounded-xl border border-slate-200/80 dark:border-slate-700/80">
            <button
              onClick={() => onTabChange('requests')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'requests'
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <FileCheck className="w-4 h-4" />
              <span>طلبات الإجازات</span>
              {pendingCount > 0 && (
                <span className="bg-amber-500 text-white text-xs px-1.5 py-0.2 rounded-full font-bold animate-pulse">
                  {pendingCount}
                </span>
              )}
            </button>

            <button
              onClick={() => onTabChange('rollcall')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'rollcall'
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4" />
              <span>كشف التمام اليومي</span>
            </button>

            <button
              onClick={() => onTabChange('personnel')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'personnel'
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Users className="w-4 h-4" />
              <span>سجل القوة والأرصدة</span>
            </button>

            <button
              onClick={() => onTabChange('management')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
                activeTab === 'management'
                  ? 'bg-white dark:bg-slate-900 text-emerald-700 dark:text-emerald-400 shadow-sm'
                  : currentRole === 'force_adjutant'
                  ? 'text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30 hover:bg-emerald-100/60 font-black'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Building2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
              <span>إدارة الهيكلية والمستخدمين</span>
              {currentRole === 'force_adjutant' && (
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              )}
            </button>
          </nav>

          {/* Quick Actions & Demo Switcher */}
          <div className="flex items-center gap-2 sm:gap-3">

            {/* Quick Demo Role Switcher */}
            <div className="relative group">
              <div className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700/80 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 transition-all cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-xs ring-2 ring-emerald-400/40">
                  {currentUser.rank.slice(0, 2)}
                </div>
                <div className="text-right hidden sm:block">
                  <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    <span>{currentUser.name}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 group-hover:rotate-180 transition-transform" />
                  </div>
                  <div className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium">
                    {currentUser.role_title_ar}
                  </div>
                </div>
              </div>

              {/* Dropdown Menu for Demo Switcher */}
              <div className="absolute left-0 mt-2 w-72 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 p-2 hidden group-hover:block z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-3 py-2 border-b border-slate-100 dark:border-slate-800 mb-1">
                  <div className="text-xs font-black text-slate-400 uppercase tracking-wider">
                    وضع التجربة السريعة (Demo Mode)
                  </div>
                  <div className="text-xs text-slate-600 dark:text-slate-300">
                    تبديل فوري بين الحسابات الأربعة لاختبار مسار الاعتماد:
                  </div>
                </div>

                {(Object.keys(DEMO_USERS) as Role[]).map((r) => {
                  const u = DEMO_USERS[r];
                  const isActive = currentRole === r;
                  return (
                    <button
                      key={r}
                      onClick={() => onRoleChange(r)}
                      className={`w-full text-right p-2.5 rounded-xl flex items-start gap-3 transition-colors ${
                        isActive
                          ? 'bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800'
                          : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 mt-0.5 ${
                        isActive ? 'bg-emerald-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                      }`}>
                        {u.rank.slice(0, 2)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between">
                          <span>{u.name}</span>
                          {isActive && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />}
                        </div>
                        <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                          {u.role_title_ar}
                        </div>
                      </div>
                    </button>
                  );
                })}

                <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800 px-1">
                  <button
                    onClick={onResetData}
                    className="w-full py-1.5 px-2 rounded-lg text-xs text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center justify-center gap-1.5 transition-colors font-medium"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>إعادة ضبط البيانات النموذجية</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Supabase Status Button */}
            <button
              onClick={onOpenSupabaseModal}
              title="إعدادات وقاعدة بيانات Supabase"
              className={`p-2.5 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-all ${
                isSupabaseConnected
                  ? 'bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-950/40 dark:hover:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                  : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
              }`}
            >
              <Database className={`w-4 h-4 ${isSupabaseConnected ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-500'}`} />
              <span className="hidden sm:inline">
                {isSupabaseConnected ? 'سوبابيس متصل' : 'ربط سوبابيس'}
              </span>
              <span className={`w-2 h-2 rounded-full ${isSupabaseConnected ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDarkMode}
              title={darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
              className="p-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors"
            >
              {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-600" />}
            </button>
          </div>

        </div>

        {/* Mobile Navigation Tabs */}
        <div className="lg:hidden flex items-center justify-around py-2.5 border-t border-slate-200/80 dark:border-slate-800">
          <button
            onClick={() => onTabChange('requests')}
            className={`flex items-center gap-1.5 text-xs font-bold py-1.5 px-3 rounded-lg ${
              activeTab === 'requests'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <FileCheck className="w-4 h-4" />
            <span>الطلبات ({pendingCount})</span>
          </button>
          <button
            onClick={() => onTabChange('rollcall')}
            className={`flex items-center gap-1.5 text-xs font-bold py-1.5 px-3 rounded-lg ${
              activeTab === 'rollcall'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>كشف التمام</span>
          </button>
          <button
            onClick={() => onTabChange('personnel')}
            className={`flex items-center gap-1.5 text-xs font-bold py-1.5 px-2.5 rounded-lg ${
              activeTab === 'personnel'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>القوة</span>
          </button>
          <button
            onClick={() => onTabChange('management')}
            className={`flex items-center gap-1.5 text-xs font-bold py-1.5 px-2.5 rounded-lg ${
              activeTab === 'management'
                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                : 'text-slate-600 dark:text-slate-400'
            }`}
          >
            <Building2 className="w-4 h-4 text-emerald-600" />
            <span>الهيكلية والمستخدمين</span>
          </button>
        </div>

      </div>
    </header>
  );
};
