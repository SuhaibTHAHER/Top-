// ─── Currency ─────────────────────────────────────────────────────────────────
export const fmt = (n: number): string =>
  `₪${Number(n).toFixed(2)}`;

// ─── Date ─────────────────────────────────────────────────────────────────────
export const fmtDate = (iso: string): string => {
  try {
    return new Date(iso).toLocaleDateString('ar-PS', {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  } catch {
    return iso;
  }
};

export const fmtTime = (iso: string): string => {
  try {
    return new Date(iso).toLocaleTimeString('ar-PS', {
      hour: '2-digit', minute: '2-digit',
    });
  } catch {
    return '';
  }
};

// ─── Text helpers ─────────────────────────────────────────────────────────────

/** Strip HTML tags and dangerous chars from user-supplied strings */
export function sanitize(str: unknown): string {
  if (typeof str !== 'string') return '';
  return str
    .replace(/\0/g, '')
    .replace(/<[^>]*>/g, '')
    .replace(/[<>"'`]/g, '')
    .replace(/javascript\s*:/gi, '')
    .replace(/on\w+\s*=/gi, '')
    .trim()
    .slice(0, 200);
}

/** Normalise Arabic text for fuzzy matching */
export const normalizeAr = (s: string): string =>
  (s || '')
    .replace(/[ً-ٟ]/g, '')
    .replace(/[أإآا]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .toLowerCase()
    .trim();

// ─── LocalStorage ─────────────────────────────────────────────────────────────
export function lsGet<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function lsSet(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      // Fallback: strip large base64 images
      const light = (Array.isArray(value) ? value : []).map((p: Record<string, unknown>) => ({
        ...p,
        image: typeof p.image === 'string' && p.image.startsWith('data:') && p.image.length > 50_000
          ? null
          : p.image,
      }));
      try { localStorage.setItem(key, JSON.stringify(light)); } catch { /* ignore */ }
    }
  }
}

// ─── Misc ─────────────────────────────────────────────────────────────────────
export const clamp = (v: number, min: number, max: number): number =>
  Math.min(Math.max(v, min), max);

export const sleep = (ms: number): Promise<void> =>
  new Promise(resolve => setTimeout(resolve, ms));
