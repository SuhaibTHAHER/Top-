import React, { useState, useEffect, Component } from 'react';
import type { ErrorInfo } from 'react';
import { supabase } from '@/lib/supabase';
import type { CurrentUser } from '@/types';
import { LoginScreen } from '@/components/auth/LoginScreen';
import { ShopApp } from '@/pages/StorePage';

// ─── Error Boundary ───────────────────────────────────────────────────────────
interface ErrorState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends Component<{ children: React.ReactNode }, ErrorState> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[TopQuality]', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(160deg,#96cb3f,#08a6cb)', fontFamily: 'Almarai,sans-serif', padding: 24 }}>
        <div style={{ background: '#fff', borderRadius: 24, padding: '36px 28px', maxWidth: 420, width: '100%', textAlign: 'center', boxShadow: '0 24px 60px rgba(0,0,0,0.18)' }}>
          <div style={{ fontSize: 52, marginBottom: 16 }}>⚠️</div>
          <h2 style={{ fontSize: 20, fontWeight: 900, color: '#2d3436', marginBottom: 10 }}>حدث خطأ غير متوقع</h2>
          <p style={{ fontSize: 14, color: '#78909c', marginBottom: 24, lineHeight: 1.7 }}>
            نعتذر عن الإزعاج. يمكنك إعادة تحميل الصفحة لإصلاح المشكلة.
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{ background: 'linear-gradient(135deg,#96cb3f,#6ea82d)', color: '#fff', border: 'none', borderRadius: 14, padding: '13px 32px', fontFamily: 'Almarai,sans-serif', fontSize: 15, fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 16px rgba(140,198,63,0.4)' }}
          >
            🔄 إعادة تحميل الصفحة
          </button>
        </div>
      </div>
    );
  }
}

// ─── Root App ─────────────────────────────────────────────────────────────────
export default function App() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Restore session from Supabase on mount
  useEffect(() => {
    const sessionTimeout = setTimeout(() => {
      console.warn('[TopQ] Auth timeout — proceeding as guest');
      setCurrentUser({ id: 'guest', name: 'ضيف', phone: '', isAdmin: false, isGuest: true });
      setAuthLoading(false);
    }, 6000);

    supabase.auth.getSession().then(async ({ data: { session } }) => {
      clearTimeout(sessionTimeout);
      if (session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        setCurrentUser({
          id: session.user.id,
          name: (profile as Record<string, unknown>)?.name as string || session.user.user_metadata?.name || 'مستخدم',
          phone: (profile as Record<string, unknown>)?.phone as string || session.user.user_metadata?.phone || '',
          email: session.user.email,
          isAdmin: (profile as Record<string, unknown>)?.is_admin as boolean || false,
          isGuest: false,
        });
      } else {
        setCurrentUser({ id: 'guest', name: 'ضيف', phone: '', isAdmin: false, isGuest: true });
      }
      setAuthLoading(false);
    }).catch(() => {
      clearTimeout(sessionTimeout);
      setCurrentUser({ id: 'guest', name: 'ضيف', phone: '', isAdmin: false, isGuest: true });
      setAuthLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_OUT') {
        setCurrentUser(null);
      } else if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') && session?.user) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', session.user.id)
          .single();
        setCurrentUser(prev =>
          prev
            ? { ...prev, isAdmin: (profile as Record<string, unknown>)?.is_admin as boolean || prev.isAdmin }
            : null,
        );
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Hide splash loader once auth check resolves
  useEffect(() => {
    if (!authLoading) {
      const loader = document.getElementById('app-loader');
      if (loader) {
        loader.style.opacity = '0';
        setTimeout(() => { if (loader) loader.style.display = 'none'; }, 420);
      }
    }
  }, [authLoading]);

  if (authLoading) return null; // Splash still visible

  // Not logged in → show login
  if (!currentUser) {
    return (
      <ErrorBoundary>
        <LoginScreen onLogin={user => setCurrentUser(user)} />
      </ErrorBoundary>
    );
  }

  // Guest or authenticated → show main app
  if (currentUser.isGuest) {
    return (
      <ErrorBoundary>
        <ShopApp
          currentUser={currentUser}
          onLogout={() => setCurrentUser(null)}
          onGoToLogin={() => {
            setCurrentUser(null);
          }}
        />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <ShopApp
        currentUser={currentUser}
        onLogout={async () => {
          await supabase.auth.signOut();
          setCurrentUser(null);
        }}
        onGoToLogin={() => setCurrentUser(null)}
      />
    </ErrorBoundary>
  );
}
