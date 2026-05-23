import React, { useState, useRef } from 'react';
import { supabase, phoneToEmail } from '@/lib/supabase';
import { sanitize } from '@/lib/formatters';
import type { CurrentUser } from '@/types';
import { EyeIcon, EyeOffIcon } from '@/components/ui/icons';

interface LoginScreenProps {
  onLogin: (user: CurrentUser) => void;
}

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [mode,      setMode]      = useState<'login' | 'register'>('login');
  const [form,      setForm]      = useState({ name: '', phone: '', password: '', confirm: '' });
  const [error,     setError]     = useState('');
  const [showPass,  setShowPass]  = useState(false);
  const [loading,   setLoading]   = useState(false);
  const [focused,   setFocused]   = useState('');

  const googleCbRef = useRef<boolean | null>(null);

  const upd = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));
  const switchMode = (m: 'login' | 'register') => {
    setMode(m); setError(''); setShowPass(false);
    setForm({ name: '', phone: '', password: '', confirm: '' });
  };

  /* ── Google Sign-In ──────────────────────────────────────────────── */
  const handleGoogleLogin = () => {
    const g = (window as unknown as Record<string, unknown>).google as {
      accounts: { id: { initialize: (o: unknown) => void; prompt: (cb: (n: { isNotDisplayed: () => boolean; isSkippedMoment: () => boolean }) => void) => void } };
    } | undefined;
    if (!g?.accounts?.id) { setError('خدمة جوجل غير متوفرة حالياً، جرب لاحقاً'); return; }

    const GOOGLE_CLIENT_ID = '999776973189-00ttff0o1jmhabhdkg08m0crbq6sm8f4.apps.googleusercontent.com';
    if (!googleCbRef.current) {
      googleCbRef.current = true;
      g.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        use_fedcm_for_prompt: true,
        callback: async ({ credential }: { credential: string }) => {
          try {
            const { data, error: authErr } = await supabase.auth.signInWithIdToken({ provider: 'google', token: credential });
            if (authErr) throw authErr;
            await new Promise(r => setTimeout(r, 800));
            const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
            const p = profile as Record<string, unknown> | null;
            onLogin({
              id: data.user.id,
              name: (p?.name as string) || data.user.user_metadata?.full_name || data.user.user_metadata?.name || 'مستخدم',
              phone: (p?.phone as string) || '',
              email: data.user.email,
              isAdmin: (p?.is_admin as boolean) || false,
              isGuest: false,
            });
          } catch (err: unknown) {
            const msg = (err as Error).message || '';
            if (msg.includes('provider') || msg.includes('not enabled') || msg.includes('Invalid')) {
              setError('Google login غير مفعّل بعد — استخدم رقم الهاتف وكلمة المرور');
            } else {
              setError('فشل تسجيل الدخول بجوجل، جرب مرة أخرى');
            }
          }
        },
      });
    }
    g.accounts.id.prompt((n) => {
      if (n.isNotDisplayed() || n.isSkippedMoment()) {
        setError('تسجيل الدخول بـ Google لم يظهر — تأكد أنك مسجل في Google أو استخدم رقم الهاتف');
      }
    });
  };

  /* ── Phone Login ─────────────────────────────────────────────────── */
  const doLogin = async () => {
    setError(''); setLoading(true);
    const phone = form.phone.trim().replace(/\s/g, '');
    if (!phone || !form.password) { setError('الرجاء إدخال رقم الهاتف وكلمة المرور'); setLoading(false); return; }
    try {
      const { data, error: authErr } = await supabase.auth.signInWithPassword({
        email: phoneToEmail(phone),
        password: form.password,
      });
      if (authErr) throw authErr;
      const { data: profile } = await supabase.from('profiles').select('*').eq('id', data.user.id).single();
      const p = profile as Record<string, unknown> | null;
      onLogin({
        id: data.user.id,
        name: (p?.name as string) || 'مستخدم',
        phone: (p?.phone as string) || phone,
        email: data.user.email,
        isAdmin: (p?.is_admin as boolean) || false,
        isGuest: false,
      });
    } catch {
      setError('رقم الهاتف أو كلمة المرور غير صحيحة');
    }
    setLoading(false);
  };

  /* ── Register ────────────────────────────────────────────────────── */
  const validPhone = (p: string) => /^[+\d][\d\s\-()]{5,18}$/.test(p) && p.replace(/\D/g, '').length >= 7;

  const doRegister = async () => {
    setError(''); setLoading(true);
    const name  = sanitize(form.name);
    const phone = form.phone.trim();
    if (!name || !phone || !form.password) { setError('الرجاء ملء جميع الحقول المطلوبة'); setLoading(false); return; }
    if (name.length < 2)             { setError('الاسم قصير جداً'); setLoading(false); return; }
    if (!validPhone(phone))           { setError('رقم الهاتف غير صحيح (مثال: 0599123456 أو +966599123456)'); setLoading(false); return; }
    if (form.password.length < 6)    { setError('كلمة المرور يجب أن تكون 6 أحرف على الأقل'); setLoading(false); return; }
    if (form.password !== form.confirm) { setError('كلمتا المرور غير متطابقتين'); setLoading(false); return; }
    try {
      const { data, error: authErr } = await supabase.auth.signUp({
        email: phoneToEmail(phone),
        password: form.password,
        options: { data: { name, phone } },
      });
      if (authErr) throw authErr;
      let profile: Record<string, unknown> | null = null;
      for (let i = 0; i < 3; i++) {
        await new Promise(r => setTimeout(r, 600));
        const { data: p } = await supabase.from('profiles').select('*').eq('id', data.user!.id).single();
        if (p) { profile = p as Record<string, unknown>; break; }
      }
      onLogin({
        id: data.user!.id,
        name: (profile?.name as string) || name,
        phone: (profile?.phone as string) || phone,
        email: data.user!.email,
        isAdmin: (profile?.is_admin as boolean) || false,
        isGuest: false,
      });
    } catch (err: unknown) {
      const msg = (err as Error).message || '';
      if (msg.includes('already registered') || msg.includes('already been registered') || msg.includes('User already registered')) {
        setMode('login');
        setForm(f => ({ name: '', phone: f.phone, password: '', confirm: '' }));
        setError('✅ رقم الهاتف مسجل مسبقاً — أدخل كلمة المرور لتسجيل الدخول');
      } else {
        setError(msg || 'حدث خطأ، حاول مرة أخرى');
      }
    }
    setLoading(false);
  };

  /* ── Styles ──────────────────────────────────────────────────────── */
  const inp = (name: string, extra: React.CSSProperties = {}): React.CSSProperties => ({
    width: '100%', padding: '13px 16px', borderRadius: 10,
    border: focused === name ? '2px solid #08a6cb' : '1.5px solid #d1d5db',
    background: '#fff', color: '#1a1a1a', fontSize: 15, outline: 'none',
    fontFamily: 'Almarai,sans-serif', boxSizing: 'border-box',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxShadow: focused === name ? '0 0 0 3px rgba(8,166,203,0.12)' : 'none',
    ...extra,
  });

  return (
    <div style={{ minHeight: '100vh', background: 'linear-gradient(145deg, #f7faef 0%, #eaf6fb 60%, #f0faf4 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px 16px', fontFamily: 'Almarai,sans-serif', position: 'relative', overflow: 'hidden', direction: 'rtl' }}>
      {/* Background decorations */}
      <div style={{ position: 'absolute', top: -100, right: -100, width: 360, height: 360, borderRadius: '50%', background: 'radial-gradient(circle, rgba(8,166,203,0.1) 0%, transparent 70%)', pointerEvents: 'none' }}/>
      <div style={{ position: 'absolute', bottom: -80, left: -80, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(150,203,63,0.12) 0%, transparent 70%)', pointerEvents: 'none' }}/>
      <div style={{ position: 'absolute', top: '40%', left: '5%', width: 12, height: 12, borderRadius: '50%', background: 'rgba(150,203,63,0.3)', pointerEvents: 'none' }}/>
      <div style={{ position: 'absolute', top: '20%', right: '8%', width: 8, height: 8, borderRadius: '50%', background: 'rgba(8,166,203,0.25)', pointerEvents: 'none' }}/>

      <div style={{ width: '100%', maxWidth: 440, position: 'relative', zIndex: 1 }}>
        <div style={{ background: '#fff', borderRadius: 20, overflow: 'hidden', boxShadow: '0 20px 60px rgba(8,166,203,0.12), 0 4px 20px rgba(0,0,0,0.06)' }}>

          {/* Top accent strip */}
          <div style={{ height: 5, background: 'linear-gradient(90deg, #08a6cb 0%, #96cb3f 100%)' }}/>

          {/* Logo */}
          <div style={{ textAlign: 'center', padding: '32px 32px 20px' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: 72, height: 72, borderRadius: 20, background: 'linear-gradient(135deg, rgba(8,166,203,0.08) 0%, rgba(150,203,63,0.08) 100%)', marginBottom: 14, border: '1.5px solid rgba(8,166,203,0.12)' }}>
              <img src="logo.png?v=3" alt="Top Quality" style={{ width: 52, height: 52, objectFit: 'contain' }}/>
            </div>
            <h1 style={{ fontSize: 20, fontWeight: 900, color: '#1a1a1a', margin: '0 0 4px', fontFamily: "'Cairo',sans-serif", letterSpacing: '-0.3px' }}>توب كواليتي سوبر ماركت</h1>
            <p style={{ color: '#94a3b8', fontSize: 12, margin: 0, fontFamily: "'Cairo',sans-serif" }}>جودة تستحق الثقة | Quality You Can Trust</p>
          </div>

          {/* Tabs */}
          <div style={{ padding: '0 28px', marginBottom: 8 }}>
            <div style={{ display: 'flex', background: '#f8fafc', borderRadius: 12, padding: 4, gap: 3, border: '1px solid #e5e7eb' }}>
              {([['login', 'تسجيل الدخول'], ['register', 'حساب جديد']] as [string, string][]).map(([m, label]) => (
                <button key={m} onClick={() => switchMode(m as 'login' | 'register')}
                  style={{ flex: 1, padding: '10px 0', border: 'none', borderRadius: 9, fontWeight: 700, fontSize: 14, cursor: 'pointer', fontFamily: 'Almarai,sans-serif', transition: 'all 0.22s', background: mode === m ? 'linear-gradient(135deg, #08a6cb 0%, #0b8aaa 100%)' : 'transparent', color: mode === m ? '#fff' : '#94a3b8', boxShadow: mode === m ? '0 3px 12px rgba(8,166,203,0.35)' : 'none' }}>
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Fields */}
          <div style={{ padding: '16px 28px 8px', display: 'flex', flexDirection: 'column', gap: 14 }}>
            {mode === 'register' && (
              <div>
                <label style={{ fontSize: 13, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>الاسم الكامل *</label>
                <input value={form.name} onChange={e => upd('name', e.target.value)}
                  onFocus={() => setFocused('name')} onBlur={() => setFocused('')}
                  placeholder="أدخل اسمك الكامل" style={inp('name')}/>
              </div>
            )}
            <div>
              <label style={{ fontSize: 13, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>رقم الهاتف *</label>
              <input value={form.phone} onChange={e => upd('phone', e.target.value)}
                onFocus={() => setFocused('phone')} onBlur={() => setFocused('')}
                placeholder="0599123456 أو +966599123456" dir="ltr" style={inp('phone', { textAlign: 'right' })}
                onKeyDown={e => mode === 'login' && e.key === 'Enter' && doLogin()}/>
            </div>
            <div>
              <label style={{ fontSize: 13, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>كلمة المرور *</label>
              <div style={{ position: 'relative' }}>
                <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => upd('password', e.target.value)}
                  onFocus={() => setFocused('pass')} onBlur={() => setFocused('')}
                  placeholder="••••••••" style={inp('pass', { paddingLeft: 44 })}
                  onKeyDown={e => e.key === 'Enter' && (mode === 'login' ? doLogin() : doRegister())}/>
                <button onClick={() => setShowPass(v => !v)} aria-label={showPass ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 1 }}>
                  {showPass ? <EyeOffIcon size={18} color="#94a3b8"/> : <EyeIcon size={18} color="#94a3b8"/>}
                </button>
              </div>
            </div>
            {mode === 'register' && (
              <div>
                <label style={{ fontSize: 13, fontWeight: 700, color: '#374151', display: 'block', marginBottom: 6 }}>تأكيد كلمة المرور *</label>
                <input type="password" value={form.confirm} onChange={e => upd('confirm', e.target.value)}
                  onFocus={() => setFocused('confirm')} onBlur={() => setFocused('')}
                  placeholder="••••••••" style={inp('confirm')} onKeyDown={e => e.key === 'Enter' && doRegister()}/>
                {form.confirm && form.confirm !== form.password && (
                  <div style={{ fontSize: 12, color: '#ef4444', marginTop: 5, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span>⚠</span> كلمتا المرور غير متطابقتين
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div style={{ margin: '4px 28px 0', background: error.startsWith('✅') ? '#f0fdf4' : '#fef2f2', border: `1.5px solid ${error.startsWith('✅') ? '#86efac' : '#fca5a5'}`, borderRadius: 10, padding: '10px 14px', color: error.startsWith('✅') ? '#16a34a' : '#dc2626', fontSize: 13, fontWeight: 600 }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <div style={{ padding: '20px 28px 10px' }}>
            <button onClick={mode === 'login' ? doLogin : doRegister} disabled={loading}
              style={{ width: '100%', padding: '14px', borderRadius: 10, border: 'none', background: loading ? '#94a3b8' : 'linear-gradient(135deg, #08a6cb 0%, #0b8aaa 100%)', color: '#fff', fontSize: 15, fontWeight: 800, cursor: loading ? 'not-allowed' : 'pointer', fontFamily: "'Cairo',sans-serif", boxShadow: loading ? 'none' : '0 6px 20px rgba(8,166,203,0.38)', transition: 'all 0.2s', opacity: loading ? 0.8 : 1 }}
              onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = 'linear-gradient(135deg, #158fa6 0%, #0a7a94 100%)'; e.currentTarget.style.transform = 'translateY(-1px)'; } }}
              onMouseLeave={e => { if (!loading) { e.currentTarget.style.background = 'linear-gradient(135deg, #08a6cb 0%, #0b8aaa 100%)'; e.currentTarget.style.transform = ''; } }}>
              {loading ? '⏳ جاري التحقق...' : mode === 'login' ? '← تسجيل الدخول' : '← إنشاء حساب جديد'}
            </button>
          </div>

          {/* Divider */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, margin: '4px 28px 14px' }}>
            <div style={{ flex: 1, height: 1, background: '#e5e7eb' }}/>
            <span style={{ fontSize: 12, color: '#9ca3af', whiteSpace: 'nowrap', padding: '0 4px' }}>أو تابع بـ</span>
            <div style={{ flex: 1, height: 1, background: '#e5e7eb' }}/>
          </div>

          {/* Google */}
          <div style={{ padding: '0 28px 10px' }}>
            <button onClick={handleGoogleLogin}
              style={{ width: '100%', padding: '12px', borderRadius: 10, border: '1.5px solid #e5e7eb', background: '#fff', color: '#374151', fontSize: 14, fontWeight: 700, cursor: 'pointer', fontFamily: 'Almarai,sans-serif', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, transition: 'all 0.2s', boxShadow: '0 1px 4px rgba(0,0,0,0.06)' }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.1)'; e.currentTarget.style.borderColor = '#d1d5db'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 1px 4px rgba(0,0,0,0.06)'; e.currentTarget.style.borderColor = '#e5e7eb'; }}>
              <svg width="18" height="18" viewBox="0 0 48 48">
                <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
                <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
                <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
                <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.36-8.16 2.36-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              </svg>
              متابعة مع Google
            </button>
          </div>

          {/* Guest */}
          <div style={{ padding: '0 28px 28px' }}>
            <button
              onClick={() => onLogin({ id: `guest_${Math.random().toString(36).slice(2, 9)}`, name: 'ضيف', phone: '', isAdmin: false, isGuest: true })}
              className="tq-btn-press"
              style={{ width: '100%', padding: '12px', borderRadius: 10, border: '1.5px dashed #d1d5db', background: 'transparent', color: '#6b7280', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'Almarai,sans-serif', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#08a6cb'; e.currentTarget.style.color = '#08a6cb'; e.currentTarget.style.background = 'rgba(8,166,203,0.04)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#d1d5db'; e.currentTarget.style.color = '#6b7280'; e.currentTarget.style.background = 'transparent'; }}>
              👤 تصفّح كضيف بدون تسجيل
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: 16, fontSize: 11, color: '#94a3b8', direction: 'ltr' }}>
          Top Quality Super Market · v2.0 · {new Date().getFullYear()}
        </p>
      </div>
    </div>
  );
}
