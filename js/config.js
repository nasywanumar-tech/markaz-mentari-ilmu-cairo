/**
 * CONFIG.JS - Application Configuration, Single Admin Policy & Security Utilities
 * Markaz Mentari Ilmu Cairo (Republik Arab Mesir)
 *
 * Ubah APP_ENV menjadi:
 *   - 'production' : Mode live/production. Menyembunyikan panel 1-Click Demo Login,
 *                    tombol Ganti Cepat peran di topbar, dan petunjuk password demo.
 *   - 'demo'       : Mode simulasi/UAT. Menampilkan fitur demo untuk pengujian cepat RBAC.
 */

const APP_CONFIG = {
  APP_ENV: 'production', // 'production' | 'demo'
  APP_NAME: 'Sistem Informasi Mutabaah, Bimbel, & Tahfizh',
  INSTITUTION_NAME: 'Markaz Mentari Ilmu Cairo',
  INSTITUTION_ARABIC: 'مَرْكَزُ مَنَارَاتِ العِلْمِ - القَاهِرَة',
  INSTITUTION_COUNTRY_ARABIC: 'جُمْهُورِيَّةُ مِصْرَ العَرَبِيَّةِ',
  INSTITUTION_ADDRESS: 'Hay Sabi & Hay Asyir, Nasr City, Cairo - Republik Arab Mesir',
  INSTITUTION_TAGLINE: '#GrowingMinds with Islamic Value',
  TIMEZONE: 'Africa/Cairo',
  TIMEZONE_LABEL: 'CLT (Africa/Cairo)',
  VERSION: '2.1.0',

  // Strict Single Super Admin Policy
  SINGLE_ADMIN_ID: 'usr_super_admin',
  SINGLE_ADMIN_USERNAME: 'nasywan',

  LEADERSHIP: {
    superAdmin: 'Muhammad Nasywan Aulia Ilmi',
    musyrifUtama: 'Muhammad Nasywan Aulia Ilmi',
    musyrifah: 'Usth. Nur Khamidah, S.Pt.',
    musyrifSenior: 'Ust. Saihek, S.H., Lc.'
  },

  isDemoMode() {
    return this.APP_ENV === 'demo';
  },

  isProduction() {
    return this.APP_ENV === 'production';
  }
};

/**
 * Security, Timezone & Validation Utilities
 */
const SecurityUtils = {
  escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  escapeAttr(value) {
    return this.escapeHtml(value).replace(/`/g, '&#96;');
  },

  sanitizeText(value, maxLength = 500) {
    if (value === null || value === undefined) return '';
    return String(value).trim().slice(0, maxLength);
  },

  isValidIsoDate(dateStr) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
    const d = new Date(dateStr + 'T00:00:00Z');
    return !isNaN(d.getTime()) && d.toISOString().startsWith(dateStr);
  },

  getCairoIsoDate(offsetDays = 0) {
    const now = new Date();
    const target = new Date(now.getTime() - offsetDays * 86400000);
    try {
      const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone: APP_CONFIG.TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).formatToParts(target);
      const y = parts.find(p => p.type === 'year')?.value;
      const m = parts.find(p => p.type === 'month')?.value;
      const d = parts.find(p => p.type === 'day')?.value;
      if (y && m && d) return `${y}-${m}-${d}`;
    } catch (e) {
      // Fallback
    }
    return target.toISOString().split('T')[0];
  },

  formatCairoDateTime(isoString = null) {
    const dt = isoString ? new Date(isoString) : new Date();
    try {
      return dt.toLocaleString('id-ID', {
        timeZone: APP_CONFIG.TIMEZONE,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false
      }) + ' CLT';
    } catch (e) {
      return dt.toISOString();
    }
  },

  /**
   * Lightweight deterministic hash (FNV-1a 64-bit hex paired with salt) for client-side verification.
   * Catatan: Pada integrasi backend Supabase/PostgreSQL, gunakan bcrypt/Argon2 di server-side.
   */
  hashPassword(plainText, salt = 'mmic_cairo_2026') {
    const input = `${salt}:${String(plainText)}`;
    let h1 = 0x811c9dc5;
    let h2 = 0x9e3779b9;
    for (let i = 0; i < input.length; i++) {
      const ch = input.charCodeAt(i);
      h1 ^= ch;
      h1 = Math.imul(h1, 0x01000193);
      h2 ^= (ch + i);
      h2 = Math.imul(h2, 0x85ebca6b);
    }
    const hex1 = (h1 >>> 0).toString(16).padStart(8, '0');
    const hex2 = (h2 >>> 0).toString(16).padStart(8, '0');
    return `fnv1a_${hex1}${hex2}`;
  }
};

window.APP_CONFIG = APP_CONFIG;
window.SecurityUtils = SecurityUtils;
window.escapeHtml = (v) => SecurityUtils.escapeHtml(v);
