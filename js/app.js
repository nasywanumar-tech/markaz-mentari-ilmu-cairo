/**
 * APP.JS - Core Application Orchestrator, Environment Gate, Router & RBAC Controller
 * Markaz Mentari Ilmu Cairo (Mesir)
 */

class AppController {
  constructor() {
    this.currentRoute = 'dashboard';
    this.sidebarOpen = false;
  }

  init() {
    this.applyEnvironmentMode();
    this.applyDynamicSiteContent();
    this.bindEvents();

    if (window.auth && window.auth.isAuthenticated()) {
      this.showAppShell();
      this.navigateTo(this.currentRoute || 'dashboard');
    } else {
      this.showLoginScreen();
    }
  }

  /**
   * Mengatur elemen UI demo berdasarkan flag APP_CONFIG.APP_ENV ('production' vs 'demo')
   */
  applyEnvironmentMode() {
    const isDemo = window.APP_CONFIG && window.APP_CONFIG.isDemoMode();

    const demoPanel = document.getElementById('demoLoginPanel');
    const demoHint = document.getElementById('demoPasswordHint');
    const quickRoleGroup = document.getElementById('quickRoleSwitcherGroup');
    const resetDemoBtn = document.getElementById('resetDemoBtn');
    const loginGrid = document.getElementById('loginMainGrid');
    const loginCard = document.getElementById('loginCardWrapper');

    if (isDemo) {
      if (loginGrid) {
        loginGrid.classList.remove('max-w-md', 'grid-cols-1');
        loginGrid.classList.add('max-w-6xl', 'lg:grid-cols-12');
      }
      if (loginCard) {
        loginCard.classList.add('lg:col-span-5');
      }
      if (demoPanel) demoPanel.classList.remove('hidden');
      if (demoHint) demoHint.classList.remove('hidden');
      if (quickRoleGroup) {
        quickRoleGroup.classList.remove('hidden');
        quickRoleGroup.classList.add('md:flex');
      }
      if (resetDemoBtn) resetDemoBtn.classList.remove('hidden');

      this.populateLoginSantriDropdown();
    } else {
      // Production Mode: hapus seluruh akses demo & shortcut quick-switch
      if (demoPanel) demoPanel.remove();
      if (demoHint) demoHint.remove();
      if (quickRoleGroup) quickRoleGroup.remove();
      if (resetDemoBtn) resetDemoBtn.remove();

      if (loginGrid) {
        loginGrid.classList.remove('max-w-6xl', 'lg:grid-cols-12');
        loginGrid.classList.add('max-w-md', 'grid-cols-1');
      }
      if (loginCard) {
        loginCard.classList.remove('lg:col-span-5');
      }
    }
  }

  applyDynamicSiteContent() {
    if (!window.store) return;
    const settings = window.store.getSettings();
    const instName = settings.institutionName || window.APP_CONFIG.INSTITUTION_NAME;
    const instAddr = settings.institutionAddress || window.APP_CONFIG.INSTITUTION_ADDRESS;
    const tagline = settings.tagline || window.APP_CONFIG.INSTITUTION_TAGLINE;

    document.querySelectorAll('.dynamic-inst-name').forEach(el => el.textContent = instName);
    document.querySelectorAll('.dynamic-inst-address').forEach(el => el.textContent = instAddr);
    document.querySelectorAll('.dynamic-tagline').forEach(el => el.textContent = tagline);
  }

  bindEvents() {
    window.addEventListener('auth:changed', () => {
      this.updateUserInterface();
      this.showAppShell();
      this.navigateTo('dashboard');
    });

    window.addEventListener('auth:logged_out', () => {
      this.showLoginScreen();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (window.MutabaahModule) window.MutabaahModule.closeModal();
        if (window.BimbelModule) window.BimbelModule.closeModal();
        if (window.TahfizhModule) window.TahfizhModule.closeModal();
        if (window.SantriModule) window.SantriModule.closeModal();
        if (window.JadwalModule) window.JadwalModule.closeModal();
        if (window.AuditModule) window.AuditModule.closeModal();
      }
    });
  }

  populateLoginSantriDropdown() {
    if (!window.APP_CONFIG || !window.APP_CONFIG.isDemoMode()) return;
    const sel = document.getElementById('loginAllSantriSelect');
    if (!sel || !window.store) return;

    const santriList = window.store.getSantri(false);
    sel.innerHTML = '<option value="">-- Pilih Nama Santri --</option>' +
      santriList.map(s => `
        <option value="${window.escapeHtml(s.id)}">
          ${window.escapeHtml(s.name)} ${s.isNew ? '★ (Baru)' : ''} [${window.escapeHtml(s.mustawa)}]
        </option>
      `).join('');
  }

  showLoginScreen() {
    const loginScreen = document.getElementById('loginScreen');
    const appShell = document.getElementById('appShell');

    if (loginScreen) loginScreen.classList.remove('hidden');
    if (appShell) {
      appShell.classList.add('hidden');
      appShell.classList.remove('flex');
    }

    const passInput = document.getElementById('loginPassword');
    if (passInput) passInput.value = '';

    const errBox = document.getElementById('loginErrorBox');
    if (errBox) errBox.classList.add('hidden');
  }

  showAppShell() {
    const loginScreen = document.getElementById('loginScreen');
    const appShell = document.getElementById('appShell');

    if (loginScreen) loginScreen.classList.add('hidden');
    if (appShell) {
      appShell.classList.remove('hidden');
      appShell.classList.add('flex');
    }

    this.applyDynamicSiteContent();
    this.updateUserInterface();
  }

  handleLogin(e) {
    if (e) e.preventDefault();

    const identEl = document.getElementById('loginIdentifier');
    const passEl = document.getElementById('loginPassword');
    const errBox = document.getElementById('loginErrorBox');
    const errMsg = document.getElementById('loginErrorMessage');

    const identifier = identEl ? identEl.value : '';
    const password = passEl ? passEl.value : '';

    const res = window.auth.login(identifier, password);

    if (res.success) {
      if (errBox) errBox.classList.add('hidden');
      this.showToast(`Login berhasil! Ahlan wa Sahlan, ${res.user.name}`, 'success');
      this.showAppShell();
      this.navigateTo('dashboard');
    } else {
      if (errBox && errMsg) {
        errMsg.textContent = res.message;
        errBox.classList.remove('hidden');
      }
      this.showToast(res.message, 'warning');
    }
  }

  quickLoginPreset(username, customSantriId = null) {
    if (!window.APP_CONFIG || !window.APP_CONFIG.isDemoMode()) {
      this.showToast('Login cepat demo dinonaktifkan pada mode production.', 'warning');
      return;
    }

    if (customSantriId) {
      const ok = window.auth.loginAsPreset(null, customSantriId);
      if (ok) {
        const u = window.auth.getCurrentUser();
        this.showToast(`Masuk sebagai ${u.name} (${u.roleLabel})`, 'success');
        this.showAppShell();
        this.navigateTo('dashboard');
      }
      return;
    }

    if (username) {
      const ok = window.auth.loginAsPreset(username);
      if (ok) {
        const u = window.auth.getCurrentUser();
        this.showToast(`Masuk sebagai ${u.name} (${u.roleLabel})`, 'success');
        this.showAppShell();
        this.navigateTo('dashboard');
      }
    }
  }

  handleLogout() {
    if (confirm('Apakah antum yakin ingin keluar dari sistem Markaz Mentari Ilmu Cairo?')) {
      window.auth.logout();
      this.showToast('Antum telah berhasil keluar dari sistem.', 'info');
      this.showLoginScreen();
    }
  }

  togglePasswordVisibility() {
    const input = document.getElementById('loginPassword');
    const icon = document.getElementById('togglePassIcon');
    if (!input || !icon) return;

    if (input.type === 'password') {
      input.type = 'text';
      icon.className = 'far fa-eye-slash text-[#ff5e14]';
    } else {
      input.type = 'password';
      icon.className = 'far fa-eye';
    }
  }

  updateUserInterface() {
    const user = window.auth.getCurrentUser();
    if (!user) return;

    const isAdmin = window.auth.isAdmin();
    const isPengajar = window.auth.isPengajar();
    const isStaff = isAdmin || isPengajar;

    document.querySelectorAll('.auth-user-name').forEach(el => el.textContent = user.name);
    document.querySelectorAll('.auth-user-role').forEach(el => el.textContent = user.roleLabel);
    document.querySelectorAll('.auth-user-avatar').forEach(el => el.textContent = user.avatar || 'MM');

    // Menu Staff (Admin & Pengajar)
    document.querySelectorAll('.nav-staff-only').forEach(item => {
      item.style.display = isStaff ? 'flex' : 'none';
    });
    document.querySelectorAll('.nav-staff-section').forEach(item => {
      item.style.display = isStaff ? 'block' : 'none';
    });

    // Menu Eksklusif Single Super Admin (Audit Log & Reset)
    document.querySelectorAll('.nav-admin-only').forEach(item => {
      item.style.display = isAdmin ? 'flex' : 'none';
    });
    document.querySelectorAll('.nav-admin-section').forEach(item => {
      item.style.display = isAdmin ? 'block' : 'none';
    });
  }

  navigateTo(route) {
    if (!window.auth.isAuthenticated()) {
      this.showLoginScreen();
      return;
    }

    this.currentRoute = route;

    document.querySelectorAll('.nav-item').forEach(el => {
      const r = el.getAttribute('data-route');
      if (r === route) {
        el.classList.add('active', 'bg-[#e8f5ed]', 'text-[#163b2f]', 'font-bold');
        el.classList.remove('text-slate-600');
      } else {
        el.classList.remove('active', 'bg-[#e8f5ed]', 'text-[#163b2f]', 'font-bold');
        el.classList.add('text-slate-600');
      }
    });

    document.querySelectorAll('.mobile-nav-btn').forEach(el => {
      const r = el.getAttribute('data-route');
      if (r === route) {
        el.classList.add('text-[#ff5e14]', 'font-bold');
        el.classList.remove('text-slate-400');
      } else {
        el.classList.remove('text-[#ff5e14]', 'font-bold');
        el.classList.add('text-slate-400');
      }
    });

    this.closeMobileSidebar();

    const container = document.getElementById('moduleContent');
    if (!container) return;

    window.scrollTo({ top: 0, behavior: 'smooth' });

    const isAdmin = window.auth.isAdmin();
    const isStaff = isAdmin || window.auth.isPengajar();

    switch (route) {
      case 'dashboard':
        window.DashboardModule.render(container);
        break;
      case 'mutabaah':
        window.MutabaahModule.render(container);
        break;
      case 'bimbel':
        window.BimbelModule.render(container);
        break;
      case 'tahfizh':
        window.TahfizhModule.render(container);
        break;
      case 'santri':
        if (isStaff) {
          window.SantriModule.render(container);
        } else {
          this.navigateTo('dashboard');
        }
        break;
      case 'jadwal':
        if (isStaff) {
          window.JadwalModule.render(container);
        } else {
          this.navigateTo('dashboard');
        }
        break;
      case 'audit':
        if (isAdmin && window.AuditModule) {
          window.AuditModule.render(container);
        } else {
          this.showToast('Akses ditolak: Audit Log hanya untuk Single Super Admin.', 'warning');
          this.navigateTo('dashboard');
        }
        break;
      default:
        window.DashboardModule.render(container);
    }
  }

  toggleMobileSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebarBackdrop');

    if (sidebar && backdrop) {
      if (this.sidebarOpen) {
        sidebar.classList.remove('-translate-x-full');
        backdrop.classList.remove('hidden');
      } else {
        sidebar.classList.add('-translate-x-full');
        backdrop.classList.add('hidden');
      }
    }
  }

  closeMobileSidebar() {
    this.sidebarOpen = false;
    const sidebar = document.getElementById('sidebar');
    const backdrop = document.getElementById('sidebarBackdrop');
    if (sidebar) sidebar.classList.add('-translate-x-full');
    if (backdrop) backdrop.classList.add('hidden');
  }

  showToast(message, type = 'info') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    const toast = document.createElement('div');
    const bgClass = type === 'success'
      ? 'bg-[#0f271f]/95 text-slate-100 border-[#ff5e14]/50'
      : type === 'warning'
      ? 'bg-[#ff5e14]/95 text-white border-white/30'
      : 'bg-slate-900/95 text-slate-100 border-slate-700';

    const icon = type === 'success' ? 'fa-check-circle text-[#ff5e14]' :
                 type === 'warning' ? 'fa-exclamation-triangle text-amber-200' :
                 'fa-info-circle text-sky-400';

    toast.className = `toast-enter flex items-center gap-3 px-4 py-3 rounded-2xl border shadow-xl text-xs backdrop-blur-md ${bgClass}`;
    toast.innerHTML = `
      <i class="fas ${icon} text-base shrink-0"></i>
      <span class="flex-1 font-medium leading-relaxed">${window.escapeHtml(message)}</span>
      <button type="button" onclick="this.parentElement.remove()" aria-label="Tutup notifikasi" class="text-slate-400 hover:text-white ml-2 text-sm">
        <i class="fas fa-times"></i>
      </button>
    `;

    toastContainer.appendChild(toast);

    setTimeout(() => {
      toast.classList.add('toast-exit');
      setTimeout(() => toast.remove(), 300);
    }, 4000);
  }

  resetDemoData() {
    if (!window.APP_CONFIG || !window.APP_CONFIG.isDemoMode()) return;
    if (confirm('Reset seluruh data ke pengaturan awal Markaz Mentari Ilmu Cairo?')) {
      window.store.resetAll(true);
      this.showToast('Data berhasil di-reset ke nilai default Cairo!', 'success');
      this.navigateTo(this.currentRoute);
    }
  }
}

// Instantiate and start
window.app = new AppController();
document.addEventListener('DOMContentLoaded', () => {
  window.app.init();
});
