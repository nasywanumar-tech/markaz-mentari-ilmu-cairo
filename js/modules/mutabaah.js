/**
 * MODULE: MUTABAAH.JS
 * 22 Points Mutabaah Yaumiyah, Automated Sanctions System (Penyitaan HP 1 Hari), Musyrif Validation,
 * & System/Web Content Settings (Single Super Admin Only)
 * Markaz Mentari Ilmu Cairo (Mesir)
 */

const MutabaahModule = {
  currentFilterDate: null,
  currentFilterStatus: 'ALL',
  currentFilterSanction: 'ALL',
  currentSearchQuery: '',

  getTodayDate() {
    if (!this.currentFilterDate) {
      this.currentFilterDate = window.SecurityUtils.getCairoIsoDate(0);
    }
    return this.currentFilterDate;
  },

  render(container) {
    const user = window.auth.getCurrentUser();
    if (!user) return;

    const esc = window.escapeHtml;
    const isAdmin = window.auth.isAdmin();
    const isSantri = window.auth.isSantri();
    const settings = window.store.getSettings();
    const filterDate = this.getTodayDate();

    container.innerHTML = `
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-2xl font-extrabold text-[#163b2f]">Mutabaah Yaumiyah (22 Poin Evaluasi)</h1>
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-[#e8f5ed] text-[#163b2f]">Ibadah &amp; Disiplin</span>
          </div>
          <p class="text-sm text-slate-500 mt-1">
            Standar 22 poin evaluasi ibadah yaumiyah, kedisiplinan Markaz, dan sistem sanksi otomatis ${esc(settings.institutionName || 'Markaz Mentari Ilmu Cairo')}
          </p>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          ${isSantri ? `
            <button type="button" onclick="MutabaahModule.openChecklistModal()" class="btn-mentari-orange inline-flex items-center gap-2 px-5 py-2.5 text-xs">
              <i class="fas fa-edit"></i> Isi 22 Poin Mutabaah Hari Ini
            </button>
          ` : `
            <button type="button" onclick="MutabaahModule.openChecklistModal()" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition-all">
              <i class="fas fa-plus"></i> Input Manual
            </button>
            ${isAdmin ? `
              <button type="button" onclick="MutabaahModule.batchValidateToday()" class="btn-mentari-orange inline-flex items-center gap-2 px-5 py-2.5 text-xs">
                <i class="fas fa-check-double"></i> Validasi Pagi Seluruh Santri
              </button>
              <button type="button" onclick="MutabaahModule.openSettingsModal()" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition-all">
                <i class="fas fa-sliders-h text-[#ff5e14]"></i> Pengaturan Sistem &amp; Sanksi
              </button>
            ` : ''}
          `}
          <button type="button" onclick="window.exportUtils.printMutabaahTable()" class="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-all">
            <i class="fas fa-print"></i> Cetak Rekap
          </button>
        </div>
      </div>

      <!-- Sanction Alert & System Threshold Banner -->
      <div class="rounded-3xl bg-gradient-to-r from-[#163b2f] to-[#1e4d3e] text-white p-4 md:p-5 mb-6 border border-[#235745] shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex items-start gap-3">
          <div class="w-10 h-10 rounded-2xl bg-[#ff5e14] text-white flex items-center justify-center text-lg shrink-0 shadow-sm">
            <i class="fas fa-mobile-alt"></i>
          </div>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h3 class="font-extrabold text-sm text-white">Ketentuan Sanksi Otomatis Penyitaan HP:</h3>
              <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ff5e14] text-white">Batas Minimal: ${Number(settings.minScore)}%</span>
            </div>
            <p class="text-xs text-slate-200 mt-1 leading-relaxed">
              Santri dengan skor di bawah <b>${Number(settings.minScore)}%</b>, atau <b>tidak mengumpulkan HP</b> (Poin 21), atau <b>meninggalkan Subuh awal waktu berjama'ah</b> (Poin 3) otomatis dikenakan sanksi <b>${esc(settings.sanksiTeks)}</b>.
            </p>
          </div>
        </div>

        ${isAdmin ? `
          <button type="button" onclick="MutabaahModule.openSettingsModal()" class="shrink-0 text-xs text-[#ff5e14] bg-white/10 hover:bg-white/20 font-bold px-3 py-1.5 rounded-full border border-white/20 transition-colors">
            Ubah Pengaturan &rarr;
          </button>
        ` : ''}
      </div>

      <!-- Filter Toolbar -->
      <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm mb-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        <div class="flex items-center gap-2 flex-wrap text-xs">
          <label for="filterMutabaahDate" class="font-bold text-slate-700">Tanggal:</label>
          <input type="date" id="filterMutabaahDate" value="${esc(filterDate)}"
            onchange="MutabaahModule.onDateFilterChange(this.value)"
            class="px-3 py-1.5 rounded-full border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#ff5e14]">

          <label for="filterMutabaahStatus" class="font-bold text-slate-700 ml-2">Status:</label>
          <select id="filterMutabaahStatus" onchange="MutabaahModule.onStatusFilterChange(this.value)"
            class="px-3 py-1.5 rounded-full border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#ff5e14]">
            <option value="ALL" ${this.currentFilterStatus === 'ALL' ? 'selected' : ''}>Semua Validasi</option>
            <option value="Tervalidasi" ${this.currentFilterStatus === 'Tervalidasi' ? 'selected' : ''}>Tervalidasi</option>
            <option value="Belum Divalidasi" ${this.currentFilterStatus === 'Belum Divalidasi' ? 'selected' : ''}>Belum Divalidasi</option>
          </select>

          <label for="filterMutabaahSanction" class="font-bold text-slate-700 ml-2">Sanksi HP:</label>
          <select id="filterMutabaahSanction" onchange="MutabaahModule.onSanctionFilterChange(this.value)"
            class="px-3 py-1.5 rounded-full border border-slate-300 font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#ff5e14]">
            <option value="ALL" ${this.currentFilterSanction === 'ALL' ? 'selected' : ''}>Semua Santri</option>
            <option value="SANCTIONED" ${this.currentFilterSanction === 'SANCTIONED' ? 'selected' : ''}>Terkena Sanksi HP</option>
            <option value="SAFE" ${this.currentFilterSanction === 'SAFE' ? 'selected' : ''}>Aman (Bebas Sanksi)</option>
          </select>
        </div>

        <div class="relative w-full lg:w-64">
          <i class="fas fa-search absolute left-3.5 top-2.5 text-slate-400 text-xs"></i>
          <input type="text" placeholder="Cari nama santri Cairo..." value="${esc(this.currentSearchQuery)}"
            onkeyup="MutabaahModule.onSearchChange(this.value)"
            class="w-full pl-9 pr-3 py-1.5 rounded-full border border-slate-300 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#ff5e14]">
        </div>
      </div>

      <!-- Main Rekapitulasi Table -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <h3 class="font-extrabold text-[#163b2f] text-sm">Rekapitulasi Mutabaah Santri Markaz</h3>
            <span id="mutabaahCountBadge" class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#e8f5ed] text-[#163b2f]">Memuat...</span>
          </div>
          <div class="text-xs text-slate-400 hidden sm:block">
            Super Admin: Muhammad Nasywan Aulia Ilmi
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-200 text-slate-600 font-bold uppercase tracking-wider">
                <th class="py-3 px-4">Santri</th>
                <th class="py-3 px-3 text-center">Subuh Jama'ah</th>
                <th class="py-3 px-3 text-center">Tahajud/Witir</th>
                <th class="py-3 px-3 text-center">Al-Qur'an</th>
                <th class="py-3 px-3 text-center">Dzuhur/Ashar</th>
                <th class="py-3 px-3 text-center">Maghrib/Isya</th>
                <th class="py-3 px-3 text-center">Kumpul HP (P21)</th>
                <th class="py-3 px-3 text-center">Poin / 22</th>
                <th class="py-3 px-3 text-center">Status Sanksi</th>
                <th class="py-3 px-3 text-center">Validasi Musyrif</th>
                <th class="py-3 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody id="mutabaahTableBody" class="divide-y divide-slate-100 text-slate-700"></tbody>
          </table>
        </div>
      </div>

      <!-- Modal Container -->
      <div id="mutabaahModalContainer"></div>
    `;

    this.loadTableData();
  },

  loadTableData() {
    const user = window.auth.getCurrentUser();
    if (!user) return;

    const esc = window.escapeHtml;
    const isSantri = window.auth.isSantri();
    const isAdmin = window.auth.isAdmin();

    let records = window.store.getMutabaah({ tanggal: this.getTodayDate() });

    if (isSantri) {
      records = records.filter(r => r.santriId === user.id);
    }
    if (this.currentFilterStatus !== 'ALL') {
      records = records.filter(r => r.statusValidasi === this.currentFilterStatus);
    }
    if (this.currentFilterSanction === 'SANCTIONED') {
      records = records.filter(r => r.isSanctioned);
    } else if (this.currentFilterSanction === 'SAFE') {
      records = records.filter(r => !r.isSanctioned);
    }
    if (this.currentSearchQuery.trim()) {
      const q = this.currentSearchQuery.toLowerCase();
      records = records.filter(r => r.santriName.toLowerCase().includes(q));
    }

    const countBadge = document.getElementById('mutabaahCountBadge');
    if (countBadge) countBadge.textContent = `${records.length} Santri`;

    const tbody = document.getElementById('mutabaahTableBody');
    if (!tbody) return;

    if (records.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="11" class="py-12 text-center text-slate-400">
            <div class="flex flex-col items-center justify-center">
              <i class="fas fa-clipboard-list text-4xl text-slate-300 mb-2"></i>
              <p class="text-sm font-bold text-slate-700">Belum ada mutabaah tercatat pada tanggal ${esc(this.getTodayDate())}</p>
              <p class="text-xs mt-1">Klik tombol "Isi 22 Poin Mutabaah" untuk mencatat ibadah santri</p>
            </div>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = records.map(rec => {
      const items = rec.items || {};
      const isValidated = rec.statusValidasi === 'Tervalidasi';
      const isSanctioned = rec.isSanctioned;

      const renderCheck = (val) => val
        ? `<span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#e8f5ed] text-[#163b2f] font-bold"><i class="fas fa-check text-[10px]"></i></span>`
        : `<span class="inline-flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 text-slate-300 font-bold"><i class="fas fa-times text-[10px]"></i></span>`;

      return `
        <tr class="hover:bg-slate-50/80 transition-colors ${isSanctioned ? 'bg-red-50/30' : ''}">
          <td class="py-3 px-4">
            <div class="font-extrabold text-slate-900">${esc(rec.santriName)}</div>
            <div class="text-[11px] text-slate-400">${esc(rec.tanggal)}</div>
            ${rec.catatanMusyrif ? `<div class="text-[11px] text-[#163b2f] italic mt-0.5"><i class="fas fa-comment-alt mr-1"></i>"${esc(rec.catatanMusyrif)}"</div>` : ''}
          </td>
          <td class="py-3 px-3 text-center">${renderCheck(items.p3_subuh_jamaah)}</td>
          <td class="py-3 px-3 text-center">${renderCheck(items.p1_tahajud)}</td>
          <td class="py-3 px-3 text-center">${renderCheck(items.p7_baca_quran)}</td>
          <td class="py-3 px-3 text-center">${renderCheck(items.p9_dzuhur_jamaah && items.p11_ashar_jamaah)}</td>
          <td class="py-3 px-3 text-center">${renderCheck(items.p13_maghrib_jamaah && items.p15_isya_jamaah)}</td>
          <td class="py-3 px-3 text-center">
            ${items.p21_pengumpulan_hp
              ? `<span class="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">Terkumpul</span>`
              : `<span class="px-2 py-0.5 rounded-full bg-red-100 text-red-800 font-bold text-[10px] animate-pulse">Lupa/Belum</span>`}
          </td>
          <td class="py-3 px-3 text-center">
            <span class="font-extrabold text-sm ${rec.score >= 80 ? 'text-[#163b2f]' : rec.score >= 70 ? 'text-blue-600' : 'text-red-600 font-black'}">
              ${Number(rec.achievedPoints) || 0}/22 (${Number(rec.score) || 0}%)
            </span>
          </td>
          <td class="py-3 px-3 text-center">
            ${isSanctioned ? `
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black bg-red-100 text-red-700 border border-red-300 animate-pulse" title="${esc(rec.sanctionReason)}">
                <i class="fas fa-exclamation-triangle"></i> ${esc(rec.sanctionTeks || 'Sanksi HP 1 Hari')}
              </span>
              <div class="text-[9px] text-red-600 mt-0.5 max-w-[130px] truncate mx-auto">${esc(rec.sanctionReason || 'Pelanggaran target')}</div>
            ` : `
              <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-[#e8f5ed] text-[#163b2f] border border-[#b7dfc8]">
                <i class="fas fa-check"></i> Bebas Sanksi
              </span>
            `}
          </td>
          <td class="py-3 px-3 text-center">
            <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
              isValidated ? 'bg-[#e8f5ed] text-[#163b2f]' : 'bg-[#fff2eb] text-[#ff5e14]'
            }">
              <i class="fas ${isValidated ? 'fa-check-circle' : 'fa-clock'}"></i>
              ${esc(rec.statusValidasi)}
            </span>
            ${isValidated ? `<div class="text-[9px] text-slate-400 mt-0.5">${esc(rec.divalidasiOleh || 'Musyrif')}</div>` : ''}
          </td>
          <td class="py-3 px-4 text-center">
            <div class="inline-flex items-center gap-1">
              ${isAdmin ? `
                <button type="button" onclick="MutabaahModule.openValidateModal('${esc(rec.id)}')" title="Validasi Super Admin"
                  class="p-1.5 rounded-full hover:bg-[#e8f5ed] text-[#163b2f] transition-colors">
                  <i class="fas fa-stamp text-sm"></i>
                </button>
              ` : ''}
              <button type="button" onclick="MutabaahModule.openChecklistModal('${esc(rec.id)}')" title="Lihat / Edit Checklist 22 Poin"
                class="p-1.5 rounded-full hover:bg-slate-100 text-slate-600 transition-colors">
                <i class="fas fa-edit text-sm"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  onDateFilterChange(val) {
    if (window.SecurityUtils.isValidIsoDate(val)) {
      this.currentFilterDate = val;
      this.loadTableData();
    }
  },

  onStatusFilterChange(val) {
    this.currentFilterStatus = val;
    this.loadTableData();
  },

  onSanctionFilterChange(val) {
    this.currentFilterSanction = val;
    this.loadTableData();
  },

  onSearchChange(val) {
    this.currentSearchQuery = val;
    this.loadTableData();
  },

  batchValidateToday() {
    if (!window.auth.canValidateMutabaah()) return;
    const user = window.auth.getCurrentUser();
    const musyrifName = user ? user.name : window.APP_CONFIG.LEADERSHIP.superAdmin;
    const date = this.getTodayDate();
    const count = window.store.batchValidateMutabaah(date, musyrifName);
    if (count > 0) {
      window.app.showToast(`Berhasil memvalidasi ${count} santri untuk tanggal ${date}!`, 'success');
      this.loadTableData();
    } else {
      window.app.showToast('Semua catatan pada tanggal ini sudah tervalidasi.', 'info');
    }
  },

  openChecklistModal(recordId = null) {
    const user = window.auth.getCurrentUser();
    if (!user) return;
    const esc = window.escapeHtml;
    const isSantri = window.auth.isSantri();
    const santriList = window.store.getSantri(false);
    const settings = window.store.getSettings();
    let currentRecord = null;

    if (recordId) {
      currentRecord = window.store.getMutabaah().find(r => r.id === recordId);
      if (isSantri && currentRecord && currentRecord.santriId !== user.id) {
        window.app.showToast('Akses ditolak: Anda hanya dapat mengubah data mutabaah pribadi.', 'warning');
        return;
      }
    } else if (isSantri) {
      const today = this.getTodayDate();
      const recs = window.store.getMutabaah({ santriId: user.id, tanggal: today });
      if (recs.length > 0) currentRecord = recs[0];
    }

    const items = currentRecord ? currentRecord.items : {};
    const targetSantriId = currentRecord ? currentRecord.santriId : (isSantri ? user.id : santriList[0]?.id);
    const targetDate = currentRecord ? currentRecord.tanggal : this.getTodayDate();

    const categories = {};
    window.MUTABAAH_22_ITEMS.forEach(p => {
      if (!categories[p.category]) categories[p.category] = [];
      categories[p.category].push(p);
    });

    const modalHtml = `
      <div id="checklistModalBackdrop" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 max-h-[92vh] overflow-y-auto">
          <div class="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <div class="flex items-center gap-2">
                <h3 class="text-lg font-extrabold text-[#163b2f]">Checklist 22 Poin Mutabaah Yaumiyah</h3>
                <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#ff5e14] text-white">Markaz Cairo</span>
              </div>
              <p class="text-xs text-slate-500 mt-0.5">Evaluasi ibadah harian &amp; kedisiplinan santri Markaz Mentari Ilmu Cairo</p>
            </div>
            <button type="button" onclick="MutabaahModule.closeModal()" aria-label="Tutup modal" class="text-slate-400 hover:text-slate-600 text-lg">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form id="mutabaah22Form" onsubmit="MutabaahModule.saveChecklistForm(event)">
            <input type="hidden" id="modalRecordId" value="${currentRecord ? esc(currentRecord.id) : ''}">

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-slate-100">
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">Nama Santri *</label>
                ${isSantri ? `
                  <input type="hidden" id="modalSantriId" value="${esc(user.id)}">
                  <input type="text" value="${esc(user.name)} (${esc(user.nis || '')})" disabled class="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-full text-xs font-bold text-slate-700">
                ` : `
                  <select id="modalSantriId" required class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs font-bold text-slate-800 focus:ring-2 focus:ring-[#ff5e14]">
                    ${santriList.map(s => `
                      <option value="${esc(s.id)}" ${s.id === targetSantriId ? 'selected' : ''}>
                        ${esc(s.name)} ${s.isNew ? '(Baru)' : ''} (${esc(s.nis)})
                      </option>
                    `).join('')}
                  </select>
                `}
              </div>
              <div>
                <label for="modalTanggal" class="block text-xs font-bold text-slate-700 mb-1">Tanggal Ibadah *</label>
                <input type="date" id="modalTanggal" required value="${esc(targetDate)}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs font-bold text-slate-800 focus:ring-2 focus:ring-[#ff5e14]">
              </div>
            </div>

            <div class="my-3 p-3 rounded-2xl bg-[#fff2eb] border border-[#ffd0b8] flex items-center justify-between text-xs text-slate-700">
              <div class="flex items-center gap-2">
                <i class="fas fa-exclamation-circle text-[#ff5e14] text-base"></i>
                <span>Pastikan minimal <b>${Number(settings.minScore)}%</b> tercapai dan <b>Poin 21 (Pengumpulan HP)</b> diceklis untuk menghindari sanksi.</span>
              </div>
            </div>

            <div class="space-y-4 py-2">
              ${Object.keys(categories).map(catName => `
                <div class="p-4 rounded-2xl border border-slate-100 bg-slate-50/50">
                  <h4 class="text-xs font-extrabold uppercase tracking-wider text-[#163b2f] mb-2.5 flex items-center gap-2">
                    <span class="w-2 h-2 rounded-full bg-[#ff5e14]"></span> ${esc(catName)}
                  </h4>
                  <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    ${categories[catName].map(item => {
                      const isChecked = items[item.id] !== undefined ? items[item.id] : true;
                      return `
                        <label class="flex items-center gap-2.5 p-2 rounded-xl bg-white border border-slate-200/80 hover:border-[#ff5e14]/50 cursor-pointer text-xs transition-colors">
                          <input type="checkbox" id="${esc(item.id)}" ${isChecked ? 'checked' : ''} class="w-4 h-4 text-[#ff5e14] rounded focus:ring-[#ff5e14] cursor-pointer">
                          <span class="font-medium text-slate-800 ${item.critical ? 'font-bold text-[#163b2f]' : ''}">${esc(item.label)}</span>
                        </label>
                      `;
                    }).join('')}
                  </div>
                </div>
              `).join('')}
            </div>

            <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onclick="MutabaahModule.closeModal()" class="px-5 py-2.5 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100">
                Batal
              </button>
              <button type="submit" class="btn-mentari-orange px-6 py-2.5 text-xs shadow-md">
                <i class="fas fa-save mr-1.5"></i> Simpan Mutabaah 22 Poin
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById('mutabaahModalContainer').innerHTML = modalHtml;
  },

  saveChecklistForm(e) {
    e.preventDefault();
    const id = document.getElementById('modalRecordId')?.value || '';
    const santriId = document.getElementById('modalSantriId')?.value || '';
    const tanggal = document.getElementById('modalTanggal')?.value || '';

    const santri = window.store.getSantriById(santriId);
    if (!santri) {
      window.app.showToast('Data santri tidak valid!', 'warning');
      return;
    }
    if (!window.SecurityUtils.isValidIsoDate(tanggal)) {
      window.app.showToast('Format tanggal ibadah tidak valid!', 'warning');
      return;
    }

    const items = {};
    window.MUTABAAH_22_ITEMS.forEach(p => {
      items[p.id] = Boolean(document.getElementById(p.id)?.checked);
    });

    const saved = window.store.saveMutabaah({
      id: id || undefined,
      santriId: santri.id,
      santriName: santri.name,
      tanggal,
      items
    });

    this.currentFilterDate = tanggal;
    const filterDateInput = document.getElementById('filterMutabaahDate');
    if (filterDateInput) filterDateInput.value = tanggal;

    this.closeModal();

    if (saved.isSanctioned) {
      window.app.showToast(`Catatan disimpan: Skor ${saved.score}%. Santri terkena ${saved.sanctionTeks}!`, 'warning');
    } else if (saved.score === 100 && typeof window.confetti === 'function') {
      window.confetti({ particleCount: 100, spread: 70 });
      window.app.showToast('MasyaAllah! Skor 22 Poin Mutabaah 100% Sempurna!', 'success');
    } else {
      window.app.showToast(`Mutabaah berhasil disimpan dengan skor ${saved.score}% (Aman/Bebas Sanksi).`, 'success');
    }

    this.loadTableData();
  },

  openSettingsModal() {
    if (!window.auth.canConfigureSettings()) return;
    const esc = window.escapeHtml;
    const settings = window.store.getSettings();

    const modalHtml = `
      <div id="settingsModalBackdrop" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 max-h-[92vh] overflow-y-auto">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 class="text-base font-extrabold text-[#163b2f] flex items-center gap-2">
              <i class="fas fa-sliders-h text-[#ff5e14]"></i> Pengaturan Sistem, Evaluasi &amp; Konten Web
            </h3>
            <button type="button" onclick="MutabaahModule.closeModal()" aria-label="Tutup modal" class="text-slate-400 hover:text-slate-600">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form onsubmit="MutabaahModule.saveSettings(event)" class="py-4 space-y-4 text-xs">
            <div class="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
              <h4 class="font-extrabold text-[#163b2f] uppercase tracking-wider text-[10px]">1. Parameter Evaluasi Mutabaah &amp; Sanksi</h4>
              <div>
                <label for="settingMinScore" class="block font-bold text-slate-700 mb-1">Batas Minimal Skor Mutabaah (%)</label>
                <input type="number" id="settingMinScore" min="10" max="100" value="${Number(settings.minScore)}" required class="w-full px-3 py-2 border border-slate-300 rounded-full font-bold text-slate-800 focus:ring-2 focus:ring-[#ff5e14]">
              </div>
              <div>
                <label for="settingSanksiTeks" class="block font-bold text-slate-700 mb-1">Redaksi Sanksi Otomatis</label>
                <input type="text" id="settingSanksiTeks" value="${esc(settings.sanksiTeks)}" required maxlength="100" class="w-full px-3 py-2 border border-slate-300 rounded-full font-bold text-slate-800 focus:ring-2 focus:ring-[#ff5e14]">
              </div>
              <div class="space-y-1.5 pt-1">
                <label class="flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" id="settingWajibHP" ${settings.wajibPengumpulanHP ? 'checked' : ''} class="w-4 h-4 text-[#ff5e14] rounded">
                  <span class="font-bold text-slate-700">Wajib Pengumpulan HP (Poin 21)</span>
                </label>
                <label class="flex items-center gap-2.5 cursor-pointer">
                  <input type="checkbox" id="settingWajibSubuh" ${settings.wajibSubuhJamaah ? 'checked' : ''} class="w-4 h-4 text-[#ff5e14] rounded">
                  <span class="font-bold text-slate-700">Wajib Subuh Awal Waktu + Jama'ah (Poin 3)</span>
                </label>
              </div>
            </div>

            <div class="p-3.5 rounded-2xl bg-[#e8f5ed]/40 border border-[#b7dfc8] space-y-3">
              <h4 class="font-extrabold text-[#163b2f] uppercase tracking-wider text-[10px]">2. Pengaturan Tampilan &amp; Konten Web</h4>
              <div>
                <label for="settingInstName" class="block font-bold text-slate-700 mb-1">Nama Lembaga</label>
                <input type="text" id="settingInstName" value="${esc(settings.institutionName || 'Markaz Mentari Ilmu Cairo')}" required maxlength="150" class="w-full px-3 py-2 border border-slate-300 rounded-full font-bold text-slate-800">
              </div>
              <div>
                <label for="settingInstAddress" class="block font-bold text-slate-700 mb-1">Alamat Markaz</label>
                <input type="text" id="settingInstAddress" value="${esc(settings.institutionAddress || 'Hay Sabi & Hay Asyir, Nasr City, Cairo - Republik Arab Mesir')}" required maxlength="250" class="w-full px-3 py-2 border border-slate-300 rounded-full text-slate-800">
              </div>
              <div>
                <label for="settingTagline" class="block font-bold text-slate-700 mb-1">Tagline / Slogan</label>
                <input type="text" id="settingTagline" value="${esc(settings.tagline || '#GrowingMinds with Islamic Value')}" required maxlength="120" class="w-full px-3 py-2 border border-slate-300 rounded-full text-slate-800">
              </div>
              <div>
                <label for="settingAnnouncement" class="block font-bold text-slate-700 mb-1">Banner Pengumuman Markaz (Opsional)</label>
                <textarea id="settingAnnouncement" rows="2" maxlength="300" placeholder="Kosongkan jika tidak ada pengumuman aktif di Dashboard..." class="w-full p-2.5 border border-slate-300 rounded-2xl text-xs">${esc(settings.announcementText || '')}</textarea>
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button type="button" onclick="MutabaahModule.closeModal()" class="px-4 py-2 rounded-full font-bold text-slate-600 hover:bg-slate-100">
                Batal
              </button>
              <button type="submit" class="btn-mentari-orange px-5 py-2.5 text-xs shadow-md">
                Simpan &amp; Terapkan
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById('mutabaahModalContainer').innerHTML = modalHtml;
  },

  saveSettings(e) {
    e.preventDefault();
    if (!window.auth.canConfigureSettings()) return;

    const minScore = Number(document.getElementById('settingMinScore')?.value);
    const sanksiTeks = window.SecurityUtils.sanitizeText(document.getElementById('settingSanksiTeks')?.value, 100);
    const wajibPengumpulanHP = Boolean(document.getElementById('settingWajibHP')?.checked);
    const wajibSubuhJamaah = Boolean(document.getElementById('settingWajibSubuh')?.checked);

    const institutionName = window.SecurityUtils.sanitizeText(document.getElementById('settingInstName')?.value, 150);
    const institutionAddress = window.SecurityUtils.sanitizeText(document.getElementById('settingInstAddress')?.value, 250);
    const tagline = window.SecurityUtils.sanitizeText(document.getElementById('settingTagline')?.value, 120);
    const announcementText = window.SecurityUtils.sanitizeText(document.getElementById('settingAnnouncement')?.value, 300);

    if (isNaN(minScore) || minScore < 10 || minScore > 100) {
      window.app.showToast('Batas skor minimal harus antara 10% sampai 100%!', 'warning');
      return;
    }
    if (!sanksiTeks || !institutionName || !institutionAddress) {
      window.app.showToast('Redaksi sanksi, nama lembaga, dan alamat tidak boleh kosong!', 'warning');
      return;
    }

    const user = window.auth.getCurrentUser();
    const updater = user ? user.name : window.APP_CONFIG.LEADERSHIP.superAdmin;

    window.store.saveSettings({
      id: 1,
      minScore,
      sanksiTeks,
      wajibPengumpulanHP,
      wajibSubuhJamaah,
      institutionName,
      institutionAddress,
      tagline,
      announcementText,
      updatedBy: updater
    });

    this.closeModal();
    if (window.app) {
      window.app.applyDynamicSiteContent();
      window.app.showToast('Pengaturan sistem & konten diperbarui serta tercatat di Audit Log!', 'success');
      window.app.navigateTo(window.app.currentRoute || 'mutabaah');
    }
  },

  openValidateModal(recordId) {
    if (!window.auth.canValidateMutabaah()) return;
    const esc = window.escapeHtml;
    const record = window.store.getMutabaah().find(r => r.id === recordId);
    if (!record) return;

    const modalHtml = `
      <div id="validateModalBackdrop" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 class="text-base font-extrabold text-[#163b2f] flex items-center gap-2">
              <i class="fas fa-stamp text-[#ff5e14]"></i> Validasi Musyrif Subuh
            </h3>
            <button type="button" onclick="MutabaahModule.closeModal()" aria-label="Tutup modal" class="text-slate-400 hover:text-slate-600">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="py-4 space-y-3">
            <div class="bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
              <p class="text-xs text-slate-500">Nama Santri:</p>
              <h4 class="font-extrabold text-slate-800 text-sm">${esc(record.santriName)}</h4>
              <p class="text-xs text-slate-500 mt-1">
                Poin: <b>${Number(record.achievedPoints)}/22 (${Number(record.score)}%)</b> &bull;
                Status: <span class="font-bold ${record.isSanctioned ? 'text-red-600' : 'text-[#163b2f]'}">${record.isSanctioned ? 'Terkena Sanksi HP' : 'Aman'}</span>
              </p>
            </div>

            <div>
              <label for="musyrifNotesInput" class="block text-xs font-semibold text-slate-700 mb-1">Catatan Musyrif:</label>
              <textarea id="musyrifNotesInput" rows="3" maxlength="400" placeholder="Nasihat kedisiplinan dan pembinaan santri..."
                class="w-full p-2.5 text-xs border border-slate-300 rounded-2xl focus:ring-2 focus:ring-[#ff5e14] focus:outline-none">${esc(record.catatanMusyrif || '')}</textarea>
            </div>
          </div>

          <div class="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
            <button type="button" onclick="MutabaahModule.closeModal()" class="px-4 py-2 rounded-full text-xs font-medium text-slate-600 hover:bg-slate-100">
              Tutup
            </button>
            <button type="button" onclick="MutabaahModule.confirmValidation('${esc(record.id)}')" class="btn-mentari-orange px-5 py-2.5 text-xs shadow-md">
              <i class="fas fa-check-circle mr-1.5"></i> Terapkan Validasi
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('mutabaahModalContainer').innerHTML = modalHtml;
  },

  confirmValidation(recordId) {
    if (!window.auth.canValidateMutabaah()) return;
    const user = window.auth.getCurrentUser();
    const musyrifName = user ? user.name : window.APP_CONFIG.LEADERSHIP.superAdmin;
    const notes = document.getElementById('musyrifNotesInput')?.value || '';
    window.store.validateMutabaah(recordId, musyrifName, notes);
    this.closeModal();
    window.app.showToast('Mutabaah berhasil divalidasi & tercatat di Audit Log!', 'success');
    this.loadTableData();
  },

  closeModal() {
    const container = document.getElementById('mutabaahModalContainer');
    if (container) container.innerHTML = '';
  }
};

window.MutabaahModule = MutabaahModule;
