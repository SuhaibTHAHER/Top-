import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL  = 'https://guelevqaivugywaabiys.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd1ZWxldnFhaXZ1Z3l3YWFiaXlzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzg5NDYxMDIsImV4cCI6MjA5NDUyMjEwMn0.4V51BNOKnyqMvoHqrRg3Bejhii2l3BdsDu_sO6VHHkY';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON, {
  auth: {
    storageKey: 'sb-guelevqaivugywaabiys-auth-token',
    flowType:   'implicit',
    // disable the built-in lock (single-tab app)
    lock: <R,>(_name: string, _timeout: number, fn: () => Promise<R>): Promise<R> => {
      return fn();
    },
  },
});

// ── Auth helpers ─────────────────────────────────────────────────────────────

/**
 * Normalise any Palestinian phone format → 970XXXXXXXXX + @topq.app
 * Used as the fake-email strategy so Supabase auth needs no SMS.
 */
export function phoneToEmail(phone: string): string {
  if (!phone) return '';
  if (phone === 'admin') return 'admin@topquality.app';
  const digits = phone.replace(/\D/g, '');
  let normalized = digits;
  if      (digits.startsWith('970'))   normalized = digits;
  else if (digits.startsWith('00970')) normalized = digits.slice(2);
  else if (digits.startsWith('0'))     normalized = '970' + digits.slice(1);
  else                                  normalized = '970' + digits;
  return normalized + '@topq.app';
}
