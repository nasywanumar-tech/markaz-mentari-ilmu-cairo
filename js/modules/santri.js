/**
 * MODULE: SANTRI.JS
 * Santri Management (Full CRUD + Activate/Deactivate for Single Super Admin), Halaqah Grouping
 * Markaz Mentari Ilmu Cairo (Mesir)
 */

const SantriModule = {
  currentFilter: 'ALL',
  searchQuery: '',

  render(container) {
    const esc = window.escapeHtml;
    const isAdmin = window.auth.isAdmin();
    const allSantri = window.store.getSantri(true);

    let filtered = allSantri;
    if (this.currentFilter === 'ACTIVE') {
      filtered = filtered.filter(s => s.isActive !== false);
    } else if (this.currentFilter === 'INACTIVE') {
      filtered = filtered.filter(s => s.isActive === false);
    } else if (this.currentFilter === 'NEW') {
      filtered = filtered.filter(s => s.isNew);
    } else if (this.currentFilter !== 'ALL') {
      filtered = filtered.filter(s => s.mustawa === this.currentFilter);
    }

    if (this.searchQuery.trim()) {
      const q = this.searchQuery.toLowerCase();
      filtered = filtered.filter(s =>
        s.name.toLowerCase().includes(q) ||
        s.nis.toLowerCase().includes(q) ||
        (s.unitMarkaz && s.unitMarkaz.toLowerCase().includes(q))
      );
    }

    const activeCount = allSantri.filter(s => s.isActive !== false).length;
    const inactiveCount = allSantri.filter(s => s.isActive === false).length;
    const newCount = allSantri.filter(s => s.isNew).length;

    container.innerHTML = `
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <h1 class="text-2xl font-extrabold text-[#163b2f]">Data Santri &amp; Halaqah</h1>
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-[#e8f5ed] text-[#163b2f]">${activeCount} Aktif</span>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#fff2eb] text-[#ff5e14] border border-[#ffd0b8]">${newCount} Santri Baru</span>
            ${inactiveCount > 0 ? `<span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-200 text-slate-600">${inactiveCount} Nonaktif</span>` : ''}
          </div>
          <p class="text-sm text-slate-500 mt-1">
            Daftar santri Markaz Mentari Ilmu Cairo (Hay Sabi &amp; Hay Asyir, Nasr City, Cairo), pengelompokan mustawa, dan target hafalan
          </p>
        </div>

        ${isAdmin ? `
          <button type="button" onclick="SantriModule.openSantriModal()" class="btn-mentari-orange inline-flex items-center gap-2 px-5 py-2.5 text-xs shadow-md">
            <i class="fas fa-user-plus"></i> Tambah Data Santri
          </button>
        ` : ''}
      </div>

      <!-- Filter & Search Toolbar -->
      <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          ${[
            { id: 'ALL', label: `Semua (${allSantri.length})` },
            { id: 'ACTIVE', label: `Aktif (${activeCount})` },
            { id: 'INACTIVE', label: `Nonaktif (${inactiveCount})` },
            { id: 'NEW', label: `Santri Baru (${newCount})` },
            { id: 'Tsanawy 2', label: 'Tsanawy 2' },
            { id: 'Tsanawy 3', label: 'Tsanawy 3' },
            { id: 'DK', label: 'DK' }
          ].map(f => `
            <button type="button" onclick="SantriModule.setFilter('${esc(f.id)}')"
              class="px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${
                this.currentFilter === f.id
                  ? 'bg-[#163b2f] text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200'
              }">
              ${esc(f.label)}
            </button>
          `).join('')}
        </div>

        <div class="relative w-full md:w-64">
          <i class="fas fa-search absolute left-3.5 top-2.5 text-slate-400 text-xs"></i>
          <input type="text" placeholder="Cari nama, NIS, unit Markaz..."
            value="${esc(this.searchQuery)}"
            onkeyup="SantriModule.onSearch(this.value)"
            class="w-full pl-9 pr-3 py-1.5 rounded-full border border-slate-300 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#ff5e14]">
        </div>
      </div>

      <!-- Santri Cards Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        ${filtered.length === 0 ? `
          <div class="col-span-full bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-400">
            <i class="fas fa-user-graduate text-4xl mb-2 text-slate-300"></i>
            <p class="font-bold text-slate-700">Tidak ada santri yang cocok dengan filter "${esc(this.currentFilter)}".</p>
          </div>
        ` : filtered.map(s => {
          const isActive = s.isActive !== false;
          return `
            <div class="bg-white rounded-3xl p-5 border ${!isActive ? 'border-slate-300 opacity-75 bg-slate-50' : s.isNew ? 'border-[#ff5e14]/40 bg-gradient-to-b from-[#fffcfb] to-white' : 'border-slate-200/80'} shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative overflow-hidden">
              ${s.isNew ? `
                <div class="absolute -right-8 top-3 rotate-45 bg-[#ff5e14] text-white font-bold text-[9px] py-0.5 px-8 shadow-sm">
                  BARU
                </div>
              ` : ''}

              <div>
                <div class="flex items-start justify-between mb-4 pr-4">
                  <div class="flex items-center gap-3">
                    <div class="w-12 h-12 rounded-2xl ${!isActive ? 'bg-slate-400' : s.isNew ? 'bg-[#ff5e14]' : 'bg-[#163b2f]'} text-white font-bold text-base flex items-center justify-center shadow-md border-2 border-white shrink-0">
                      ${esc(s.avatar || 'ST')}
                    </div>
                    <div>
                      <h3 class="font-bold text-slate-900 text-sm leading-tight flex items-center gap-1.5">
                        ${esc(s.name)}
                      </h3>
                      <p class="text-xs text-slate-400 mt-0.5">NIS: ${esc(s.nis)}</p>
                    </div>
                  </div>

                  ${isAdmin ? `
                    <div class="flex items-center gap-1">
                      <button type="button" onclick="SantriModule.toggleActive('${esc(s.id)}')" class="p-1.5 ${isActive ? 'text-emerald-600 hover:text-amber-600' : 'text-amber-600 hover:text-emerald-600'} rounded-lg transition-colors" title="${isActive ? 'Nonaktifkan Santri' : 'Aktifkan Santri'}">
                        <i class="fas ${isActive ? 'fa-toggle-on' : 'fa-toggle-off'} text-sm"></i>
                      </button>
                      <button type="button" onclick="SantriModule.openSantriModal('${esc(s.id)}')" class="p-1.5 text-slate-400 hover:text-[#ff5e14] rounded-lg transition-colors" title="Edit">
                        <i class="fas fa-edit text-xs"></i>
                      </button>
                      <button type="button" onclick="SantriModule.confirmDelete('${esc(s.id)}')" class="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition-colors" title="Hapus">
                        <i class="fas fa-trash-alt text-xs"></i>
                      </button>
                    </div>
                  ` : ''}
                </div>

                <!-- Information Pills -->
                <div class="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                  <div class="flex items-center justify-between">
                    <span class="text-slate-400">Mustawa (Tingkat):</span>
                    <span class="font-bold text-[#163b2f] bg-[#e8f5ed] px-2.5 py-0.5 rounded-full">${esc(s.mustawa)}</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-slate-400">Unit Markaz:</span>
                    <span class="font-medium text-slate-700 truncate max-w-[170px]" title="${esc(s.unitMarkaz)}">${esc(s.unitMarkaz)}</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-slate-400">Status Akun:</span>
                    <span class="font-bold ${!isActive ? 'text-rose-600' : s.isNew ? 'text-[#ff5e14]' : 'text-emerald-700'}">
                      ${!isActive ? 'Nonaktif' : s.isNew ? 'Aktif (Santri Baru)' : 'Aktif (Markaz Cairo)'}
                    </span>
                  </div>
                </div>
              </div>

              <!-- Tahfizh Target Bar -->
              <div class="mt-5 pt-4 border-t border-slate-100">
                <div class="flex items-center justify-between text-xs mb-1.5">
                  <span class="font-semibold text-slate-700">Target Hafalan</span>
                  <span class="font-bold text-[#ff5e14]">Juz ${Number(s.currentJuz) || 0} / ${Number(s.targetJuz) || 30}</span>
                </div>
                <div class="w-full bg-slate-100 rounded-full h-2.5">
                  <div class="bg-[#ff5e14] h-2.5 rounded-full" style="width: ${Math.min(100, Math.round(((Number(s.currentJuz) || 0) / (Number(s.targetJuz) || 30)) * 100))}%"></div>
                </div>
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <!-- Modal Container -->
      <div id="santriModalContainer"></div>
    `;
  },

  setFilter(filter) {
    this.currentFilter = filter;
    this.render(document.getElementById('moduleContent'));
  },

  onSearch(q) {
    this.searchQuery = q;
    this.render(document.getElementById('moduleContent'));
  },

  toggleActive(id) {
    if (!window.auth.canManageData()) return;
    const updated = window.store.toggleSantriStatus(id);
    if (updated) {
      const msg = updated.isActive !== false ? `Santri ${updated.name} diaktifkan.` : `Santri ${updated.name} dinonaktifkan.`;
      window.app.showToast(msg, 'info');
      this.render(document.getElementById('moduleContent'));
    }
  },

  openSantriModal(santriId = null) {
    if (!window.auth.canManageData()) return;
    const esc = window.escapeHtml;
    const s = santriId ? window.store.getSantriById(santriId) : null;

    const modalHtml = `
      <div id="santriModalBackdrop" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 class="font-bold text-slate-800">${s ? 'Edit Data Santri' : 'Tambah Santri Baru'}</h3>
            <button type="button" onclick="SantriModule.closeModal()" aria-label="Tutup modal" class="text-slate-400 hover:text-slate-600">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form onsubmit="SantriModule.saveSantri(event)">
            <input type="hidden" id="santriEditId" value="${s ? esc(s.id) : ''}">

            <div class="space-y-3 py-4 text-xs">
              <div>
                <label for="inputSantriName" class="block font-semibold text-slate-700 mb-1">Nama Lengkap Santri *</label>
                <input type="text" id="inputSantriName" required minlength="2" maxlength="150" value="${s ? esc(s.name) : ''}" placeholder="Contoh: Ahmad Haikal Alfaruq" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label for="inputSantriNis" class="block font-semibold text-slate-700 mb-1">NIS *</label>
                  <input type="text" id="inputSantriNis" required minlength="3" maxlength="20" value="${s ? esc(s.nis) : 'MMIC-' + Math.floor(25 + Math.random() * 75)}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                </div>
                <div>
                  <label for="inputSantriMustawa" class="block font-semibold text-slate-700 mb-1">Mustawa *</label>
                  <select id="inputSantriMustawa" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                    <option value="Tsanawy 2" ${s && s.mustawa === 'Tsanawy 2' ? 'selected' : ''}>Tsanawy 2</option>
                    <option value="Tsanawy 3" ${s && s.mustawa === 'Tsanawy 3' ? 'selected' : ''}>Tsanawy 3</option>
                    <option value="DK" ${s && s.mustawa === 'DK' ? 'selected' : ''}>DK</option>
                    <option value="Kullu Tullab" ${s && s.mustawa === 'Kullu Tullab' ? 'selected' : ''}>Kullu Tullab</option>
                  </select>
                </div>
              </div>

              <div>
                <label for="inputSantriUnitMarkaz" class="block font-semibold text-slate-700 mb-1">Unit Markaz Mentari Ilmu Cairo *</label>
                <input type="text" id="inputSantriUnitMarkaz" required maxlength="120" value="${s ? esc(s.unitMarkaz) : 'Markaz Mentari Ilmu Cairo (Nasr City)'}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label for="inputSantriCurrentJuz" class="block font-semibold text-slate-700 mb-1">Hafalan Saat Ini (Juz)</label>
                  <input type="number" id="inputSantriCurrentJuz" min="0" max="30" value="${s ? Number(s.currentJuz) || 0 : 0}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                </div>
                <div>
                  <label for="inputSantriTargetJuz" class="block font-semibold text-slate-700 mb-1">Target Hafalan (Juz)</label>
                  <input type="number" id="inputSantriTargetJuz" min="1" max="30" value="${s ? Number(s.targetJuz) || 30 : 30}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                </div>
              </div>

              <div class="pt-2 flex items-center gap-6">
                <label class="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" id="inputSantriIsNew" ${s && s.isNew ? 'checked' : ''} class="w-4 h-4 text-[#ff5e14] rounded">
                  <span class="font-bold text-slate-700">Santri Baru</span>
                </label>
                <label class="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" id="inputSantriIsActive" ${!s || s.isActive !== false ? 'checked' : ''} class="w-4 h-4 text-[#163b2f] rounded">
                  <span class="font-bold text-slate-700">Status Aktif</span>
                </label>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button type="button" onclick="SantriModule.closeModal()" class="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-full">
                Batal
              </button>
              <button type="submit" class="btn-mentari-orange px-6 py-2.5 text-xs shadow-md">
                Simpan Santri
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById('santriModalContainer').innerHTML = modalHtml;
  },

  saveSantri(e) {
    e.preventDefault();
    if (!window.auth.canManageData()) return;

    const id = document.getElementById('santriEditId')?.value || '';
    const name = window.SecurityUtils.sanitizeText(document.getElementById('inputSantriName')?.value, 150);
    const nis = window.SecurityUtils.sanitizeText(document.getElementById('inputSantriNis')?.value, 20).toUpperCase();
    const mustawa = document.getElementById('inputSantriMustawa')?.value || 'Tsanawy 2';
    const unitMarkaz = window.SecurityUtils.sanitizeText(document.getElementById('inputSantriUnitMarkaz')?.value, 120);
    const currentJuz = Number(document.getElementById('inputSantriCurrentJuz')?.value);
    const targetJuz = Number(document.getElementById('inputSantriTargetJuz')?.value);
    const isNew = Boolean(document.getElementById('inputSantriIsNew')?.checked);
    const isActive = Boolean(document.getElementById('inputSantriIsActive')?.checked);

    if (!name || name.length < 2) {
      window.app.showToast('Nama santri minimal 2 karakter!', 'warning');
      return;
    }
    if (!nis || nis.length < 3) {
      window.app.showToast('NIS santri wajib diisi minimal 3 karakter!', 'warning');
      return;
    }
    const existingDuplicate = window.store.getSantri(true).find(st => st.nis.toUpperCase() === nis && st.id !== id);
    if (existingDuplicate) {
      window.app.showToast(`NIS "${nis}" sudah digunakan oleh ${existingDuplicate.name}!`, 'warning');
      return;
    }
    if (isNaN(currentJuz) || currentJuz < 0 || currentJuz > 30 || isNaN(targetJuz) || targetJuz < 1 || targetJuz > 30) {
      window.app.showToast('Capaian dan target Juz harus berada antara 0 - 30 Juz!', 'warning');
      return;
    }

    window.store.saveSantri({
      id: id || undefined,
      name,
      nis,
      mustawa,
      unitMarkaz,
      currentJuz,
      targetJuz,
      isNew,
      isActive
    });

    this.closeModal();
    window.app.showToast('Data santri berhasil disimpan & tercatat di Audit Log!', 'success');
    this.render(document.getElementById('moduleContent'));
  },

  confirmDelete(id) {
    if (!window.auth.canManageData()) return;
    const s = window.store.getSantriById(id);
    if (!s) return;
    if (confirm(`Apakah antum yakin ingin menghapus data santri "${s.name}" secara permanen?`)) {
      window.store.deleteSantri(id);
      window.app.showToast('Data santri telah dihapus & tercatat di Audit Log.', 'info');
      this.render(document.getElementById('moduleContent'));
    }
  },

  closeModal() {
    const container = document.getElementById('santriModalContainer');
    if (container) container.innerHTML = '';
  }
};

window.SantriModule = SantriModule;
