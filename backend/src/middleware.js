import { supabaseFor } from './supabase.js';

export async function requireAuth(req, res, next) {
  try {
    const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
    if (!token) return res.status(401).json({ error: 'يجب تسجيل الدخول أولاً' });
    const supabase = supabaseFor(token);
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) return res.status(401).json({ error: 'جلسة الدخول غير صالحة' });
    const { data: profile, error: profileError } = await supabase.from('profiles').select('id,full_name,role,is_active').eq('id', user.id).single();
    if (profileError || !profile || !profile.is_active) return res.status(403).json({ error: 'الحساب غير مفعل' });
    req.user = user;
    req.profile = profile;
    req.supabase = supabase;
    next();
  } catch (e) { next(e); }
}

export function requireOwner(req, res, next) {
  if (req.profile?.role !== 'owner') return res.status(403).json({ error: 'هذه الصلاحية للمالك فقط' });
  next();
}
