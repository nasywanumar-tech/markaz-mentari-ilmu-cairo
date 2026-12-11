/**
 * AUTH.JS - Strict Single Super Admin RBAC, Session & Audit Logging
 * Markaz Mentari Ilmu Cairo (Mesir)
 *
 * Kebijakan:
 * - HANYA ada SATU akun dengan role 'admin' (Muhammad Nasywan Aulia Ilmi / username: nasywan).
 * - Tidak boleh ada akun admin kedua atau eskalasi role menjadi admin dari UI.
 * - Pada mode production (APP_ENV === 'production'), seluruh 1-click demo & password '123' dinonaktifkan.
 */

const AUTH_STORAGE_KEY = 'mmic_auth_session_cairo_v5';

// PRESET DEMO ACCOUNTS (Hanya aktif apabila APP_CONFIG.APP_ENV === 'demo')
const DEMO_ACCOUNTS = [
  // 1. SATU-SATUNYA SUPER ADMIN (Musyrif Utama)
  {
    id: 'usr_super_admin',
    userId: 'usr_super_admin',
    username: 'nasywan',
    aliases: ['nashwan', 'nasywan'],
    name: 'Muhammad Nasywan Aulia Ilmi',
    role: 'admin',
    roleLabel: 'Super Admin (Musyrif Utama)',
    badgeClass: 'bg-[#e8f5ed] text-[#163b2f] border-[#b7dfc8]',
    avatar: 'MN',
    title: 'Single Super Admin & Musyrif Utama Markaz Mentari Ilmu Cairo',
    description: 'Kontrol Penuh: CRUD Santri, Pengajar, Jadwal, Parameter Sistem, Validasi 22 Poin, & Audit Log'
  },

  // 2. Pengajar Bimbel & Pembina Tahfizh (Role: 'pengajar', BUKAN admin)
  {
    id: 'peng_1',
    userId: 'usr_peng_1',
    username: 'azhari',
    nip: 'PEG-01',
    name: 'Ust. Azhari Novrizal Pane, Lc',
    role: 'pengajar',
    roleLabel: 'Pengajar Bimbel',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
    avatar: 'AP',
    maddah: 'Fiqih, Nahwu Sharaf, DK',
    mustawa: 'Tsanawy 3',
    description: 'Presensi Harian Pengajar & Santri per Maddah/Mustawa'
  },
  {
    id: 'peng_11',
    userId: 'usr_peng_11',
    username: 'nurkhamidah',
    aliases: ['nurhamidah', 'khamidah'],
    nip: 'PEG-11',
    name: 'Usth. Nur Khamidah, S.Pt.',
    role: 'pengajar',
    roleLabel: 'Pembina Putri & Penguji Tahfizh',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
    avatar: 'NK',
    maddah: 'Tahfizh & Pembinaan Putri',
    mustawa: 'Kullu Tullab',
    description: 'Input Setoran Tahfizh, Presensi & Pembinaan Markaz Putri'
  },
  {
    id: 'peng_10',
    userId: 'usr_peng_10',
    username: 'saihek',
    aliases: ['saekh'],
    nip: 'PEG-10',
    name: 'Ust. Saihek, S.H., Lc.',
    role: 'pengajar',
    roleLabel: 'Penguji Tahfizh & Pembina',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
    avatar: 'US',
    maddah: 'Tahfizh & Pembinaan',
    mustawa: 'Kullu Tullab',
    description: 'Pengujian Tahfizh & Presensi Halaqah Al-Qur\'an'
  },
  {
    id: 'peng_5',
    userId: 'usr_peng_5',
    username: 'ibrahim',
    nip: 'PEG-05',
    name: 'Syaikh Ibrahim',
    role: 'pengajar',
    roleLabel: 'Syaikh / Pengajar Al-Qur\'an',
    badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
    avatar: 'SI',
    maddah: 'Al-Qur\'an',
    mustawa: 'Kullu Tullab',
    description: 'Talaqqi Tahfizh & Presensi Al-Qur\'an Kullu Tullab'
  },

  // 3. Santri Sampel
  {
    id: 'san_4',
    userId: 'usr_san_4',
    username: 'dhiwa',
    nis: 'MMIC-04',
    name: 'Dhiwa Aisyah Ahmad',
    role: 'santri',
    roleLabel: 'Santri (User / Viewer)',
    badgeClass: 'bg-[#fff2eb] text-[#ff5e14] border-[#ffd0b8]',
    avatar: 'DA',
    mustawa: 'Tsanawy 2',
    description: 'Laporan Mandiri: Checklist 22 Mutabaah, Status Sanksi HP, & Progres 30 Juz'
  },
  {
    id: 'san_3',
    userId: 'usr_san_3',
    username: 'haikal',
    nis: 'MMIC-03',
    name: 'Ahmad Haikal Alfaruq (Baru)',
    role: 'santri',
    roleLabel: 'Santri Baru (Viewer)',
    badgeClass: 'bg-[#fff2eb] text-[#ff5e14] border-[#ffd0b8]',
    avatar: 'AH',
    mustawa: 'Tsanawy 2',
    description: 'Laporan Mandiri: Checklist 22 Mutabaah Santri Baru & Capaian Hafalan'
  },
  {
    id: 'san_16',
    userId: 'usr_san_16',
    username: 'usamah',
    nis: 'MMIC-16',
    name: 'Muhammad Usamah Ayyash Syihabuddin',
    role: 'santri',
    roleLabel: 'Santri (User / Viewer)',
    badgeClass: 'bg-[#fff2eb] text-[#ff5e14] border-[#ffd0b8]',
    avatar: 'MU',
    mustawa: 'Tsanawy 3',
    description: 'Laporan Mandiri: Capaian Hafalan 22 Juz & Mutabaah'
  }
];

class AuthService {
  constructor() {
    this.currentUser = null;
    this.init();
  }

  init() {
    const saved = localStorage.getItem(AUTH_STORAGE_KEY);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Validasi ulang aturan Strict Single Super Admin terhadap sesi tersimpan
        if (parsed && parsed.role === 'admin' && parsed.id !== window.APP_CONFIG.SINGLE_ADMIN_ID) {
          this.currentUser = null;
          localStorage.removeItem(AUTH_STORAGE_KEY);
        } else {
          this.currentUser = parsed;
        }
      } catch (e) {
        this.currentUser = null;
      }
    }
  }

  saveSession() {
    if (this.currentUser) {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(this.currentUser));
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }

  isAuthenticated() {
    return this.currentUser !== null;
  }

  getCurrentUser() {
    return this.currentUser;
  }

  resolveAccount(cleanId) {
    // 1. Check in DEMO_ACCOUNTS (username, aliases, nis, nip, or name)
    const matched = DEMO_ACCOUNTS.find(acc =>
      acc.username.toLowerCase() === cleanId ||
      (acc.aliases && acc.aliases.includes(cleanId)) ||
      (acc.nis && acc.nis.toLowerCase() === cleanId) ||
      (acc.nip && acc.nip.toLowerCase() === cleanId) ||
      acc.name.toLowerCase().includes(cleanId)
    );
    if (matched) {
      // Pastikan hanya SINGLE_ADMIN_ID yang bisa berstatus admin
      if (matched.role === 'admin' && matched.id !== window.APP_CONFIG.SINGLE_ADMIN_ID) {
        return { account: { ...matched, role: 'pengajar', roleLabel: 'Pengajar Bimbel' } };
      }
      return { account: { ...matched } };
    }

    // 2. Check dynamic Pengajar list (termasuk Nasywan diarahkan ke akun Super Admin tunggal)
    if (window.store) {
      const pengajarList = window.store.getPengajar(true);
      const p = pengajarList.find(pg =>
        pg.name.toLowerCase().includes(cleanId) ||
        (pg.nip && pg.nip.toLowerCase() === cleanId)
      );
      if (p) {
        if (p.userId === window.APP_CONFIG.SINGLE_ADMIN_ID) {
          return { account: { ...DEMO_ACCOUNTS[0] } };
        }
        return {
          account: {
            id: p.id,
            userId: p.userId || ('usr_' + p.id),
            username: (p.nip || 'pengajar').toLowerCase(),
            nip: p.nip,
            name: p.name,
            role: 'pengajar',
            roleLabel: 'Pengajar Bimbel',
            badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
            avatar: p.name.substring(0, 2).toUpperCase(),
            maddah: p.maddah,
            mustawa: p.mustawa,
            isActive: p.isActive !== false,
            description: 'Presensi Harian Pengajar & Santri per Maddah/Mustawa'
          }
        };
      }

      // 3. Check dynamic Santri list
      const santriList = window.store.getSantri(true);
      const s = santriList.find(st =>
        st.nis.toLowerCase() === cleanId ||
        st.name.toLowerCase().includes(cleanId) ||
        st.name.toLowerCase().replace(/[^a-z]/g, '').includes(cleanId.replace(/[^a-z]/g, ''))
      );
      if (s) {
        return {
          account: {
            id: s.id,
            userId: s.userId || ('usr_' + s.id),
            username: s.nis.toLowerCase(),
            name: s.name + (s.isNew ? ' (Baru)' : ''),
            nis: s.nis,
            role: 'santri',
            roleLabel: s.isNew ? 'Santri Baru (Viewer)' : 'Santri (User / Viewer)',
            badgeClass: 'bg-[#fff2eb] text-[#ff5e14] border-[#ffd0b8]',
            avatar: s.avatar || 'ST',
            mustawa: s.mustawa,
            isActive: s.isActive !== false,
            description: 'Laporan Mandiri: Checklist 22 Mutabaah, Status Sanksi HP, & Hafalan'
          }
        };
      }
    }

    return null;
  }

  findDbUser(account) {
    const users = window.store ? window.store.getUsers() : [];
    const targetUserId = account.userId || account.id;
    return users.find(u =>
      u.id === targetUserId ||
      u.username.toLowerCase() === (account.username || '').toLowerCase()
    );
  }

  verifyPasswordForAccount(account, plainPass) {
    const isDemo = window.APP_CONFIG && window.APP_CONFIG.isDemoMode();
    if (isDemo && plainPass === '123') {
      return true;
    }

    const dbUser = this.findDbUser(account);
    const inputHash = window.SecurityUtils.hashPassword(plainPass);
    if (dbUser && dbUser.isActive !== false && dbUser.passwordHash === inputHash) {
      return true;
    }

    return false;
  }

  login(identifier, password) {
    const cleanId = window.SecurityUtils.sanitizeText(identifier, 100).toLowerCase();
    const cleanPass = String(password || '').trim();

    if (!cleanId) {
      return { success: false, message: 'Harap masukkan Username, NIS/NIP, atau Nama akun!' };
    }
    if (!cleanPass || cleanPass.length < 3) {
      return { success: false, message: 'Harap masukkan Password yang valid!' };
    }

    const resolved = this.resolveAccount(cleanId);
    if (!resolved) {
      return {
        success: false,
        message: 'Akun tidak ditemukan. Periksa kembali Username, NIS/NIP, atau Nama akun antum.'
      };
    }

    const { account } = resolved;
    const dbUser = this.findDbUser(account);
    if (account.isActive === false || (dbUser && dbUser.isActive === false)) {
      return {
        success: false,
        message: 'Akun ini sedang dinonaktifkan oleh Super Admin. Hubungi Muhammad Nasywan Aulia Ilmi.'
      };
    }

    if (!this.verifyPasswordForAccount(account, cleanPass)) {
      const isDemo = window.APP_CONFIG && window.APP_CONFIG.isDemoMode();
      return {
        success: false,
        message: isDemo
          ? 'Password salah! (Mode Demo: gunakan password "123" atau password akun resmi)'
          : 'Username atau Password salah! Silakan hubungi Super Admin jika lupa kata sandi.'
      };
    }

    // Strict Single Admin enforcement
    if (account.role === 'admin' && account.id !== window.APP_CONFIG.SINGLE_ADMIN_ID) {
      return {
        success: false,
        message: 'Ditolak: Sistem hanya mengizinkan satu akun Super Admin.'
      };
    }

    this.currentUser = account;
    this.saveSession();

    if (window.store) {
      window.store.addAuditLog({
        actor: account,
        actionType: 'LOGIN',
        entityType: 'auth',
        entityId: account.id,
        summary: `Login berhasil: ${account.name} (${account.roleLabel})`,
        oldData: null,
        newData: { role: account.role, username: account.username }
      });
    }

    window.dispatchEvent(new CustomEvent('auth:changed', { detail: this.currentUser }));
    return { success: true, user: this.currentUser };
  }

  loginAsPreset(accountUsername, customSantriId = null) {
    if (!window.APP_CONFIG || !window.APP_CONFIG.isDemoMode()) {
      console.warn('[Auth] Akses 1-Click Demo Login dinonaktifkan pada mode production.');
      return false;
    }

    if (customSantriId && window.store) {
      const s = window.store.getSantriById(customSantriId);
      if (s && s.isActive !== false) {
        this.currentUser = {
          id: s.id,
          userId: s.userId || ('usr_' + s.id),
          username: s.nis.toLowerCase(),
          name: s.name + (s.isNew ? ' (Baru)' : ''),
          nis: s.nis,
          role: 'santri',
          roleLabel: s.isNew ? 'Santri Baru (Viewer)' : 'Santri (User / Viewer)',
          badgeClass: 'bg-[#fff2eb] text-[#ff5e14] border-[#ffd0b8]',
          avatar: s.avatar || 'ST',
          mustawa: s.mustawa,
          description: 'Laporan Mandiri: Checklist 22 Mutabaah, Status Sanksi HP, & Hafalan'
        };
        this.saveSession();
        window.store.addAuditLog({
          actor: this.currentUser,
          actionType: 'LOGIN',
          entityType: 'auth',
          entityId: this.currentUser.id,
          summary: `Demo login: ${this.currentUser.name}`,
          oldData: null,
          newData: { role: 'santri' }
        });
        window.dispatchEvent(new CustomEvent('auth:changed', { detail: this.currentUser }));
        return true;
      }
    }

    const matched = DEMO_ACCOUNTS.find(acc => acc.username === accountUsername);
    if (matched) {
      this.currentUser = { ...matched };
      this.saveSession();
      if (window.store) {
        window.store.addAuditLog({
          actor: this.currentUser,
          actionType: 'LOGIN',
          entityType: 'auth',
          entityId: this.currentUser.id,
          summary: `Demo login: ${this.currentUser.name} (${this.currentUser.roleLabel})`,
          oldData: null,
          newData: { role: this.currentUser.role }
        });
      }
      window.dispatchEvent(new CustomEvent('auth:changed', { detail: this.currentUser }));
      return true;
    }
    return false;
  }

  logout() {
    const prevUser = this.currentUser;
    if (prevUser && window.store) {
      window.store.addAuditLog({
        actor: prevUser,
        actionType: 'LOGOUT',
        entityType: 'auth',
        entityId: prevUser.id,
        summary: `Logout dari sistem: ${prevUser.name}`,
        oldData: { role: prevUser.role },
        newData: null
      });
    }
    this.currentUser = null;
    this.saveSession();
    window.dispatchEvent(new CustomEvent('auth:logged_out'));
  }

  switchRole(role, customSantriId = null) {
    if (!window.APP_CONFIG || !window.APP_CONFIG.isDemoMode()) {
      return false;
    }
    if (role === 'admin') {
      return this.loginAsPreset('nasywan');
    } else if (role === 'pengajar' || role === 'guru') {
      return this.loginAsPreset('azhari');
    } else if (role === 'santri') {
      if (customSantriId) {
        return this.loginAsPreset(null, customSantriId);
      }
      return this.loginAsPreset('dhiwa');
    }
    return false;
  }

  getDemoAccounts() {
    return window.APP_CONFIG && window.APP_CONFIG.isDemoMode() ? DEMO_ACCOUNTS : [];
  }

  isAdmin() {
    return !!(
      this.currentUser &&
      this.currentUser.role === 'admin' &&
      this.currentUser.id === window.APP_CONFIG.SINGLE_ADMIN_ID
    );
  }

  isSuperAdmin() {
    return this.isAdmin();
  }

  isPengajar() {
    return !!(this.currentUser && (this.currentUser.role === 'pengajar' || this.currentUser.role === 'guru'));
  }

  isGuru() {
    return this.isPengajar();
  }

  isSantri() {
    return !!(this.currentUser && this.currentUser.role === 'santri');
  }

  canManageData() {
    return this.isAdmin();
  }

  canInputBimbel() {
    return this.isAdmin() || this.isPengajar();
  }

  canValidateMutabaah() {
    return this.isAdmin();
  }

  canConfigureSettings() {
    return this.isAdmin();
  }

  canViewAuditLogs() {
    return this.isAdmin();
  }
}

window.auth = new AuthService();
window.DEMO_ACCOUNTS = DEMO_ACCOUNTS;
