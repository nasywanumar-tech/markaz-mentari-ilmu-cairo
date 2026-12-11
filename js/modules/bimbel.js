/**
 * MODULE: BIMBEL.JS
 * Tutoring Attendance (Bimbingan Belajar), Maddah & Mustawa Tracking, Dual Attendance (Pengajar & Santri)
 * Markaz Mentari Ilmu Cairo (Mesir)
 */

const BimbelModule = {
  currentMustawaFilter: 'ALL',

  render(container) {
    const user = window.auth.getCurrentUser();
    if (!user) return;
    const esc = window.escapeHtml;
    const isSantri = window.auth.isSantri();
    const sessions = window.store.getBimbelSessions({ mustawa: this.currentMustawaFilter });
    const jadwalList = window.store.getJadwal();

    if (isSantri) {
      this.renderSantriView(container, user);
      return;
    }

    container.innerHTML = `
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-2xl font-extrabold text-[#163b2f]">Bimbel, Maddah &amp; Mustawa</h1>
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-[#fff2eb] text-[#ff5e14]">Markaz Cairo</span>
          </div>
          <p class="text-sm text-slate-500 mt-1">
            Pencatatan presensi harian pengajar &amp; santri berdasarkan Maddah dan Mustawa (Tsanawy 2, Tsanawy 3, DK, Kullu Tullab)
          </p>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          <button type="button" onclick="BimbelModule.openNewSessionModal()" class="btn-mentari-orange inline-flex items-center gap-2 px-5 py-2.5 text-xs">
            <i class="fas fa-plus-circle"></i> Input Presensi Sesi Baru
          </button>
          <button type="button" onclick="window.exportUtils.printBimbelReport()" class="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-all">
            <i class="fas fa-print"></i> Cetak Jurnal
          </button>
        </div>
      </div>

      <!-- Mustawa Filter Buttons -->
      <div class="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        <span class="text-xs font-bold text-slate-600 mr-2 shrink-0">Filter Tingkatan:</span>
        ${['ALL', 'Tsanawy 2', 'Tsanawy 3', 'DK', 'Kullu Tullab'].map(m => `
          <button type="button" onclick="BimbelModule.setMustawaFilter('${esc(m)}')"
            class="px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 ${
              this.currentMustawaFilter === m
                ? 'bg-[#163b2f] text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }">
            ${m === 'ALL' ? 'Semua Mustawa' : esc(m)}
          </button>
        `).join('')}
      </div>

      <!-- Quick Session Cards Row (Active Classes per Schedule) -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        ${jadwalList.slice(0, 3).map(j => `
          <div class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm hover:border-[#ff5e14]/40 transition-all flex flex-col justify-between">
            <div>
              <div class="flex items-start justify-between mb-2">
                <span class="inline-block px-3 py-1 rounded-full text-[10px] font-bold bg-[#e8f5ed] text-[#163b2f]">
                  ${esc(j.mustawa)} &bull; ${esc(j.hari)}
                </span>
                <span class="text-[11px] text-slate-400 font-semibold">${esc(j.jam)}</span>
              </div>
              <h3 class="font-extrabold text-slate-900 text-base mt-2">${esc(j.maddah)}</h3>
              <p class="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                <i class="fas fa-chalkboard-teacher text-[#ff5e14]"></i> ${esc(j.pengajarName)}
              </p>
            </div>
            <div class="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span class="text-slate-400"><i class="fas fa-map-marker-alt mr-1"></i>${esc(j.ruang)}</span>
              <button type="button" onclick="BimbelModule.openNewSessionModal('${esc(j.id)}')" class="text-[#ff5e14] hover:text-[#ea4e07] font-bold">
                Presensi &rarr;
              </button>
            </div>
          </div>
        `).join('')}
      </div>

      <!-- Session History & Journal Table -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-100 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <h3 class="font-extrabold text-[#163b2f] text-sm">Jurnal Bimbel &amp; Presensi Harian Pengajar-Santri</h3>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#e8f5ed] text-[#163b2f]">${sessions.length} Sesi</span>
          </div>
          <div class="text-xs text-slate-400 hidden sm:block">
            Maddah &amp; Mustawa Markaz Mentari Ilmu Cairo
          </div>
        </div>

        <div class="divide-y divide-slate-100">
          ${sessions.length === 0 ? `
            <div class="p-10 text-center text-slate-400 text-xs">Belum ada sesi bimbingan belajar yang dicatat pada filter ini.</div>
          ` : sessions.map(sess => {
            const counts = { Hadir: 0, Izin: 0, Sakit: 0, Alpha: 0 };
            (sess.attendance || []).forEach(a => {
              if (counts[a.status] !== undefined) counts[a.status]++;
            });

            return `
              <div class="p-5 hover:bg-slate-50/60 transition-colors">
                <div class="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div class="flex-1">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="font-black text-slate-900 text-base">${esc(sess.maddah)}</span>
                      <span class="px-3 py-0.5 rounded-full text-[11px] font-bold bg-[#e8f5ed] text-[#163b2f]">
                        ${esc(sess.mustawa)}
                      </span>
                      <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-600">
                        ${esc(sess.tanggal)}
                      </span>
                    </div>

                    <!-- Teacher Attendance Pill -->
                    <div class="mt-2 flex items-center gap-3 text-xs">
                      <span class="text-slate-600">Pengajar: <b>${esc(sess.pengajarName)}</b></span>
                      <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold ${
                        sess.kehadiranPengajar === 'Hadir' ? 'bg-emerald-100 text-emerald-800' :
                        sess.kehadiranPengajar === 'Izin' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800'
                      }">
                        <i class="fas ${sess.kehadiranPengajar === 'Hadir' ? 'fa-check-circle' : 'fa-info-circle'} text-[10px]"></i>
                        Pengajar: ${esc(sess.kehadiranPengajar || 'Hadir')}
                      </span>
                    </div>

                    <div class="mt-2.5 text-xs text-slate-700 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                      <p class="font-bold text-slate-800 mb-0.5"><i class="fas fa-book-open text-[#ff5e14] mr-1.5"></i>Materi / Diktat yang Diajarkan:</p>
                      <p class="leading-relaxed">${esc(sess.materi || sess.catatanPengajar || 'Pembahasan materi rutin.')}</p>
                    </div>
                  </div>

                  <!-- Attendance Stats for Santri -->
                  <div class="lg:text-right shrink-0">
                    <div class="inline-flex items-center gap-1.5 bg-slate-100 p-1.5 rounded-full text-xs font-bold flex-wrap">
                      <span class="px-2.5 py-1 rounded-full bg-[#163b2f] text-white">${counts.Hadir} Hadir</span>
                      <span class="px-2.5 py-1 rounded-full bg-blue-100 text-blue-800">${counts.Izin} Izin</span>
                      <span class="px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">${counts.Sakit} Sakit</span>
                      <span class="px-2.5 py-1 rounded-full bg-red-100 text-red-800">${counts.Alpha} Alpha</span>
                    </div>
                    <div class="mt-2 flex justify-end">
                      <button type="button" onclick="BimbelModule.openSessionDetailModal('${esc(sess.id)}')" class="px-4 py-1.5 rounded-full border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs">
                        <i class="fas fa-list-ul mr-1 text-[#ff5e14]"></i> Presensi Santri
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Modal Placeholder -->
      <div id="bimbelModalContainer"></div>
    `;
  },

  setMustawaFilter(m) {
    this.currentMustawaFilter = m;
    this.render(document.getElementById('moduleContent'));
  },

  renderSantriView(container, user) {
    const esc = window.escapeHtml;
    const history = window.store.getSantriBimbelHistory(user.id);
    const totalSessions = history.length;
    const hadirCount = history.filter(h => h.status === 'Hadir').length;
    const rate = totalSessions > 0 ? Math.round((hadirCount / totalSessions) * 100) : 100;

    container.innerHTML = `
      <!-- Santri Personal Bimbel View -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 class="text-2xl font-extrabold text-[#163b2f]">Riwayat Kehadiran Bimbel Antum</h1>
          <p class="text-sm text-slate-500 mt-1">Laporan presensi kelas bimbingan belajar Maddah &amp; Mustawa Markaz Mentari Ilmu Cairo</p>
        </div>
        <div class="bg-white px-5 py-2.5 rounded-full border border-slate-200 shadow-sm flex items-center gap-3">
          <span class="text-xs text-slate-500 font-semibold">Tingkat Kehadiran:</span>
          <span class="text-lg font-black text-[#163b2f]">${rate}%</span>
        </div>
      </div>

      <div class="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-100 font-extrabold text-[#163b2f] text-sm">
          Daftar Pertemuan Maddah &amp; Mustawa
        </div>
        <div class="divide-y divide-slate-100">
          ${history.length === 0 ? `
            <div class="p-10 text-center text-slate-400 text-xs">Belum ada riwayat pertemuan bimbel yang tercatat.</div>
          ` : history.map(item => `
            <div class="p-4 flex items-center justify-between gap-4">
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <h4 class="font-extrabold text-sm text-slate-800">${esc(item.maddah)}</h4>
                  <span class="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#e8f5ed] text-[#163b2f]">${esc(item.mustawa)}</span>
                  <span class="text-xs text-slate-400">&bull; ${esc(item.tanggal)}</span>
                </div>
                <p class="text-xs text-slate-600 mt-1">${esc(item.materi || 'Materi reguler.')}</p>
                <p class="text-[11px] text-slate-400 italic mt-0.5">Pengajar: ${esc(item.pengajarName)} (${esc(item.kehadiranPengajar)})</p>
              </div>
              <div class="text-right shrink-0">
                <span class="px-3 py-1 rounded-full text-xs font-bold ${
                  item.status === 'Hadir' ? 'bg-[#e8f5ed] text-[#163b2f]' :
                  item.status === 'Izin' ? 'bg-blue-100 text-blue-800' :
                  item.status === 'Sakit' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                }">
                  ${esc(item.status)}
                </span>
                ${item.note ? `<p class="text-[10px] text-slate-400 mt-1">${esc(item.note)}</p>` : ''}
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  },

  openNewSessionModal(preselectedJadwalId = null) {
    if (!window.auth.canInputBimbel()) return;
    const esc = window.escapeHtml;
    const jadwalList = window.store.getJadwal();
    const santriList = window.store.getSantri(false);
    const today = window.SecurityUtils.getCairoIsoDate(0);

    const targetJadwal = preselectedJadwalId
      ? jadwalList.find(j => j.id === preselectedJadwalId)
      : jadwalList[0];

    const eligibleSantri = targetJadwal && targetJadwal.mustawa !== 'Kullu Tullab'
      ? santriList.filter(s => s.mustawa === targetJadwal.mustawa)
      : santriList;

    const modalHtml = `
      <div id="bimbelModalBackdrop" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-100 max-h-[92vh] overflow-y-auto">
          <div class="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 class="text-lg font-extrabold text-[#163b2f]">Presensi Harian Pengajar &amp; Santri Bimbel</h3>
              <p class="text-xs text-slate-500">Pencatatan daftar hadir Maddah &amp; Mustawa Markaz Mentari Ilmu Cairo</p>
            </div>
            <button type="button" onclick="BimbelModule.closeModal()" aria-label="Tutup modal" class="text-slate-400 hover:text-slate-600 text-lg">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form id="newBimbelForm" onsubmit="BimbelModule.saveNewSession(event)">
            <!-- Maddah & Tanggal -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-b border-slate-100">
              <div>
                <label for="modalJadwalSelect" class="block text-xs font-bold text-slate-700 mb-1">Pilih Maddah &amp; Mustawa *</label>
                <select id="modalJadwalSelect" required onchange="BimbelModule.onJadwalSelectChange(this.value)" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs font-bold text-slate-800 focus:ring-2 focus:ring-[#ff5e14]">
                  ${jadwalList.map(j => `
                    <option value="${esc(j.id)}" ${targetJadwal && targetJadwal.id === j.id ? 'selected' : ''}>
                      [${esc(j.mustawa)}] ${esc(j.maddah)} — ${esc(j.pengajarName)}
                    </option>
                  `).join('')}
                </select>
              </div>
              <div>
                <label for="modalSessionDate" class="block text-xs font-bold text-slate-700 mb-1">Tanggal Pertemuan *</label>
                <input type="date" id="modalSessionDate" required value="${esc(today)}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs font-bold text-slate-800">
              </div>
            </div>

            <!-- Attendance of Pengajar -->
            <div class="py-4 border-b border-slate-100 bg-[#e8f5ed]/40 p-3.5 rounded-2xl mt-3">
              <label class="block text-xs font-extrabold text-[#163b2f] mb-2 flex items-center gap-2">
                <i class="fas fa-user-tie text-[#ff5e14]"></i> Presensi Kehadiran Pengajar Bimbel:
              </label>
              <div class="flex items-center gap-4 text-xs font-bold flex-wrap">
                ${['Hadir', 'Izin', 'Sakit', 'Tugas Luar'].map((st, i) => `
                  <label class="flex items-center gap-1.5 cursor-pointer">
                    <input type="radio" name="kehadiranPengajarRadio" value="${esc(st)}" ${i === 0 ? 'checked' : ''} class="w-4 h-4 text-[#ff5e14]">
                    <span>${esc(st)}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <!-- Materi Pembahasan -->
            <div class="py-4 border-b border-slate-100 space-y-3">
              <div>
                <label for="modalMateriInput" class="block text-xs font-bold text-slate-700 mb-1">Materi / Kitab yang Diajarkan *</label>
                <input type="text" id="modalMateriInput" required minlength="3" maxlength="250" placeholder="Contoh: Bab I'rab Isim Jamak & Latihan Soal..."
                  class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs focus:ring-2 focus:ring-[#ff5e14]">
              </div>
              <div>
                <label for="modalCatatanKelas" class="block text-xs font-bold text-slate-700 mb-1">Catatan Evaluasi / Tugas Santri</label>
                <textarea id="modalCatatanKelas" rows="2" maxlength="400" placeholder="Catatan keaktifan santri dalam memahami materi..."
                  class="w-full p-2.5 border border-slate-300 rounded-2xl text-xs focus:ring-2 focus:ring-[#ff5e14]"></textarea>
              </div>
            </div>

            <!-- Santri Attendance -->
            <div class="py-4">
              <div class="flex items-center justify-between mb-3">
                <h4 class="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                  Presensi Santri (<span id="eligibleCount">${eligibleSantri.length}</span> Santri)
                </h4>
                <button type="button" onclick="BimbelModule.setAllHadir()" class="text-xs text-[#ff5e14] hover:text-[#ea4e07] font-bold">
                  <i class="fas fa-check-double mr-1"></i> Set Semua Hadir
                </button>
              </div>

              <div id="santriAttendanceContainer" class="space-y-2 max-h-60 overflow-y-auto pr-1">
                ${this.renderEligibleSantriRows(eligibleSantri)}
              </div>
            </div>

            <!-- Actions -->
            <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onclick="BimbelModule.closeModal()" class="px-5 py-2.5 rounded-full text-xs font-bold text-slate-600 hover:bg-slate-100">
                Batal
              </button>
              <button type="submit" class="btn-mentari-orange px-6 py-2.5 text-xs shadow-md">
                <i class="fas fa-save mr-1.5"></i> Simpan Sesi Bimbel
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById('bimbelModalContainer').innerHTML = modalHtml;
  },

  renderEligibleSantriRows(eligibleSantri) {
    const esc = window.escapeHtml;
    return eligibleSantri.map(s => `
      <div class="flex items-center justify-between p-2.5 rounded-2xl border border-slate-100 bg-slate-50/50 gap-2 flex-wrap">
        <div>
          <span class="font-bold text-xs text-slate-800">
            ${esc(s.name)} ${s.isNew ? '<span class="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold ml-1">Baru</span>' : ''}
          </span>
          <span class="text-[10px] text-slate-400 block">${esc(s.mustawa)} &bull; ${esc(s.unitMarkaz)}</span>
        </div>
        <div class="flex items-center gap-1.5" data-santri-id="${esc(s.id)}">
          ${['Hadir', 'Izin', 'Sakit', 'Alpha'].map(st => `
            <label class="cursor-pointer text-[11px] font-bold">
              <input type="radio" name="att_${esc(s.id)}" value="${esc(st)}" ${st === 'Hadir' ? 'checked' : ''} class="sr-only peer">
              <span class="px-3 py-1 rounded-full border border-slate-200 text-slate-600 peer-checked:bg-[#ff5e14] peer-checked:text-white peer-checked:border-[#ff5e14] transition-all inline-block">
                ${esc(st)}
              </span>
            </label>
          `).join('')}
        </div>
      </div>
    `).join('');
  },

  onJadwalSelectChange(jadwalId) {
    const jadwalList = window.store.getJadwal();
    const santriList = window.store.getSantri(false);
    const j = jadwalList.find(item => item.id === jadwalId);

    const eligible = j && j.mustawa !== 'Kullu Tullab'
      ? santriList.filter(s => s.mustawa === j.mustawa)
      : santriList;

    const countEl = document.getElementById('eligibleCount');
    if (countEl) countEl.textContent = eligible.length;

    const container = document.getElementById('santriAttendanceContainer');
    if (container) {
      container.innerHTML = this.renderEligibleSantriRows(eligible);
    }
  },

  setAllHadir() {
    const santriList = window.store.getSantri();
    santriList.forEach(s => {
      const radio = document.querySelector(`input[name="att_${s.id}"][value="Hadir"]`);
      if (radio) radio.checked = true;
    });
    window.app.showToast('Semua santri diset Hadir', 'info');
  },

  saveNewSession(e) {
    e.preventDefault();
    if (!window.auth.canInputBimbel()) return;

    const jadwalId = document.getElementById('modalJadwalSelect')?.value || '';
    const tanggal = document.getElementById('modalSessionDate')?.value || '';
    const materi = window.SecurityUtils.sanitizeText(document.getElementById('modalMateriInput')?.value, 250);
    const catatanKelas = window.SecurityUtils.sanitizeText(document.getElementById('modalCatatanKelas')?.value, 400);
    const kehadiranPengajarRadio = document.querySelector('input[name="kehadiranPengajarRadio"]:checked');
    const kehadiranPengajar = kehadiranPengajarRadio ? kehadiranPengajarRadio.value : 'Hadir';

    if (!window.SecurityUtils.isValidIsoDate(tanggal)) {
      window.app.showToast('Tanggal pertemuan tidak valid!', 'warning');
      return;
    }
    if (!materi || materi.length < 3) {
      window.app.showToast('Harap isi materi/kitab yang diajarkan (min. 3 karakter).', 'warning');
      return;
    }

    const jadwalList = window.store.getJadwal();
    const targetJadwal = jadwalList.find(j => j.id === jadwalId);
    if (!targetJadwal) {
      window.app.showToast('Jadwal bimbel tidak ditemukan!', 'warning');
      return;
    }

    const santriList = window.store.getSantri(false);
    const eligibleSantri = targetJadwal.mustawa !== 'Kullu Tullab'
      ? santriList.filter(s => s.mustawa === targetJadwal.mustawa)
      : santriList;

    const attendance = eligibleSantri.map(s => {
      const selectedRadio = document.querySelector(`input[name="att_${s.id}"]:checked`);
      return {
        santriId: s.id,
        santriName: s.name,
        status: selectedRadio ? selectedRadio.value : 'Hadir',
        note: ''
      };
    });

    window.store.saveBimbelSession({
      jadwalId,
      maddah: targetJadwal.maddah,
      mustawa: targetJadwal.mustawa,
      tanggal,
      pengajarId: targetJadwal.pengajarId,
      pengajarName: targetJadwal.pengajarName,
      kehadiranPengajar,
      materi,
      catatanPengajar: catatanKelas,
      attendance
    });

    this.closeModal();
    window.app.showToast('Sesi bimbel, kehadiran pengajar, & presensi santri berhasil disimpan!', 'success');
    this.render(document.getElementById('moduleContent'));
  },

  openSessionDetailModal(sessionId) {
    const esc = window.escapeHtml;
    const session = window.store.getBimbelSessions().find(s => s.id === sessionId);
    if (!session) return;

    const santriList = window.store.getSantri();

    const modalHtml = `
      <div id="bimbelModalBackdrop" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 max-h-[85vh] overflow-y-auto">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 class="font-extrabold text-[#163b2f]">${esc(session.maddah)} (${esc(session.mustawa)})</h3>
              <p class="text-xs text-slate-500">${esc(session.tanggal)} &bull; Pengajar: ${esc(session.pengajarName)} (${esc(session.kehadiranPengajar)})</p>
            </div>
            <button type="button" onclick="BimbelModule.closeModal()" aria-label="Tutup modal" class="text-slate-400 hover:text-slate-600">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="py-3">
            <h4 class="text-xs font-bold text-slate-700 uppercase mb-2">Presensi Santri:</h4>
            <div class="divide-y divide-slate-100 max-h-72 overflow-y-auto">
              ${(session.attendance || []).map(a => {
                const s = santriList.find(st => st.id === a.santriId);
                return `
                  <div class="py-2.5 flex items-center justify-between text-xs">
                    <span class="font-bold text-slate-800">
                      ${esc(s ? s.name : a.santriName)} ${s && s.isNew ? '<span class="text-[9px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold ml-1">Baru</span>' : ''}
                    </span>
                    <span class="px-2.5 py-0.5 rounded-full font-bold ${
                      a.status === 'Hadir' ? 'bg-[#e8f5ed] text-[#163b2f]' :
                      a.status === 'Izin' ? 'bg-blue-100 text-blue-800' :
                      a.status === 'Sakit' ? 'bg-amber-100 text-amber-800' : 'bg-red-100 text-red-800'
                    }">
                      ${esc(a.status)}
                    </span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <div class="pt-3 border-t border-slate-100 text-right">
            <button type="button" onclick="BimbelModule.closeModal()" class="px-5 py-2 rounded-full text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200">
              Tutup
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('bimbelModalContainer').innerHTML = modalHtml;
  },

  closeModal() {
    const container = document.getElementById('bimbelModalContainer');
    if (container) container.innerHTML = '';
  }
};

window.BimbelModule = BimbelModule;
