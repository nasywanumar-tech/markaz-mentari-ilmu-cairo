/**
 * MODULE: AUDIT.JS
 * Audit Log Sistem & Manajemen Reset Terstruktur (Eksklusif Single Super Admin)
 * Markaz Mentari Ilmu Cairo (Mesir)
 */

const AuditModule = {
  filterAction: 'ALL',
  filterEntity: 'ALL',
  searchQuery: '',

  render(container) {
    if (!window.auth.canViewAuditLogs()) {
      container.innerHTML = `<div class="p-8 text-center text-red-600 font-bold">Akses Ditolak: Halaman Audit Log khusus untuk Single Super Admin.</div>`;
      return;
    }

    const esc = window.escapeHtml;
    const allLogs = window.store.getAuditLogs();
    const filteredLogs = window.store.getAuditLogs({
      actionType: this.filterAction,
      entityType: this.filterEntity,
      query: this.searchQuery
    });

    const todayStr = window.SecurityUtils.getCairoIsoDate(0);
    const todayLogsCount = allLogs.filter(l => l.timestamp && l.timestamp.startsWith(todayStr)).length;
    const crudLogsCount = allLogs.filter(l => ['CREATE', 'UPDATE', 'DELETE'].includes(l.actionType)).length;
    const authLogsCount = allLogs.filter(l => ['LOGIN', 'LOGOUT'].includes(l.actionType)).length;

    container.innerHTML = `
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <h1 class="text-2xl font-extrabold text-[#163b2f]">Audit Log &amp; Kontrol Sistem</h1>
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-[#163b2f] text-white">
              <i class="fas fa-shield-alt text-[#ff5e14] mr-1"></i> Single Super Admin Only
            </span>
          </div>
          <p class="text-sm text-slate-500 mt-1">
            Catatan jejak aktivitas CREATE, UPDATE, DELETE, LOGIN, SETTINGS, &amp; RESET pada Markaz Mentari Ilmu Cairo (CLT)
          </p>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <button type="button" onclick="MutabaahModule.openSettingsModal()" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#163b2f] hover:bg-[#0f271f] text-white font-bold text-xs transition-all">
            <i class="fas fa-sliders-h text-[#ff5e14]"></i> Pengaturan Sistem &amp; Konten
          </button>
          <button type="button" onclick="AuditModule.openStructuredResetModal()" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-all shadow-sm">
            <i class="fas fa-database"></i> Reset Terstruktur
          </button>
        </div>
      </div>

      <!-- Summary KPI Cards -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <p class="text-[11px] font-bold uppercase text-slate-400">Total Jejak Log</p>
          <h3 class="text-2xl font-black text-[#163b2f] mt-1">${allLogs.length}</h3>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <p class="text-[11px] font-bold uppercase text-slate-400">Aktivitas Hari Ini</p>
          <h3 class="text-2xl font-black text-[#ff5e14] mt-1">${todayLogsCount}</h3>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <p class="text-[11px] font-bold uppercase text-slate-400">Perubahan CRUD Data</p>
          <h3 class="text-2xl font-black text-sky-700 mt-1">${crudLogsCount}</h3>
        </div>
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
          <p class="text-[11px] font-bold uppercase text-slate-400">Sesi Login / Logout</p>
          <h3 class="text-2xl font-black text-emerald-700 mt-1">${authLogsCount}</h3>
        </div>
      </div>

      <!-- Filter & Search Toolbar -->
      <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm mb-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div class="flex items-center gap-2 flex-wrap text-xs">
          <label for="auditActionFilter" class="font-bold text-slate-700">Jenis Aksi:</label>
          <select id="auditActionFilter" onchange="AuditModule.setActionFilter(this.value)"
            class="px-3 py-1.5 rounded-full border border-slate-300 font-semibold text-slate-800 focus:ring-2 focus:ring-[#ff5e14]">
            ${['ALL', 'CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'SETTINGS', 'RESET'].map(a => `
              <option value="${esc(a)}" ${this.filterAction === a ? 'selected' : ''}>${a === 'ALL' ? 'Semua Aksi' : esc(a)}</option>
            `).join('')}
          </select>

          <label for="auditEntityFilter" class="font-bold text-slate-700 ml-2">Modul / Entitas:</label>
          <select id="auditEntityFilter" onchange="AuditModule.setEntityFilter(this.value)"
            class="px-3 py-1.5 rounded-full border border-slate-300 font-semibold text-slate-800 focus:ring-2 focus:ring-[#ff5e14]">
            <option value="ALL" ${this.filterEntity === 'ALL' ? 'selected' : ''}>Semua Modul</option>
            <option value="auth" ${this.filterEntity === 'auth' ? 'selected' : ''}>Autentikasi (auth)</option>
            <option value="santri" ${this.filterEntity === 'santri' ? 'selected' : ''}>Data Santri</option>
            <option value="pengajar" ${this.filterEntity === 'pengajar' ? 'selected' : ''}>Dewan Pengajar</option>
            <option value="jadwal_bimbel" ${this.filterEntity === 'jadwal_bimbel' ? 'selected' : ''}>Jadwal Bimbel</option>
            <option value="mutabaah_yaumiyah" ${this.filterEntity === 'mutabaah_yaumiyah' ? 'selected' : ''}>Mutabaah 22 Poin</option>
            <option value="sesi_bimbel" ${this.filterEntity === 'sesi_bimbel' ? 'selected' : ''}>Sesi Bimbel</option>
            <option value="setoran_tahfizh" ${this.filterEntity === 'setoran_tahfizh' ? 'selected' : ''}>Setoran Tahfizh</option>
            <option value="system_settings" ${this.filterEntity === 'system_settings' ? 'selected' : ''}>Pengaturan Sistem</option>
          </select>
        </div>

        <div class="relative w-full lg:w-72">
          <i class="fas fa-search absolute left-3.5 top-2.5 text-slate-400 text-xs"></i>
          <input type="text" id="auditSearchInput" placeholder="Cari pelaku, ringkasan, atau ID..."
            value="${esc(this.searchQuery)}"
            onkeyup="AuditModule.onSearch(this.value)"
            class="w-full pl-9 pr-3 py-1.5 rounded-full border border-slate-300 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#ff5e14]">
        </div>
      </div>

      <!-- Audit Log Table -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-100 flex items-center justify-between">
          <h3 class="font-extrabold text-[#163b2f] text-sm flex items-center gap-2">
            <i class="fas fa-history text-[#ff5e14]"></i> Riwayat Audit Trail
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#e8f5ed] text-[#163b2f]">${filteredLogs.length} Catatan</span>
          </h3>
          <span class="text-[11px] text-slate-400 hidden sm:inline">Super Admin Aktif: ${esc(window.APP_CONFIG.LEADERSHIP.superAdmin)}</span>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50/80 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <th class="py-3 px-4">Waktu (CLT)</th>
                <th class="py-3 px-4">Pelaku &amp; Peran</th>
                <th class="py-3 px-3 text-center">Aksi</th>
                <th class="py-3 px-3">Entitas</th>
                <th class="py-3 px-4">Ringkasan Perubahan</th>
                <th class="py-3 px-4">Data Lama &rarr; Baru</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${filteredLogs.length === 0 ? `
                <tr>
                  <td colspan="6" class="py-10 text-center text-slate-400">
                    Tidak ada log aktivitas yang cocok dengan filter saat ini.
                  </td>
                </tr>
              ` : filteredLogs.map(log => {
                const badgeColor =
                  log.actionType === 'CREATE' ? 'bg-emerald-100 text-emerald-800' :
                  log.actionType === 'UPDATE' ? 'bg-sky-100 text-sky-800' :
                  log.actionType === 'DELETE' ? 'bg-rose-100 text-rose-800' :
                  log.actionType === 'SETTINGS' ? 'bg-amber-100 text-amber-800' :
                  log.actionType === 'RESET' ? 'bg-purple-100 text-purple-800' :
                  'bg-slate-100 text-slate-700';

                const oldStr = log.oldData ? JSON.stringify(log.oldData) : '-';
                const newStr = log.newData ? JSON.stringify(log.newData) : '-';

                return `
                  <tr class="hover:bg-slate-50/70 align-top">
                    <td class="py-3 px-4 whitespace-nowrap font-medium text-slate-600">
                      ${esc(log.waktuClt || log.timestamp)}
                    </td>
                    <td class="py-3 px-4">
                      <div class="font-bold text-slate-900">${esc(log.actorName)}</div>
                      <span class="inline-block text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 mt-0.5">
                        ${esc(log.actorRole)}
                      </span>
                    </td>
                    <td class="py-3 px-3 text-center">
                      <span class="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold ${badgeColor}">
                        ${esc(log.actionType)}
                      </span>
                    </td>
                    <td class="py-3 px-3 font-mono text-[11px] text-slate-600">
                      <div>${esc(log.entityType)}</div>
                      ${log.entityId ? `<div class="text-[10px] text-slate-400 truncate max-w-[110px]">#${esc(log.entityId)}</div>` : ''}
                    </td>
                    <td class="py-3 px-4 max-w-xs">
                      <p class="font-medium text-slate-800 leading-relaxed">${esc(log.summary)}</p>
                    </td>
                    <td class="py-3 px-4 max-w-xs font-mono text-[10px]">
                      ${log.oldData ? `<div class="text-rose-700 bg-rose-50 px-2 py-1 rounded mb-1 break-all"><b>Lama:</b> ${esc(oldStr)}</div>` : ''}
                      ${log.newData ? `<div class="text-emerald-800 bg-emerald-50 px-2 py-1 rounded break-all"><b>Baru:</b> ${esc(newStr)}</div>` : ''}
                      ${!log.oldData && !log.newData ? '<span class="text-slate-400">-</span>' : ''}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modal Container -->
      <div id="auditModalContainer"></div>
    `;
  },

  setActionFilter(val) {
    this.filterAction = val;
    this.render(document.getElementById('moduleContent'));
  },

  setEntityFilter(val) {
    this.filterEntity = val;
    this.render(document.getElementById('moduleContent'));
  },

  onSearch(val) {
    this.searchQuery = val;
    this.render(document.getElementById('moduleContent'));
  },

  openStructuredResetModal() {
    if (!window.auth.canViewAuditLogs()) return;

    const modalHtml = `
      <div id="auditResetBackdrop" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 class="text-base font-extrabold text-rose-700 flex items-center gap-2">
              <i class="fas fa-exclamation-triangle"></i> Reset Data Terstruktur
            </h3>
            <button type="button" onclick="AuditModule.closeModal()" aria-label="Tutup modal" class="text-slate-400 hover:text-slate-600">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form onsubmit="AuditModule.executeStructuredReset(event)" class="py-4 space-y-4 text-xs">
            <div class="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 leading-relaxed">
              Tindakan ini hanya dapat dilakukan oleh Single Super Admin dan akan dicatat permanen di dalam Audit Log.
            </div>

            <div>
              <label for="resetScopeSelect" class="block font-bold text-slate-700 mb-1">Pilih Cakupan Reset *</label>
              <select id="resetScopeSelect" class="w-full px-3 py-2 border border-slate-300 rounded-full font-semibold text-slate-800">
                <option value="operational">Reset Data Operasional Saja (Mutabaah, Bimbel, Tahfizh; Master Santri/Pengajar Tetap)</option>
                <option value="audit">Arsipkan / Kosongkan Riwayat Audit Log Lama</option>
                <option value="full">Reset Penuh Seluruh Database ke Data Awal Resmi (24 Santri)</option>
              </select>
            </div>

            <div>
              <label for="resetConfirmInput" class="block font-bold text-slate-700 mb-1">
                Ketik <span class="font-mono text-rose-600">RESET CAIRO</span> untuk konfirmasi *
              </label>
              <input type="text" id="resetConfirmInput" required placeholder="Ketik RESET CAIRO"
                class="w-full px-3 py-2 border border-slate-300 rounded-full font-bold text-slate-800 focus:ring-2 focus:ring-rose-500">
            </div>

            <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button type="button" onclick="AuditModule.closeModal()" class="px-4 py-2 rounded-full font-bold text-slate-600 hover:bg-slate-100">
                Batal
              </button>
              <button type="submit" class="px-5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-md">
                Eksekusi Reset
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById('auditModalContainer').innerHTML = modalHtml;
  },

  executeStructuredReset(e) {
    e.preventDefault();
    if (!window.auth.canViewAuditLogs()) return;

    const scope = document.getElementById('resetScopeSelect')?.value || 'operational';
    const confirmText = (document.getElementById('resetConfirmInput')?.value || '').trim().toUpperCase();

    if (confirmText !== 'RESET CAIRO') {
      window.app.showToast('Konfirmasi tidak cocok. Harap ketik persis: RESET CAIRO', 'warning');
      return;
    }

    window.store.resetStructuredData(scope);
    this.closeModal();
    window.app.showToast('Reset terstruktur berhasil dijalankan dan dicatat di Audit Log!', 'success');
    this.render(document.getElementById('moduleContent'));
  },

  closeModal() {
    const container = document.getElementById('auditModalContainer');
    if (container) container.innerHTML = '';
  }
};

window.AuditModule = AuditModule;
