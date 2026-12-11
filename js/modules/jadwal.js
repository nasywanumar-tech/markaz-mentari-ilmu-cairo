/**
 * MODULE: JADWAL.JS
 * Full CRUD for Jadwal Bimbel (Maddah & Mustawa) & Dewan Pengajar Directory (Single Super Admin)
 * Markaz Mentari Ilmu Cairo (Mesir)
 */

const JadwalModule = {
  render(container) {
    const esc = window.escapeHtml;
    const isAdmin = window.auth.isAdmin();
    const jadwalList = window.store.getJadwal();
    const pengajarList = window.store.getPengajar(true);

    container.innerHTML = `
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div class="flex items-center gap-2 flex-wrap">
            <h1 class="text-2xl font-extrabold text-[#163b2f]">Jadwal Bimbel &amp; Dewan Pengajar</h1>
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-[#e8f5ed] text-[#163b2f]">CLT (Africa/Cairo)</span>
          </div>
          <p class="text-sm text-slate-500 mt-1">
            Agenda perkuliahan bimbingan belajar dan penugasan pengajar Markaz Mentari Ilmu Cairo sesuai Maddah &amp; Mustawa
          </p>
        </div>

        ${isAdmin ? `
          <div class="flex items-center gap-2 flex-wrap">
            <button type="button" onclick="JadwalModule.openPengajarModal()" class="btn-mentari-green inline-flex items-center gap-2 px-4 py-2.5 text-xs shadow-sm">
              <i class="fas fa-user-plus"></i> Tambah Pengajar
            </button>
            <button type="button" onclick="JadwalModule.openJadwalModal()" class="btn-mentari-orange inline-flex items-center gap-2 px-5 py-2.5 text-xs shadow-md">
              <i class="fas fa-plus"></i> Tambah Jadwal Kegiatan
            </button>
          </div>
        ` : ''}
      </div>

      <!-- Weekly Schedule Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
        ${jadwalList.map(j => `
          <div class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm hover:border-[#ff5e14]/50 transition-all flex flex-col justify-between">
            <div>
              <div class="flex items-start justify-between mb-3">
                <span class="px-3 py-1 rounded-full text-xs font-bold bg-[#fff2eb] text-[#ff5e14] border border-[#ffd0b8]">
                  ${esc(j.mustawa)} &bull; ${esc(j.hari)}
                </span>
                ${isAdmin ? `
                  <div class="flex items-center gap-1.5">
                    <button type="button" onclick="JadwalModule.openJadwalModal('${esc(j.id)}')" aria-label="Edit jadwal" class="text-slate-400 hover:text-[#ff5e14] transition-colors">
                      <i class="fas fa-edit text-xs"></i>
                    </button>
                    <button type="button" onclick="JadwalModule.confirmDelete('${esc(j.id)}')" aria-label="Hapus jadwal" class="text-slate-300 hover:text-rose-500 transition-colors">
                      <i class="fas fa-trash-alt text-xs"></i>
                    </button>
                  </div>
                ` : ''}
              </div>

              <h3 class="font-extrabold text-slate-900 text-base mb-1">${esc(j.maddah)}</h3>
              <p class="text-xs text-slate-600 flex items-center gap-1.5 mb-3">
                <i class="fas fa-chalkboard-teacher text-[#163b2f]"></i> ${esc(j.pengajarName)}
              </p>

              <div class="space-y-1.5 text-xs text-slate-600 pt-3 border-t border-slate-100">
                <div class="flex items-center justify-between">
                  <span class="text-slate-400">Waktu:</span>
                  <span class="font-bold text-slate-800">${esc(j.jam)}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-slate-400">Ruangan:</span>
                  <span class="font-semibold text-slate-700">${esc(j.ruang)}</span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-slate-400">Mustawa:</span>
                  <span class="font-bold text-[#163b2f]">${esc(j.mustawa)}</span>
                </div>
              </div>
            </div>

            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span class="text-[11px] text-emerald-700 font-bold"><i class="fas fa-check-circle mr-1"></i>Sesi Aktif</span>
              <button type="button" onclick="window.app.navigateTo('bimbel')" class="text-xs text-[#ff5e14] hover:text-[#ea4e07] font-bold">
                Presensi &rarr;
              </button>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Dewan Pengajar & Pembina Section (Full CRUD for Single Super Admin) -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <h3 class="font-extrabold text-[#163b2f] text-base flex items-center gap-2">
            <i class="fas fa-user-tie text-[#ff5e14]"></i> ${pengajarList.length} Dewan Pengajar &amp; Pembina Markaz Mentari Ilmu Cairo
          </h3>
          <span class="text-xs font-bold text-slate-500">Penugasan Maddah &amp; Mustawa</span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          ${pengajarList.map(u => {
            const isActive = u.isActive !== false;
            const isSuperAdminAccount = u.userId === window.APP_CONFIG.SINGLE_ADMIN_ID;
            return `
              <div class="p-4 rounded-2xl border ${!isActive ? 'border-slate-300 bg-slate-100/70 opacity-75' : 'border-slate-100 bg-slate-50/60 hover:bg-[#e8f5ed]/30'} transition-colors flex flex-col justify-between">
                <div>
                  <div class="flex items-start justify-between gap-2">
                    <div>
                      <h4 class="font-extrabold text-xs text-slate-900">
                        ${esc(u.name)}
                        ${isSuperAdminAccount ? '<span class="ml-1 px-1.5 py-0.2 rounded bg-[#163b2f] text-white text-[9px]">Super Admin</span>' : ''}
                      </h4>
                      <p class="text-[11px] text-[#ff5e14] font-bold mt-0.5">${esc(u.maddah)}</p>
                      <p class="text-[10px] text-slate-400 mt-0.5">NIP: ${esc(u.nip)} &bull; ${isActive ? 'Aktif' : 'Nonaktif'}</p>
                    </div>
                    <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#e8f5ed] text-[#163b2f] shrink-0">
                      ${esc(u.mustawa)}
                    </span>
                  </div>
                </div>

                <div class="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between">
                  <p class="text-[10px] text-slate-500"><i class="fab fa-whatsapp mr-1 text-emerald-600"></i>${esc(u.phone)}</p>
                  ${isAdmin ? `
                    <div class="flex items-center gap-1">
                      ${!isSuperAdminAccount ? `
                        <button type="button" onclick="JadwalModule.togglePengajarActive('${esc(u.id)}')" class="p-1 ${isActive ? 'text-emerald-600 hover:text-amber-600' : 'text-amber-600 hover:text-emerald-600'}" title="${isActive ? 'Nonaktifkan Pengajar' : 'Aktifkan Pengajar'}">
                          <i class="fas ${isActive ? 'fa-toggle-on' : 'fa-toggle-off'} text-sm"></i>
                        </button>
                      ` : ''}
                      <button type="button" onclick="JadwalModule.openPengajarModal('${esc(u.id)}')" class="p-1 text-slate-400 hover:text-[#ff5e14]" title="Edit Pengajar">
                        <i class="fas fa-edit text-xs"></i>
                      </button>
                      ${!isSuperAdminAccount ? `
                        <button type="button" onclick="JadwalModule.confirmDeletePengajar('${esc(u.id)}')" class="p-1 text-slate-400 hover:text-rose-600" title="Hapus Pengajar">
                          <i class="fas fa-trash-alt text-xs"></i>
                        </button>
                      ` : ''}
                    </div>
                  ` : ''}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Modal Container -->
      <div id="jadwalModalContainer"></div>
    `;
  },

  // ==================== PENGAJAR CRUD ====================

  openPengajarModal(pengajarId = null) {
    if (!window.auth.canManageData()) return;
    const esc = window.escapeHtml;
    const p = pengajarId ? window.store.getPengajarById(pengajarId) : null;
    const isSuperAdminEntry = p && p.userId === window.APP_CONFIG.SINGLE_ADMIN_ID;

    const modalHtml = `
      <div id="pengajarModalBackdrop" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 class="font-extrabold text-[#163b2f]">${p ? 'Edit Data Pengajar / Pembina' : 'Tambah Pengajar Baru'}</h3>
            <button type="button" onclick="JadwalModule.closeModal()" aria-label="Tutup modal" class="text-slate-400 hover:text-slate-600">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form onsubmit="JadwalModule.savePengajar(event)">
            <input type="hidden" id="pengajarEditId" value="${p ? esc(p.id) : ''}">

            <div class="space-y-3 py-4 text-xs">
              <div>
                <label for="inputPengajarName" class="block font-bold text-slate-700 mb-1">Nama Lengkap &amp; Gelar *</label>
                <input type="text" id="inputPengajarName" required minlength="2" maxlength="150" value="${p ? esc(p.name) : ''}" placeholder="Contoh: Ust. Fulan, Lc." class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label for="inputPengajarNip" class="block font-bold text-slate-700 mb-1">NIP *</label>
                  <input type="text" id="inputPengajarNip" required minlength="3" maxlength="20" value="${p ? esc(p.nip) : 'PEG-' + Math.floor(12 + Math.random() * 88)}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                </div>
                <div>
                  <label for="inputPengajarMustawa" class="block font-bold text-slate-700 mb-1">Mustawa Ampuan *</label>
                  <select id="inputPengajarMustawa" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                    <option value="Tsanawy 2" ${p && p.mustawa === 'Tsanawy 2' ? 'selected' : ''}>Tsanawy 2</option>
                    <option value="Tsanawy 3" ${p && p.mustawa === 'Tsanawy 3' ? 'selected' : ''}>Tsanawy 3</option>
                    <option value="DK" ${p && p.mustawa === 'DK' ? 'selected' : ''}>DK</option>
                    <option value="Kullu Tullab" ${!p || p.mustawa === 'Kullu Tullab' ? 'selected' : ''}>Kullu Tullab</option>
                  </select>
                </div>
              </div>

              <div>
                <label for="inputPengajarMaddah" class="block font-bold text-slate-700 mb-1">Penugasan Maddah / Bidang *</label>
                <input type="text" id="inputPengajarMaddah" required maxlength="150" value="${p ? esc(p.maddah) : ''}" placeholder="Contoh: Fiqih, Nahwu Sharaf, Al-Qur'an" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
              </div>

              <div>
                <label for="inputPengajarPhone" class="block font-bold text-slate-700 mb-1">Nomor WhatsApp (Mesir/ID)</label>
                <input type="text" id="inputPengajarPhone" maxlength="30" value="${p ? esc(p.phone) : '+20 10'}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
              </div>

              ${!isSuperAdminEntry ? `
                <div class="pt-1">
                  <label class="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" id="inputPengajarActive" ${!p || p.isActive !== false ? 'checked' : ''} class="w-4 h-4 text-[#163b2f] rounded">
                    <span class="font-bold text-slate-700">Status Aktif (Peran: Pengajar Bimbel)</span>
                  </label>
                </div>
              ` : '<p class="text-[11px] text-[#163b2f] font-semibold">Akun Super Admin tunggal selalu aktif dan perannya dilindungi sistem.</p>'}
            </div>

            <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button type="button" onclick="JadwalModule.closeModal()" class="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-full">
                Batal
              </button>
              <button type="submit" class="btn-mentari-orange px-6 py-2.5 text-xs shadow-md">
                Simpan Pengajar
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById('jadwalModalContainer').innerHTML = modalHtml;
  },

  savePengajar(e) {
    e.preventDefault();
    if (!window.auth.canManageData()) return;

    const id = document.getElementById('pengajarEditId')?.value || '';
    const name = window.SecurityUtils.sanitizeText(document.getElementById('inputPengajarName')?.value, 150);
    const nip = window.SecurityUtils.sanitizeText(document.getElementById('inputPengajarNip')?.value, 20).toUpperCase();
    const mustawa = document.getElementById('inputPengajarMustawa')?.value || 'Kullu Tullab';
    const maddah = window.SecurityUtils.sanitizeText(document.getElementById('inputPengajarMaddah')?.value, 150);
    const phone = window.SecurityUtils.sanitizeText(document.getElementById('inputPengajarPhone')?.value, 30);
    const activeCheckbox = document.getElementById('inputPengajarActive');
    const isActive = activeCheckbox ? activeCheckbox.checked : true;

    if (!name || name.length < 2 || !nip || !maddah) {
      window.app.showToast('Harap lengkapi Nama, NIP, dan Maddah pengajar!', 'warning');
      return;
    }
    const dupNip = window.store.getPengajar(true).find(pg => pg.nip.toUpperCase() === nip && pg.id !== id);
    if (dupNip) {
      window.app.showToast(`NIP "${nip}" sudah digunakan oleh ${dupNip.name}!`, 'warning');
      return;
    }

    window.store.savePengajar({
      id: id || undefined,
      name,
      nip,
      mustawa,
      maddah,
      phone,
      isActive
    });

    this.closeModal();
    window.app.showToast('Data pengajar berhasil disimpan & tercatat di Audit Log!', 'success');
    this.render(document.getElementById('moduleContent'));
  },

  togglePengajarActive(id) {
    if (!window.auth.canManageData()) return;
    try {
      const updated = window.store.togglePengajarStatus(id);
      if (updated) {
        const msg = updated.isActive !== false ? `Pengajar ${updated.name} diaktifkan.` : `Pengajar ${updated.name} dinonaktifkan.`;
        window.app.showToast(msg, 'info');
        this.render(document.getElementById('moduleContent'));
      }
    } catch (err) {
      window.app.showToast(err.message, 'warning');
    }
  },

  confirmDeletePengajar(id) {
    if (!window.auth.canManageData()) return;
    const p = window.store.getPengajarById(id);
    if (!p) return;
    if (confirm(`Apakah antum yakin ingin menghapus pengajar "${p.name}"?`)) {
      try {
        window.store.deletePengajar(id);
        window.app.showToast('Data pengajar dihapus & tercatat di Audit Log.', 'info');
        this.render(document.getElementById('moduleContent'));
      } catch (err) {
        window.app.showToast(err.message, 'warning');
      }
    }
  },

  // ==================== JADWAL CRUD ====================

  openJadwalModal(jadwalId = null) {
    if (!window.auth.canManageData()) return;
    const esc = window.escapeHtml;
    const pengajarList = window.store.getPengajar(false);
    const j = jadwalId ? window.store.getJadwal().find(item => item.id === jadwalId) : null;

    const modalHtml = `
      <div id="jadwalModalBackdrop" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 class="font-extrabold text-[#163b2f]">${j ? 'Edit Jadwal Bimbel' : 'Tambah Jadwal Bimbel Baru'}</h3>
            <button type="button" onclick="JadwalModule.closeModal()" aria-label="Tutup modal" class="text-slate-400 hover:text-slate-600">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form onsubmit="JadwalModule.saveJadwal(event)">
            <input type="hidden" id="jadwalEditId" value="${j ? esc(j.id) : ''}">

            <div class="space-y-3 py-4 text-xs">
              <div>
                <label for="inputJadwalMaddah" class="block font-bold text-slate-700 mb-1">Maddah (Mata Pelajaran) *</label>
                <input type="text" id="inputJadwalMaddah" required minlength="2" maxlength="100" value="${j ? esc(j.maddah) : ''}" placeholder="Contoh: Fiqih & Ushul Fiqih" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
              </div>

              <div>
                <label for="inputJadwalPengajar" class="block font-bold text-slate-700 mb-1">Pengajar / Ustaz / Syaikh *</label>
                <select id="inputJadwalPengajar" required class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                  ${pengajarList.map(u => `
                    <option value="${esc(u.id)}" ${j && j.pengajarId === u.id ? 'selected' : ''}>${esc(u.name)} (${esc(u.maddah)})</option>
                  `).join('')}
                </select>
              </div>

              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label for="inputJadwalMustawa" class="block font-bold text-slate-700 mb-1">Mustawa (Tingkat)</label>
                  <select id="inputJadwalMustawa" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                    ${['Tsanawy 2', 'Tsanawy 3', 'DK', 'Kullu Tullab'].map(m => `
                      <option value="${esc(m)}" ${j && j.mustawa === m ? 'selected' : ''}>${esc(m)}</option>
                    `).join('')}
                  </select>
                </div>
                <div>
                  <label for="inputJadwalHari" class="block font-bold text-slate-700 mb-1">Hari</label>
                  <select id="inputJadwalHari" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                    ${['Senin', 'Selasa', 'Rabu', 'Kamis', 'Jum\'at', 'Sabtu', 'Ahad'].map(h => `
                      <option value="${esc(h)}" ${j && j.hari === h ? 'selected' : ''}>${esc(h)}</option>
                    `).join('')}
                  </select>
                </div>
              </div>

              <div>
                <label for="inputJadwalJam" class="block font-bold text-slate-700 mb-1">Waktu (CLT - Africa/Cairo) *</label>
                <input type="text" id="inputJadwalJam" required maxlength="50" value="${j ? esc(j.jam) : '16:00 - 17:30 CLT'}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
              </div>

              <div>
                <label for="inputJadwalRuang" class="block font-bold text-slate-700 mb-1">Ruangan / Tempat *</label>
                <input type="text" id="inputJadwalRuang" required maxlength="80" value="${j ? esc(j.ruang) : 'Kelas Markaz Mentari Ilmu Cairo'}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button type="button" onclick="JadwalModule.closeModal()" class="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-full">
                Batal
              </button>
              <button type="submit" class="btn-mentari-orange px-6 py-2.5 text-xs shadow-md">
                Simpan Jadwal
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById('jadwalModalContainer').innerHTML = modalHtml;
  },

  saveJadwal(e) {
    e.preventDefault();
    if (!window.auth.canManageData()) return;

    const id = document.getElementById('jadwalEditId')?.value || '';
    const maddah = window.SecurityUtils.sanitizeText(document.getElementById('inputJadwalMaddah')?.value, 100);
    const pengajarId = document.getElementById('inputJadwalPengajar')?.value || '';
    const pengajar = window.store.getPengajar(true).find(p => p.id === pengajarId);
    const mustawa = document.getElementById('inputJadwalMustawa')?.value || 'Tsanawy 2';
    const hari = document.getElementById('inputJadwalHari')?.value || 'Senin';
    const jam = window.SecurityUtils.sanitizeText(document.getElementById('inputJadwalJam')?.value, 50);
    const ruang = window.SecurityUtils.sanitizeText(document.getElementById('inputJadwalRuang')?.value, 80);

    if (!maddah || !pengajar || !jam || !ruang) {
      window.app.showToast('Harap lengkapi seluruh field jadwal dengan benar!', 'warning');
      return;
    }

    window.store.saveJadwal({
      id: id || undefined,
      maddah,
      pengajarId: pengajar.id,
      pengajarName: pengajar.name,
      mustawa,
      hari,
      jam,
      ruang
    });

    this.closeModal();
    window.app.showToast('Jadwal bimbel berhasil disimpan & tercatat di Audit Log!', 'success');
    this.render(document.getElementById('moduleContent'));
  },

  confirmDelete(id) {
    if (!window.auth.canManageData()) return;
    const j = window.store.getJadwal().find(item => item.id === id);
    if (!j) return;
    if (confirm(`Hapus jadwal "${j.maddah} (${j.hari})"?`)) {
      window.store.deleteJadwal(id);
      window.app.showToast('Jadwal dihapus & tercatat di Audit Log.', 'info');
      this.render(document.getElementById('moduleContent'));
    }
  },

  closeModal() {
    const container = document.getElementById('jadwalModalContainer');
    if (container) container.innerHTML = '';
  }
};

window.JadwalModule = JadwalModule;
