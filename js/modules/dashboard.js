/**
 * MODULE: DASHBOARD.JS
 * Overview, Analytics, Chart.js integrations, Leaderboards, Sanction Tracker & Dynamic Web Content
 * Markaz Mentari Ilmu Cairo (Mesir)
 */

const DashboardModule = {
  charts: {},

  render(container) {
    const user = window.auth.getCurrentUser();
    if (!user) {
      container.innerHTML = `<div class="p-8 text-center text-slate-500">Silakan login terlebih dahulu.</div>`;
      return;
    }

    const esc = window.escapeHtml;
    const stats = window.store.getDashboardStats();
    const settings = window.store.getSettings();
    const santriList = window.store.getSantri(false);
    const isSantri = window.auth.isSantri();
    const isPengajar = window.auth.isPengajar();
    const isAdmin = window.auth.isAdmin();

    const instName = settings.institutionName || window.APP_CONFIG.INSTITUTION_NAME;
    const tagline = settings.tagline || window.APP_CONFIG.INSTITUTION_TAGLINE;
    const announcement = (settings.announcementText || '').trim();

    let personalSantri = null;
    let personalMutabaahToday = null;
    if (isSantri) {
      personalSantri = window.store.getSantriById(user.id) || santriList[0];
      const today = window.SecurityUtils.getCairoIsoDate(0);
      const listToday = window.store.getMutabaah({ santriId: personalSantri.id, tanggal: today });
      personalMutabaahToday = listToday[0] || null;
    }

    container.innerHTML = `
      ${announcement ? `
        <div class="mb-6 p-4 rounded-2xl bg-[#fff2eb] border border-[#ffd0b8] text-xs text-[#163b2f] flex items-center gap-3 shadow-sm">
          <span class="w-8 h-8 rounded-full bg-[#ff5e14] text-white flex items-center justify-center shrink-0">
            <i class="fas fa-bullhorn"></i>
          </span>
          <div class="flex-1">
            <span class="font-extrabold uppercase tracking-wider text-[10px] text-[#ff5e14] block">Pengumuman Markaz</span>
            <p class="font-semibold text-slate-800 mt-0.5">${esc(announcement)}</p>
          </div>
        </div>
      ` : ''}

      <!-- Greeting Banner (Mentari Ilmu Forest Green & Orange) -->
      <div class="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#0f271f] via-[#163b2f] to-[#1e4d3e] text-white p-6 md:p-8 shadow-xl mb-8 border border-[#235745]">
        <div class="absolute -right-12 -bottom-12 w-64 h-64 bg-[#ff5e14]/15 rounded-full blur-3xl pointer-events-none"></div>
        <div class="absolute right-6 top-6 text-white/10 text-5xl md:text-6xl font-arabic pointer-events-none select-none">
          ${esc(window.APP_CONFIG.INSTITUTION_ARABIC)}
        </div>

        <div class="relative z-10 max-w-3xl">
          <!-- Mentari Ilmu Signature Tagline with 4 Brand Dots -->
          <div class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-xs font-semibold mb-3 border border-white/10">
            <span class="w-2 h-2 rounded-full bg-[#c084fc]"></span>
            <span class="w-2 h-2 rounded-full bg-[#ff5e14]"></span>
            <span class="w-2 h-2 rounded-full bg-[#f59e0b]"></span>
            <span class="w-2 h-2 rounded-full bg-[#38bdf8]"></span>
            <span class="text-white font-bold ml-1">${esc(tagline)}</span>
            <span class="text-slate-300 ml-1">&bull; Cairo, Mesir (CLT)</span>
          </div>

          <h1 class="text-2xl md:text-3xl font-extrabold tracking-tight">
            Ahlan wa Sahlan, ${esc(user.name)}
          </h1>
          <p class="text-slate-200 text-sm md:text-base mt-2 font-normal leading-relaxed">
            ${isAdmin
              ? `Panel Single Super Admin ${esc(instName)} (Muhammad Nasywan Aulia Ilmi). Kontrol penuh atas data santri, dewan pengajar & jadwal, 22 poin mutabaah, sanksi HP, pengaturan web, dan Audit Log.`
              : isPengajar
              ? `Panel Dewan Pengajar & Pembina ${esc(instName)}. Silakan kelola presensi pengajar & santri serta input jurnal materi atau setoran tahfizh hari ini (CLT).`
              : `Pantau laporan 22 poin mutabaah harian, status sanksi HP, presensi bimbel, dan progres setoran hafalan Al-Qur'an antum di ${esc(instName)}.`
            }
          </p>

          <!-- Quick Action Buttons on Banner -->
          <div class="flex flex-wrap items-center gap-3 mt-6 pt-4 border-t border-white/10">
            ${isAdmin ? `
              <button type="button" onclick="window.app.navigateTo('mutabaah')" class="btn-mentari-orange inline-flex items-center gap-2 px-5 py-2.5 text-xs">
                <i class="fas fa-clipboard-check"></i> Validasi 22 Poin (${stats.pendingValidation} Menunggu)
              </button>
              <button type="button" onclick="window.app.navigateTo('audit')" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs transition-all border border-slate-700">
                <i class="fas fa-history text-[#ff5e14]"></i> Audit Log Sistem
              </button>
              <button type="button" onclick="window.app.navigateTo('mutabaah'); setTimeout(() => MutabaahModule.openSettingsModal(), 50)" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-all border border-white/20">
                <i class="fas fa-sliders-h text-[#ff5e14]"></i> Pengaturan Sistem &amp; Konten
              </button>
              <button type="button" onclick="window.exportUtils.printOfficialReport()" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#ff5e14]/20 hover:bg-[#ff5e14]/30 text-orange-200 font-semibold text-xs transition-all border border-[#ff5e14]/40">
                <i class="fas fa-file-pdf"></i> Cetak Rekapitulasi
              </button>
            ` : isPengajar ? `
              <button type="button" onclick="window.app.navigateTo('bimbel')" class="btn-mentari-orange inline-flex items-center gap-2 px-5 py-2.5 text-xs">
                <i class="fas fa-user-check"></i> Input Presensi Bimbel Hari Ini
              </button>
              <button type="button" onclick="window.app.navigateTo('jadwal')" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-all border border-white/20">
                <i class="fas fa-calendar-alt"></i> Jadwal Maddah &amp; Mustawa (CLT)
              </button>
            ` : `
              <button type="button" onclick="window.app.navigateTo('mutabaah')" class="btn-mentari-orange inline-flex items-center gap-2 px-5 py-2.5 text-xs ${personalMutabaahToday ? 'opacity-90' : 'animate-pulse'}">
                <i class="fas fa-check-circle"></i> ${personalMutabaahToday ? 'Perbarui 22 Poin Hari Ini' : 'Isi 22 Poin Mutabaah Hari Ini'}
              </button>
              <button type="button" onclick="window.app.navigateTo('tahfizh')" class="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-all border border-white/20">
                <i class="fas fa-quran"></i> Target &amp; Riwayat Hafalan (30 Juz)
              </button>
            `}
          </div>
        </div>
      </div>

      <!-- Key Metrics Row -->
      ${!isSantri ? `
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
          <!-- Card 1: Total Santri Aktif Cairo -->
          <div class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Santri Aktif</p>
                <h3 class="text-2xl font-black text-[#163b2f] mt-1">${stats.totalSantri} <span class="text-xs font-normal text-slate-400">Santri Cairo</span></h3>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-[#e8f5ed] text-[#163b2f] flex items-center justify-center text-xl">
                <i class="fas fa-user-graduate"></i>
              </div>
            </div>
            <div class="mt-4 flex items-center justify-between text-xs text-[#163b2f] font-semibold">
              <span class="flex items-center gap-1">
                <i class="fas fa-layer-group text-[#ff5e14]"></i> Tsanawy &amp; DK
              </span>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#fff2eb] text-[#ff5e14] border border-[#ffd0b8]">
                ${stats.santriBaruCount} Santri Baru
              </span>
            </div>
          </div>

          <!-- Card 2: Mutabaah Rata-rata & Sanksi HP Alert -->
          <div class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Mutabaah 22 Poin</p>
                <h3 class="text-2xl font-black text-[#163b2f] mt-1">${stats.mutabaahAvgScore}%</h3>
              </div>
              <div class="w-12 h-12 rounded-2xl ${stats.sanctionedToday > 0 ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-[#fff2eb] text-[#ff5e14]'} flex items-center justify-center text-xl">
                <i class="fas ${stats.sanctionedToday > 0 ? 'fa-mobile-alt' : 'fa-pray'}"></i>
              </div>
            </div>
            <div class="mt-4 flex items-center justify-between text-xs">
              <span class="text-[#163b2f] font-bold">
                <i class="fas fa-check-circle mr-1 text-[#ff5e14]"></i> ${stats.validatedToday} Tervalidasi
              </span>
              <span class="${stats.sanctionedToday > 0 ? 'text-red-600 font-black' : 'text-slate-400'}">
                ${stats.sanctionedToday > 0 ? `${stats.sanctionedToday} Sanksi HP` : '0 Sanksi HP'}
              </span>
            </div>
          </div>

          <!-- Card 3: Kehadiran Bimbel -->
          <div class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Presensi Bimbel</p>
                <h3 class="text-2xl font-black text-[#163b2f] mt-1">${stats.bimbelRate}%</h3>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center text-xl">
                <i class="fas fa-chalkboard-teacher"></i>
              </div>
            </div>
            <div class="mt-4 flex items-center text-xs text-sky-700 font-semibold">
              <i class="fas fa-user-check mr-1.5 text-sky-500"></i> Pengajar &amp; Santri Terpantau
            </div>
          </div>

          <!-- Card 4: Setoran Tahfizh -->
          <div class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Setoran Tahfizh</p>
                <h3 class="text-2xl font-black text-[#163b2f] mt-1">${stats.totalSetoranTahfizh} <span class="text-xs font-normal text-slate-400">Total</span></h3>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-[#e8f5ed] text-[#163b2f] flex items-center justify-center text-xl">
                <i class="fas fa-quran"></i>
              </div>
            </div>
            <div class="mt-4 flex items-center text-xs text-[#163b2f] font-semibold">
              <i class="fas fa-star mr-1 text-[#ff5e14]"></i> ${stats.totalSetoranLancar} Predikat Lancar
            </div>
          </div>
        </div>
      ` : `
        <!-- Santri Specific Personal Metrics -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">
          <div class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Mutabaah 22 Poin Hari Ini</p>
                <h3 class="text-xl font-black text-[#163b2f] mt-1">
                  ${personalMutabaahToday ? `${personalMutabaahToday.achievedPoints}/22 Poin (${personalMutabaahToday.score}%)` : 'Belum Diisi'}
                </h3>
              </div>
              <div class="w-12 h-12 rounded-2xl ${personalMutabaahToday?.isSanctioned ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-[#e8f5ed] text-[#163b2f]'} flex items-center justify-center text-xl">
                <i class="fas ${personalMutabaahToday?.isSanctioned ? 'fa-mobile-alt' : 'fa-check'}"></i>
              </div>
            </div>
            <div class="mt-4">
              ${personalMutabaahToday?.isSanctioned ? `
                <div class="p-2.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 font-bold flex items-center gap-1.5">
                  <i class="fas fa-exclamation-triangle"></i> SANKSI: ${esc(personalMutabaahToday.sanctionTeks || 'Penyitaan HP 1 Hari')} (${esc(personalMutabaahToday.sanctionReason)})
                </div>
              ` : `
                <div class="text-xs text-[#163b2f] font-bold flex items-center gap-1">
                  <i class="fas fa-check-circle text-emerald-600"></i> Bebas Sanksi &bull; Istiqomah di Markaz
                </div>
              `}
            </div>
          </div>

          <div class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Capaian Tahfizh Antum</p>
                <h3 class="text-xl font-black text-[#163b2f] mt-1">
                  Juz ${personalSantri?.currentJuz || 0} / <span class="text-slate-400 font-normal">Target ${personalSantri?.targetJuz || 30} Juz</span>
                </h3>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-[#fff2eb] text-[#ff5e14] flex items-center justify-center text-xl">
                <i class="fas fa-quran"></i>
              </div>
            </div>
            <div class="mt-4">
              <div class="w-full bg-slate-100 rounded-full h-2.5">
                <div class="bg-[#ff5e14] h-2.5 rounded-full" style="width: ${Math.min(100, Math.round(((personalSantri?.currentJuz || 0) / (personalSantri?.targetJuz || 30)) * 100))}%"></div>
              </div>
              <p class="text-right text-[11px] text-slate-500 mt-1 font-semibold">${Math.round(((personalSantri?.currentJuz || 0) / (personalSantri?.targetJuz || 30)) * 100)}% dari target tercapai</p>
            </div>
          </div>

          <div class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs font-bold uppercase tracking-wider text-slate-500">Mustawa &amp; Unit Markaz</p>
                <h3 class="text-base font-bold text-slate-800 mt-1">${esc(personalSantri?.mustawa || '-')}</h3>
              </div>
              <div class="w-12 h-12 rounded-2xl bg-[#e8f5ed] text-[#163b2f] flex items-center justify-center text-xl">
                <i class="fas fa-mosque"></i>
              </div>
            </div>
            <div class="mt-4 text-xs text-slate-600 truncate" title="${esc(personalSantri?.unitMarkaz || '')}">
              <i class="fas fa-building text-[#ff5e14] mr-1"></i> ${esc(personalSantri?.unitMarkaz || instName)}
            </div>
          </div>
        </div>
      `}

      <!-- Charts & Visual Analytics Section -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div class="lg:col-span-2 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <h2 class="text-lg font-extrabold text-[#163b2f]">
                ${isSantri ? 'Grafik Konsistensi 22 Poin Mutabaah Antum' : 'Tren Kedisiplinan 22 Poin Santri Markaz'}
              </h2>
              <p class="text-xs text-slate-500">Persentase capaian 22 poin evaluasi ibadah yaumiyah dan kedisiplinan ${esc(instName)}</p>
            </div>
            <div class="inline-flex items-center gap-2 bg-[#e8f5ed] px-3.5 py-1.5 rounded-full text-[#163b2f] text-xs font-bold">
              <i class="fas fa-chart-line text-[#ff5e14]"></i> 7 Hari Terakhir
            </div>
          </div>
          <div class="h-64 sm:h-72 w-full">
            <canvas id="chartMutabaahTrend"></canvas>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between mb-4">
              <h2 class="text-lg font-extrabold text-[#163b2f]">Presensi Bimbel</h2>
              <span class="text-xs text-slate-400">Kumulatif</span>
            </div>
            <p class="text-xs text-slate-500 mb-6">Rasio kehadiran bimbingan Maddah &amp; Mustawa</p>
            <div class="h-52 w-full relative flex items-center justify-center">
              <canvas id="chartBimbelDistribution"></canvas>
            </div>
          </div>
          <div class="grid grid-cols-4 gap-2 pt-4 border-t border-slate-100 text-center mt-4">
            <div><span class="block text-xs font-bold text-[#163b2f]">Hadir</span><span class="text-[11px] text-slate-400">88%</span></div>
            <div><span class="block text-xs font-bold text-[#ff5e14]">Izin</span><span class="text-[11px] text-slate-400">7%</span></div>
            <div><span class="block text-xs font-bold text-sky-600">Sakit</span><span class="text-[11px] text-slate-400">4%</span></div>
            <div><span class="block text-xs font-bold text-red-600">Alpha</span><span class="text-[11px] text-slate-400">1%</span></div>
          </div>
        </div>
      </div>

      <!-- Bottom Row: Top Santri & Recent Tahfizh Submissions -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div class="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h2 class="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <i class="fas fa-award text-[#ff5e14]"></i> Santri Teladan Istiqomah Markaz
              </h2>
              <p class="text-xs text-slate-500">Penilaian 22 poin ibadah, sholat berjamaah tepat waktu, &amp; hafalan Al-Qur'an</p>
            </div>
            <span class="px-3 py-1 rounded-full text-[11px] font-bold bg-[#fff2eb] text-[#ff5e14] border border-[#ffd0b8]">
              Top 4 Santri
            </span>
          </div>

          <div class="space-y-3">
            ${santriList.slice(0, 4).map((s, idx) => `
              <div class="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 hover:border-[#ff5e14]/40 hover:bg-[#fff2eb]/30 transition-all">
                <div class="flex items-center gap-3">
                  <span class="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    idx === 0 ? 'bg-[#ff5e14] text-white shadow-sm' : idx === 1 ? 'bg-slate-300 text-slate-700' : idx === 2 ? 'bg-[#163b2f] text-white' : 'bg-slate-100 text-slate-500'
                  }">
                    ${idx + 1}
                  </span>
                  <div class="w-10 h-10 rounded-full bg-[#163b2f] text-white font-bold text-xs flex items-center justify-center border-2 border-[#ff5e14]">
                    ${esc(s.avatar)}
                  </div>
                  <div>
                    <h4 class="text-sm font-bold text-slate-800 leading-tight">
                      ${esc(s.name)} ${s.isNew ? '<span class="text-[10px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold ml-1">Baru</span>' : ''}
                    </h4>
                    <p class="text-[11px] text-slate-400 mt-0.5">${esc(s.mustawa)} &bull; Capaian: Juz ${Number(s.currentJuz) || 0}</p>
                  </div>
                </div>
                <div class="text-right">
                  <span class="inline-block px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#e8f5ed] text-[#163b2f]">
                    ${98 - (idx * 3)}% Nilai
                  </span>
                  <p class="text-[10px] text-emerald-700 font-bold mt-0.5">Bebas Sanksi</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <div class="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm">
          <div class="flex items-center justify-between mb-6">
            <div>
              <h2 class="text-base font-extrabold text-slate-800 flex items-center gap-2">
                <i class="fas fa-history text-[#163b2f]"></i> Setoran Tahfizh Terakhir
              </h2>
              <p class="text-xs text-slate-500">Catatan setoran santri diuji oleh Syaikh Ibrahim, Syaikh Isa, &amp; Pembina Tahfizh</p>
            </div>
            <button type="button" onclick="window.app.navigateTo('tahfizh')" class="text-xs text-[#ff5e14] hover:text-[#ea4e07] font-bold">
              Lihat Semua &rarr;
            </button>
          </div>

          <div class="divide-y divide-slate-100">
            ${window.store.getTahfizh().slice(0, 4).map(item => `
              <div class="py-3.5 flex items-center justify-between">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-sm text-slate-800">${esc(item.santriName)}</span>
                    <span class="text-xs text-slate-400 font-semibold">&bull; Juz ${Number(item.juz)}</span>
                  </div>
                  <p class="text-xs text-slate-500 mt-0.5">
                    Surah ${esc(item.surah)}: Ayat ${Number(item.ayatMulai)} - ${Number(item.ayatSelesai)}
                  </p>
                  <p class="text-[11px] text-slate-400 italic mt-0.5">Penguji: ${esc(item.musyrif)}</p>
                </div>
                <div class="text-right">
                  <span class="px-3 py-1 rounded-full text-xs font-bold ${
                    item.predikat === 'Lancar' ? 'badge-lancar' : item.predikat === 'Kurang Lancar' ? 'badge-kurang-lancar' : 'badge-ulangi'
                  }">
                    ${esc(item.predikat)}
                  </span>
                  <p class="text-[10px] text-slate-400 mt-1">${esc(item.tanggal)}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    this.renderCharts(isSantri);
  },

  renderCharts(isSantri) {
    if (typeof Chart === 'undefined') return;
    if (this.charts.trend) this.charts.trend.destroy();
    if (this.charts.bimbel) this.charts.bimbel.destroy();

    const ctxTrend = document.getElementById('chartMutabaahTrend');
    const ctxBimbel = document.getElementById('chartBimbelDistribution');

    if (ctxTrend) {
      const labels = ['Sabtu', 'Ahad', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jum\'at'];
      const dataValues = isSantri
        ? [82, 86, 77, 91, 100, 86, 95]
        : [85, 89, 84, 91, 88, 92, 94];

      this.charts.trend = new Chart(ctxTrend, {
        type: 'line',
        data: {
          labels: labels,
          datasets: [{
            label: isSantri ? 'Nilai Mutabaah Antum (%)' : 'Rata-rata Santri Markaz (%)',
            data: dataValues,
            borderColor: '#ff5e14',
            backgroundColor: 'rgba(255, 94, 20, 0.08)',
            fill: true,
            tension: 0.35,
            borderWidth: 3,
            pointBackgroundColor: '#163b2f',
            pointBorderColor: '#ff5e14',
            pointBorderWidth: 2,
            pointRadius: 4,
            pointHoverRadius: 6
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0f271f',
              titleFont: { family: 'Plus Jakarta Sans', size: 12 },
              bodyFont: { family: 'Plus Jakarta Sans', size: 12 },
              padding: 10,
              displayColors: false,
              callbacks: {
                label: (context) => `Kedisiplinan: ${context.parsed.y}%`
              }
            }
          },
          scales: {
            y: {
              min: 60,
              max: 100,
              grid: { color: '#f1f5f9' },
              ticks: {
                callback: (val) => val + '%',
                font: { family: 'Plus Jakarta Sans', size: 11 },
                color: '#64748b'
              }
            },
            x: {
              grid: { display: false },
              ticks: {
                font: { family: 'Plus Jakarta Sans', size: 11 },
                color: '#64748b'
              }
            }
          }
        }
      });
    }

    if (ctxBimbel) {
      this.charts.bimbel = new Chart(ctxBimbel, {
        type: 'doughnut',
        data: {
          labels: ['Hadir', 'Izin', 'Sakit', 'Alpha'],
          datasets: [{
            data: [88, 7, 4, 1],
            backgroundColor: ['#163b2f', '#ff5e14', '#38bdf8', '#ef4444'],
            borderWidth: 3,
            borderColor: '#ffffff',
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '72%',
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: '#0f271f',
              titleFont: { family: 'Plus Jakarta Sans', size: 12 },
              bodyFont: { family: 'Plus Jakarta Sans', size: 12 },
              callbacks: {
                label: (context) => ` ${context.label}: ${context.parsed}%`
              }
            }
          }
        }
      });
    }
  }
};

window.DashboardModule = DashboardModule;
