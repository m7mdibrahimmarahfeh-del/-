import { createClient, SupabaseClient } from '@supabase/supabase-js';

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

const CONFIG_KEY = 'tamam_supabase_config';

export function getStoredSupabaseConfig(): SupabaseConfig {
  const defaultUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
  const defaultKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

  const saved = localStorage.getItem(CONFIG_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed.url && parsed.anonKey) {
        return parsed;
      }
    } catch {}
  }

  return { url: defaultUrl, anonKey: defaultKey };
}

export function saveSupabaseConfig(config: SupabaseConfig): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

let cachedClient: SupabaseClient | null = null;
let lastUrl = '';
let lastKey = '';

export function getSupabaseClient(): SupabaseClient | null {
  const config = getStoredSupabaseConfig();
  if (!config.url || !config.anonKey) {
    return null;
  }

  // Validate basic URL structure to avoid client instantiation throwing
  try {
    const parsed = new URL(config.url);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }
  } catch {
    return null;
  }

  if (cachedClient && lastUrl === config.url && lastKey === config.anonKey) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(config.url, config.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false
      },
      global: {
        headers: {
          'x-application-name': 'tamam-military-leave-system'
        }
      }
    });
    lastUrl = config.url;
    lastKey = config.anonKey;
    return cachedClient;
  } catch (err) {
    console.warn('Failed to initialize Supabase client:', err);
    return null;
  }
}

export async function testSupabaseConnection(url: string, anonKey: string): Promise<{ success: boolean; message: string }> {
  try {
    if (!url || !anonKey) {
      return { success: false, message: 'يرجى إدخال رابط المشروع والمفتاح العام (Anon Key).' };
    }

    const parsed = new URL(url.trim());
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { success: false, message: 'صيغة رابط المشروع غير صالحة. يجب أن يبدأ بـ https://' };
    }

    const testClient = createClient(url.trim(), anonKey.trim(), {
      auth: { persistSession: false },
      global: {
        headers: {
          'x-application-name': 'tamam-test'
        }
      }
    });

    // اختبر الاتصال بقراءة جدول branches أو health check
    const { data, error } = await testClient
      .from('branches')
      .select('count')
      .limit(1);

    if (error) {
      if (error.code === 'PGRST116' || error.message.includes('relation "branches" does not exist')) {
        return {
          success: true,
          message: 'الاتصال بـ Supabase ناجح! ولكن الجداول غير موجودة بعد. يرجى تشغيل كود SQL المرفق في SQL Editor.'
        };
      }
      return {
        success: false,
        message: `تعذر الاتصال بقاعدة البيانات: ${error.message}`
      };
    }

    return {
      success: true,
      message: 'تم الاتصال بقاعدة بيانات Supabase بنجاح، والجداول مهيأة للعمل!'
    };
  } catch (err: any) {
    return {
      success: false,
      message: `خطأ أثناء فحص الاتصال: ${err?.message || 'تأكد من صحة الرابط والاتصال بالإنترنت'}`
    };
  }
}

export const SUPABASE_SQL_SCHEMA = `-- ========================================================
-- نظام الإجازات والتمام الإداري - سكربت إنشاء جداول Supabase
-- قم بنسخ هذا السكربت وتشغيله في صفحة (SQL Editor) في Supabase
-- ========================================================

-- 1. تفعيل الامتدادات المطلوبة
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. إنشاء جدول الفروع (Branches)
CREATE TABLE IF NOT EXISTS public.branches (
    id TEXT PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    description TEXT,
    head_officer_id TEXT,
    head_officer_name TEXT,
    head_officer_rank TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. إنشاء جدول الأقسام (Sections)
CREATE TABLE IF NOT EXISTS public.sections (
    id TEXT PRIMARY KEY,
    branch_id TEXT NOT NULL REFERENCES public.branches(id) ON DELETE CASCADE,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL,
    head_officer_id TEXT,
    head_officer_name TEXT,
    head_officer_rank TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. إنشاء جدول ملفات المستخدمين الإداريين (Profiles)
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
    military_number TEXT NOT NULL UNIQUE,
    rank TEXT NOT NULL,
    name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('section_head', 'branch_head', 'deputy_commander', 'force_adjutant')),
    role_title_ar TEXT NOT NULL,
    username TEXT,
    email TEXT,
    phone TEXT,
    branch_id TEXT REFERENCES public.branches(id),
    section_id TEXT REFERENCES public.sections(id),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. إنشاء جدول الأفراد والتمام (Personnel)
CREATE TABLE IF NOT EXISTS public.personnel (
    id TEXT PRIMARY KEY,
    military_number TEXT NOT NULL UNIQUE,
    rank TEXT NOT NULL,
    name TEXT NOT NULL,
    branch_id TEXT NOT NULL REFERENCES public.branches(id),
    branch_name TEXT NOT NULL,
    section_id TEXT NOT NULL REFERENCES public.sections(id),
    section_name TEXT NOT NULL,
    phone TEXT,
    annual_leave_balance INT NOT NULL DEFAULT 30,
    grant_leave_balance INT NOT NULL DEFAULT 5,
    sick_leave_balance INT NOT NULL DEFAULT 15,
    last_leave_start DATE,
    last_leave_end DATE,
    last_leave_type TEXT CHECK (last_leave_type IN ('annual', 'grant', 'sick')),
    current_duty_status TEXT NOT NULL DEFAULT 'present' 
      CHECK (current_duty_status IN ('present', 'annual_leave', 'grant_leave', 'sick_leave', 'shift_rest', 'course', 'official_mission', 'absent')),
    duty_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. إنشاء جدول طلبات الإجازة (Leave Requests)
CREATE TABLE IF NOT EXISTS public.leave_requests (
    id TEXT PRIMARY KEY,
    request_number TEXT NOT NULL UNIQUE,
    personnel_id TEXT NOT NULL REFERENCES public.personnel(id) ON DELETE CASCADE,
    personnel_name TEXT NOT NULL,
    personnel_rank TEXT NOT NULL,
    military_number TEXT NOT NULL,
    branch_id TEXT NOT NULL REFERENCES public.branches(id),
    branch_name TEXT NOT NULL,
    section_id TEXT NOT NULL REFERENCES public.sections(id),
    section_name TEXT NOT NULL,
    leave_type TEXT NOT NULL CHECK (leave_type IN ('annual', 'grant', 'sick')),
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    actual_days INT NOT NULL,
    calendar_days INT NOT NULL,
    weekends_count INT NOT NULL DEFAULT 0,
    reason TEXT NOT NULL,
    destination TEXT,
    substitute_name TEXT,
    status TEXT NOT NULL CHECK (status IN ('submitted', 'branch_approved', 'deputy_approved', 'final_confirmed', 'rejected', 'cancelled', 'interrupted')),
    created_by_id TEXT NOT NULL,
    created_by_name TEXT NOT NULL,
    created_by_role TEXT NOT NULL,
    rejection_reason TEXT,
    confirmed_at TIMESTAMPTZ,
    confirmed_by TEXT,
    interrupted_at TIMESTAMPTZ,
    interrupted_days_used INT,
    interrupted_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. إنشاء جدول سجل تدقيق الإجازات (Leave Audit Logs)
CREATE TABLE IF NOT EXISTS public.leave_audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    request_id TEXT NOT NULL REFERENCES public.leave_requests(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    actor_name TEXT NOT NULL,
    actor_rank TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    actor_role_ar TEXT NOT NULL,
    status TEXT NOT NULL,
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. تفعيل حماية أمان مستوى الصفوف (Row Level Security - RLS)
ALTER TABLE public.branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.personnel ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leave_audit_logs ENABLE ROW LEVEL SECURITY;

-- 9. سياسات الوصول (RLS Policies) لتسهيل القراءة والتحديث
CREATE POLICY "Public & Auth Read branches" ON public.branches FOR SELECT USING (true);
CREATE POLICY "Public & Auth Read sections" ON public.sections FOR SELECT USING (true);
CREATE POLICY "Public & Auth Read profiles" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "Public & Auth Read personnel" ON public.personnel FOR SELECT USING (true);
CREATE POLICY "Public & Auth Read leave_requests" ON public.leave_requests FOR SELECT USING (true);
CREATE POLICY "Public & Auth Read leave_audit_logs" ON public.leave_audit_logs FOR SELECT USING (true);

CREATE POLICY "Enable All for authenticated and anon" ON public.branches FOR ALL USING (true);
CREATE POLICY "Enable All for sections" ON public.sections FOR ALL USING (true);
CREATE POLICY "Enable All for personnel" ON public.personnel FOR ALL USING (true);
CREATE POLICY "Enable All for leave_requests" ON public.leave_requests FOR ALL USING (true);
CREATE POLICY "Enable All for leave_audit_logs" ON public.leave_audit_logs FOR ALL USING (true);

-- 10. البيانات التأسيسية الأولية (Initial Seed Data)
INSERT INTO public.branches (id, code, name, description) VALUES
('branch-1', 'OPS', 'فرع العمليات والتدريب', 'مسؤول عن الجاهزية والخطط التكتيكية والرماية'),
('branch-2', 'LOG', 'فرع الإمداد والتموين', 'مسؤول عن الصيانة والإعاشة والنقليات'),
('branch-3', 'ADMIN', 'فرع الإدارة والأفراد', 'مسؤول عن شؤون القوة والرواتب والسجلات'),
('branch-4', 'COMM', 'فرع الاتصالات ونظم المعلومات', 'مسؤول عن الاتصالات الميدانية والشبكات الفنية')
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.sections (id, branch_id, code, name) VALUES
('section-1', 'branch-1', 'OPS-1', 'قسم الخطط والعمليات'),
('section-2', 'branch-1', 'OPS-2', 'قسم التدريب والرماية'),
('section-3', 'branch-2', 'LOG-1', 'قسم النقليات والمحروقات'),
('section-4', 'branch-2', 'LOG-2', 'قسم الصيانة والإدامة'),
('section-5', 'branch-3', 'ADMIN-1', 'قسم شؤون الأفراد'),
('section-6', 'branch-3', 'ADMIN-2', 'قسم السجلات والأرشيف'),
('section-7', 'branch-4', 'COMM-1', 'قسم الاتصالات اللاسلكية'),
('section-8', 'branch-4', 'COMM-2', 'قسم الشبكات والدعم الفني')
ON CONFLICT (id) DO NOTHING;
`;
