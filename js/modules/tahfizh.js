/**
 * MODULE: TAHFIZH.JS
 * Quran Memorization Tracker (Tahfizh & Muraja'ah), 30 Juz Visual Matrix, Predikat Grading
 * Markaz Mentari Ilmu Cairo (Mesir)
 */

const QURAN_SURAHS = [
  "Al-Fatihah", "Al-Baqarah", "Ali 'Imran", "An-Nisa'", "Al-Ma'idah", "Al-An'am", "Al-A'raf", "Al-Anfal", "At-Taubah", "Yunus",
  "Hud", "Yusuf", "Ar-Ra'd", "Ibrahim", "Al-Hijr", "An-Nahl", "Al-Isra'", "Al-Kahfi", "Maryam", "Thaha",
  "Al-Anbiya'", "Al-Hajj", "Al-Mu'minun", "An-Nur", "Al-Furqan", "Asy-Syu'ara'", "An-Naml", "Al-Qashash", "Al-'Ankabut", "Ar-Rum",
  "Luqman", "As-Sajdah", "Al-Ahzab", "Saba'", "Fathir", "Yasin", "Ash-Shaffat", "Shad", "Az-Zumar", "Ghafir",
  "Fushshilat", "Asy-Syura", "Az-Zukhruf", "Ad-Dukhan", "Al-Jatsiyah", "Al-Ahqaf", "Muhammad", "Al-Fath", "Al-Hujurat", "Qaf",
  "Adz-Dzariyat", "Ath-Thur", "An-Najm", "Al-Qamar", "Ar-Rahman", "Al-Waqi'ah", "Al-Hadid", "Al-Mujadilah", "Al-Hasyr", "Al-Mumtahanah",
  "Ash-Shaff", "Al-Jumu'ah", "Al-Munafiqun", "At-Taghabun", "Ath-Thalaq", "At-Tahrim", "Al-Mulk", "Al-Qalam", "Al-Haqqah", "Al-Ma'arij",
  "Nuh", "Al-Jinn", "Al-Muzzammil", "Al-Muddatstsir", "Al-Qiyamah", "Al-Insan", "Al-Mursalat", "An-Naba'", "An-Nazi'at", "'Abasa",
  "At-Takwir", "Al-Infithar", "Al-Muthaffifin", "Al-Insyiqaq", "Al-Buruj", "Ath-Thariq", "Al-A'la", "Al-Ghasyiyah", "Al-Fajr", "Al-Balad",
  "Asy-Syams", "Al-Lail", "Adh-Dhuha", "Asy-Syarh", "At-Tin", "Al-'Alaq", "Al-Qadr", "Al-Bayyinah", "Az-Zalzalah", "Al-'Adiyat",
  "Al-Qari'ah", "At-Takatsur", "Al-'Ashr", "Al-Humazah", "Al-Fil", "Quraisy", "Al-Ma'un", "Al-Kautsar", "Al-Kafirun", "An-Nashr",
  "Al-Lahab", "Al-Ikhlash", "Al-Falaq", "An-Nas"
];

const TahfizhModule = {
  selectedSantriId: null,
  filterPredikat: 'ALL',

  render(container) {
    const user = window.auth.getCurrentUser();
    if (!user) return;
    const esc = window.escapeHtml;
    const isSantri = window.auth.isSantri();
    const santriList = window.store.getSantri();

    if (!this.selectedSantriId || (isSantri && this.selectedSantriId !== user.id)) {
      this.selectedSantriId = isSantri ? user.id : santriList[0]?.id;
    }

    const currentSantri = window.store.getSantriById(this.selectedSantriId) || santriList[0];
    const juzList = window.store.getSantri30JuzProgress(currentSantri.id);
    const setoranHistory = window.store.getTahfizh({ santriId: currentSantri.id });

    const completedJuzCount = juzList.filter(j => j.status === 'Lancar').length;

    container.innerHTML = `
      <!-- Header -->
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-2xl font-extrabold text-[#163b2f]">Modul Hafalan Al-Qur'an (Tahfizh)</h1>
            <span class="px-3 py-1 rounded-full text-xs font-bold bg-[#e8f5ed] text-[#163b2f]">30 Juz</span>
          </div>
          <p class="text-sm text-slate-500 mt-1">
            Pencatatan setoran ayat, evaluasi tajwid &amp; makhraj, serta visualisasi progres 30 Juz Markaz Mentari Ilmu Cairo
          </p>
        </div>

        <div class="flex items-center gap-2 flex-wrap">
          ${!isSantri ? `
            <button type="button" onclick="TahfizhModule.openSetoranModal()" class="btn-mentari-orange inline-flex items-center gap-2 px-5 py-2.5 text-xs">
              <i class="fas fa-plus-circle"></i> Input Setoran Harian
            </button>
          ` : `
            <button type="button" onclick="TahfizhModule.openSetoranModal(true)" class="btn-mentari-orange inline-flex items-center gap-2 px-5 py-2.5 text-xs">
              <i class="fas fa-plus"></i> Usulkan / Catat Setoran Mandiri
            </button>
          `}
          <button type="button" onclick="window.exportUtils.printTahfizhCertificate('${esc(currentSantri.id)}')" class="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold text-xs transition-all">
            <i class="fas fa-certificate text-[#ff5e14]"></i> Cetak Kartu Tahfizh
          </button>
        </div>
      </div>

      <!-- Santri Selector Bar (Admin/Pengajar) -->
      ${!isSantri ? `
        <div class="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <label for="tahfizhSantriSelect" class="text-xs font-bold text-[#163b2f]">Pilih Santri Tahfizh:</label>
            <select id="tahfizhSantriSelect" onchange="TahfizhModule.onSantriSelect(this.value)" class="px-3 py-1.5 rounded-full border border-slate-300 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-[#ff5e14]">
              ${santriList.map(s => `
                <option value="${esc(s.id)}" ${s.id === currentSantri.id ? 'selected' : ''}>
                  ${esc(s.name)} ${s.isNew ? '(Baru)' : ''} (${esc(s.mustawa)})
                </option>
              `).join('')}
            </select>
          </div>
          <div class="text-xs text-slate-500">
            Target Santri: <span class="font-bold text-[#163b2f]">${Number(currentSantri.targetJuz)} Juz</span> &bull; Teruji: <span class="font-bold text-[#ff5e14]">${completedJuzCount} Juz Lancar</span>
          </div>
        </div>
      ` : ''}

      <!-- 30 Juz Visual Progress Matrix -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 mb-8">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
          <div>
            <h3 class="text-base font-extrabold text-[#163b2f] flex items-center gap-2">
              <i class="fas fa-th-large text-[#ff5e14]"></i> Peta Visual 30 Juz Al-Qur'an — ${esc(currentSantri.name)}
            </h3>
            <p class="text-xs text-slate-500 mt-0.5">Klik kotak juz untuk melihat detail setoran terakhir atau riwayat</p>
          </div>

          <!-- Legend -->
          <div class="flex items-center gap-3 flex-wrap text-xs">
            <span class="flex items-center gap-1.5"><span class="w-3.5 h-3.5 rounded-md bg-[#163b2f]"></span> Lancar (Mumtaz)</span>
            <span class="flex items-center gap-1.5"><span class="w-3.5 h-3.5 rounded-md bg-[#ff5e14]"></span> Kurang Lancar</span>
            <span class="flex items-center gap-1.5"><span class="w-3.5 h-3.5 rounded-md bg-slate-200"></span> Belum Disetorkan</span>
          </div>
        </div>

        <!-- 30 Juz Grid -->
        <div class="grid grid-cols-5 sm:grid-cols-10 gap-2.5 pt-2">
          ${juzList.map(j => {
            let bgClass = 'bg-slate-100 text-slate-500 border-slate-200';
            if (j.status === 'Lancar') {
              bgClass = 'bg-[#163b2f] text-white font-bold border-[#0f271f] shadow-sm';
            } else if (j.status === 'Kurang Lancar') {
              bgClass = 'bg-[#ff5e14] text-white font-bold border-[#ea4e07] shadow-sm';
            } else if (j.status === 'Sedang') {
              bgClass = 'bg-[#fff2eb] text-[#ff5e14] border-[#ffd0b8] font-bold';
            }

            return `
              <button type="button" onclick="TahfizhModule.openJuzDetail(${Number(j.juz)})"
                class="juz-box p-2.5 rounded-2xl border text-center cursor-pointer transition-transform hover:scale-105 ${bgClass}">
                <span class="block text-[10px] uppercase tracking-wider opacity-80">Juz</span>
                <span class="text-base font-extrabold">${Number(j.juz)}</span>
                <div class="text-[9px] mt-0.5 truncate">${j.status === 'Lancar' ? '&#10003; Mumtaz' : esc(j.status)}</div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <!-- History of Setoran Table -->
      <div class="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div class="p-4 border-b border-slate-100 flex items-center justify-between gap-2 flex-wrap">
          <div class="flex items-center gap-2">
            <h3 class="font-extrabold text-[#163b2f] text-sm">Riwayat Setoran Harian Santri</h3>
            <span class="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">${setoranHistory.length} Setoran</span>
          </div>
          <div class="text-xs text-slate-400">
            Penguji: Syaikh Ibrahim, Syaikh Isa, Muhammad Nasywan Aulia Ilmi, Usth. Nur Khamidah, S.Pt., Ust. Saihek, S.H., Lc.
          </div>
        </div>

        <div class="overflow-x-auto">
          <table class="w-full text-left border-collapse text-xs">
            <thead>
              <tr class="bg-slate-50/70 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                <th class="py-3 px-4">Tanggal</th>
                <th class="py-3 px-4">Surah</th>
                <th class="py-3 px-3 text-center">Juz</th>
                <th class="py-3 px-3 text-center">Ayat</th>
                <th class="py-3 px-4 text-center">Predikat</th>
                <th class="py-3 px-4">Penguji</th>
                <th class="py-3 px-5">Catatan Tajwid &amp; Nasihat</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100 text-slate-700">
              ${setoranHistory.length === 0 ? `
                <tr><td colspan="7" class="py-8 text-center text-slate-400">Belum ada riwayat setoran untuk santri ini.</td></tr>
              ` : setoranHistory.map(item => `
                <tr class="hover:bg-slate-50/80 transition-colors">
                  <td class="py-3 px-4 font-medium text-slate-600">${esc(item.tanggal)}</td>
                  <td class="py-3 px-4 font-bold text-slate-900">${esc(item.surah)}</td>
                  <td class="py-3 px-3 text-center">
                    <span class="inline-block px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-100 text-slate-700">
                      Juz ${Number(item.juz)}
                    </span>
                  </td>
                  <td class="py-3 px-3 text-center font-medium">${Number(item.ayatMulai)} - ${Number(item.ayatSelesai)}</td>
                  <td class="py-3 px-4 text-center">
                    <span class="px-2.5 py-1 rounded-full text-[11px] font-bold ${
                      item.predikat === 'Lancar' ? 'badge-lancar' :
                      item.predikat === 'Kurang Lancar' ? 'badge-kurang-lancar' : 'badge-ulangi'
                    }">
                      ${esc(item.predikat)}
                    </span>
                  </td>
                  <td class="py-3 px-4 font-medium text-slate-800">${esc(item.musyrif)}</td>
                  <td class="py-3 px-5 text-slate-600 italic">
                    ${esc(item.catatanTajwid || '-')}
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Modal Container -->
      <div id="tahfizhModalContainer"></div>
    `;
  },

  onSantriSelect(santriId) {
    this.selectedSantriId = santriId;
    this.render(document.getElementById('moduleContent'));
  },

  openSetoranModal(isSantriSelf = false) {
    const esc = window.escapeHtml;
    const santriList = window.store.getSantri(false);
    const today = window.SecurityUtils.getCairoIsoDate(0);
    const user = window.auth.getCurrentUser();
    if (!user) return;

    const targetSantriId = isSantriSelf ? user.id : (this.selectedSantriId || santriList[0]?.id);
    const defaultExaminer = isSantriSelf ? 'Syaikh Ibrahim' : (user.name || 'Syaikh Ibrahim');

    const modalHtml = `
      <div id="tahfizhModalBackdrop" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
        <div class="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 max-h-[90vh] overflow-y-auto">
          <div class="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h3 class="text-lg font-extrabold text-[#163b2f]">Form Setoran Hafalan Al-Qur'an</h3>
              <p class="text-xs text-slate-500">Catat capaian tahfizh dan catatan tajwid musyrif / masyayikh</p>
            </div>
            <button type="button" onclick="TahfizhModule.closeModal()" aria-label="Tutup modal" class="text-slate-400 hover:text-slate-600">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form id="tahfizhForm" onsubmit="TahfizhModule.saveSetoran(event)">
            <div class="space-y-4 py-4">
              <!-- Santri & Tanggal -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Santri *</label>
                  ${isSantriSelf ? `
                    <input type="hidden" id="modalTahfizhSantriId" value="${esc(user.id)}">
                    <input type="text" value="${esc(user.name)}" disabled class="w-full px-3 py-2 bg-slate-100 rounded-full text-xs font-semibold">
                  ` : `
                    <select id="modalTahfizhSantriId" required class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs font-medium focus:ring-2 focus:ring-[#ff5e14]">
                      ${santriList.map(s => `
                        <option value="${esc(s.id)}" ${s.id === targetSantriId ? 'selected' : ''}>
                          ${esc(s.name)} ${s.isNew ? '(Baru)' : ''}
                        </option>
                      `).join('')}
                    </select>
                  `}
                </div>
                <div>
                  <label for="modalTahfizhDate" class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Setoran *</label>
                  <input type="date" id="modalTahfizhDate" required value="${esc(today)}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                </div>
              </div>

              <!-- Surah & Juz -->
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label for="modalTahfizhSurah" class="block text-xs font-semibold text-slate-700 mb-1">Nama Surah *</label>
                  <select id="modalTahfizhSurah" required class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                    ${QURAN_SURAHS.map((surah, i) => `
                      <option value="${esc(surah)}">${i + 1}. ${esc(surah)}</option>
                    `).join('')}
                  </select>
                </div>
                <div>
                  <label for="modalTahfizhJuz" class="block text-xs font-semibold text-slate-700 mb-1">Juz Ke- (1 - 30) *</label>
                  <input type="number" id="modalTahfizhJuz" min="1" max="30" value="1" required class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                </div>
              </div>

              <!-- Ayat Mulai & Selesai -->
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label for="modalTahfizhAyatMulai" class="block text-xs font-semibold text-slate-700 mb-1">Ayat Mulai *</label>
                  <input type="number" id="modalTahfizhAyatMulai" min="1" max="286" value="1" required class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                </div>
                <div>
                  <label for="modalTahfizhAyatSelesai" class="block text-xs font-semibold text-slate-700 mb-1">Ayat Selesai *</label>
                  <input type="number" id="modalTahfizhAyatSelesai" min="1" max="286" value="20" required class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
                </div>
              </div>

              <!-- Predikat -->
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Predikat Kelancaran *</label>
                <div class="grid grid-cols-3 gap-2">
                  <label class="p-2.5 border rounded-2xl text-center cursor-pointer hover:bg-[#e8f5ed] text-xs">
                    <input type="radio" name="modalPredikat" value="Lancar" checked class="sr-only peer">
                    <span class="block font-bold text-slate-700 peer-checked:text-[#163b2f]">Lancar</span>
                    <span class="text-[10px] text-slate-400">Mumtaz (Lolos)</span>
                  </label>
                  <label class="p-2.5 border rounded-2xl text-center cursor-pointer hover:bg-[#fff2eb] text-xs">
                    <input type="radio" name="modalPredikat" value="Kurang Lancar" class="sr-only peer">
                    <span class="block font-bold text-slate-700 peer-checked:text-[#ff5e14]">Kurang Lancar</span>
                    <span class="text-[10px] text-slate-400">Jayyid (Muraja'ah)</span>
                  </label>
                  <label class="p-2.5 border rounded-2xl text-center cursor-pointer hover:bg-red-50 text-xs">
                    <input type="radio" name="modalPredikat" value="Ulangi" class="sr-only peer">
                    <span class="block font-bold text-slate-700 peer-checked:text-red-700">Ulangi</span>
                    <span class="text-[10px] text-slate-400">I'adah (Tasmi' Ulang)</span>
                  </label>
                </div>
              </div>

              <!-- Musyrif & Catatan -->
              <div>
                <label for="modalTahfizhMusyrif" class="block text-xs font-semibold text-slate-700 mb-1">Musyrif / Penguji *</label>
                <input type="text" id="modalTahfizhMusyrif" required maxlength="150" value="${esc(defaultExaminer)}" class="w-full px-3 py-2 border border-slate-300 rounded-full text-xs">
              </div>

              <div>
                <label for="modalTahfizhNotes" class="block text-xs font-semibold text-slate-700 mb-1">Catatan Tajwid / Makhraj</label>
                <textarea id="modalTahfizhNotes" rows="2" maxlength="400" placeholder="Catatan huruf ghunnah, mad aridh lissukun, atau makhraj huruf..." class="w-full p-2.5 border border-slate-300 rounded-2xl text-xs"></textarea>
              </div>
            </div>

            <!-- Action buttons -->
            <div class="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button type="button" onclick="TahfizhModule.closeModal()" class="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-full">
                Batal
              </button>
              <button type="submit" class="btn-mentari-orange px-6 py-2.5 text-xs shadow-md">
                <i class="fas fa-save mr-1.5"></i> Simpan Setoran
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    document.getElementById('tahfizhModalContainer').innerHTML = modalHtml;
  },

  saveSetoran(e) {
    e.preventDefault();
    const santriId = document.getElementById('modalTahfizhSantriId')?.value || '';
    const tanggal = document.getElementById('modalTahfizhDate')?.value || '';
    const surah = window.SecurityUtils.sanitizeText(document.getElementById('modalTahfizhSurah')?.value, 100);
    const juz = Number(document.getElementById('modalTahfizhJuz')?.value);
    const ayatMulai = Number(document.getElementById('modalTahfizhAyatMulai')?.value);
    const ayatSelesai = Number(document.getElementById('modalTahfizhAyatSelesai')?.value);
    const predikatRadio = document.querySelector('input[name="modalPredikat"]:checked');
    const predikat = predikatRadio ? predikatRadio.value : 'Lancar';
    const musyrif = window.SecurityUtils.sanitizeText(document.getElementById('modalTahfizhMusyrif')?.value, 150);
    const catatanTajwid = window.SecurityUtils.sanitizeText(document.getElementById('modalTahfizhNotes')?.value, 400);

    const santri = window.store.getSantriById(santriId);
    if (!santri) {
      window.app.showToast('Santri tidak valid!', 'warning');
      return;
    }
    if (!window.SecurityUtils.isValidIsoDate(tanggal)) {
      window.app.showToast('Format tanggal tidak valid!', 'warning');
      return;
    }
    if (!QURAN_SURAHS.includes(surah)) {
      window.app.showToast('Nama surah tidak valid!', 'warning');
      return;
    }
    if (isNaN(juz) || juz < 1 || juz > 30) {
      window.app.showToast('Nomor Juz harus antara 1 sampai 30!', 'warning');
      return;
    }
    if (isNaN(ayatMulai) || isNaN(ayatSelesai) || ayatMulai < 1 || ayatSelesai < ayatMulai) {
      window.app.showToast('Ayat Selesai tidak boleh lebih kecil dari Ayat Mulai!', 'warning');
      return;
    }
    if (!musyrif) {
      window.app.showToast('Harap isi nama Musyrif / Penguji!', 'warning');
      return;
    }

    window.store.saveTahfizhSetoran({
      santriId: santri.id,
      santriName: santri.name,
      tanggal,
      surah,
      juz,
      ayatMulai,
      ayatSelesai,
      predikat,
      musyrif,
      catatanTajwid
    });

    this.closeModal();

    if (predikat === 'Lancar' && typeof window.confetti === 'function') {
      window.confetti({ particleCount: 75, spread: 60 });
      window.app.showToast('Barakallahu fiik! Setoran hafalan Lancar (Mumtaz)!', 'success');
    } else {
      window.app.showToast('Setoran hafalan berhasil disimpan!', 'success');
    }

    this.render(document.getElementById('moduleContent'));
  },

  openJuzDetail(juzNumber) {
    const esc = window.escapeHtml;
    const setoranInJuz = window.store.getTahfizh({
      santriId: this.selectedSantriId,
      juz: juzNumber
    });

    const modalHtml = `
      <div id="tahfizhModalBackdrop" class="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
        <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-100">
          <div class="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 class="font-extrabold text-[#163b2f] text-base">Detail Setoran Juz ${Number(juzNumber)}</h3>
            <button type="button" onclick="TahfizhModule.closeModal()" aria-label="Tutup modal" class="text-slate-400 hover:text-slate-600">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="py-4">
            ${setoranInJuz.length === 0 ? `
              <p class="text-xs text-slate-500 text-center py-4">Belum ada riwayat setoran khusus pada Juz ${Number(juzNumber)}.</p>
            ` : `
              <div class="divide-y divide-slate-100">
                ${setoranInJuz.map(s => `
                  <div class="py-2.5">
                    <div class="flex items-center justify-between">
                      <span class="font-bold text-xs text-slate-800">${esc(s.surah)} (Ayat ${Number(s.ayatMulai)}-${Number(s.ayatSelesai)})</span>
                      <span class="text-[10px] font-bold ${s.predikat === 'Lancar' ? 'text-emerald-700' : 'text-amber-700'}">${esc(s.predikat)}</span>
                    </div>
                    <p class="text-[11px] text-slate-400 mt-0.5">${esc(s.tanggal)} &bull; Penguji: ${esc(s.musyrif)}</p>
                    ${s.catatanTajwid ? `<p class="text-[11px] text-slate-600 italic mt-1">"${esc(s.catatanTajwid)}"</p>` : ''}
                  </div>
                `).join('')}
              </div>
            `}
          </div>

          <div class="pt-3 border-t border-slate-100 text-right">
            <button type="button" onclick="TahfizhModule.closeModal()" class="px-5 py-2 rounded-full text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200">
              Tutup
            </button>
          </div>
        </div>
      </div>
    `;

    document.getElementById('tahfizhModalContainer').innerHTML = modalHtml;
  },

  closeModal() {
    const container = document.getElementById('tahfizhModalContainer');
    if (container) container.innerHTML = '';
  }
};

window.TahfizhModule = TahfizhModule;
