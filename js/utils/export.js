/**
 * UTILS: EXPORT.JS
 * Print & PDF Official Report Exporter
 * Markaz Mentari Ilmu Cairo (Mesir)
 */

const exportUtils = {
  printOfficialReport() {
    const esc = window.escapeHtml;
    const cfg = window.APP_CONFIG;
    const settings = window.store.getSettings();
    const stats = window.store.getDashboardStats();
    const santriList = window.store.getSantri(true);

    const instName = settings.institutionName || cfg.INSTITUTION_NAME;
    const instAddr = settings.institutionAddress || cfg.INSTITUTION_ADDRESS;
    const tagline = settings.tagline || cfg.INSTITUTION_TAGLINE;

    const today = new Date().toLocaleDateString('id-ID', {
      timeZone: cfg.TIMEZONE,
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const shortDate = new Date().toLocaleDateString('id-ID', {
      timeZone: cfg.TIMEZONE,
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });

    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      if (window.app) window.app.showToast('Izinkan pop-up browser untuk mencetak laporan resmi Markaz.', 'warning');
      return;
    }

    const htmlContent = `
      <!DOCTYPE html>
      <html lang="id">
      <head>
        <meta charset="UTF-8">
        <title>Laporan Rekapitulasi Resmi - ${esc(instName)}</title>
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;600;700;800&family=Amiri:wght@400;700&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Plus Jakarta Sans', sans-serif; margin: 30px; color: #0f172a; font-size: 11pt; line-height: 1.4; }
          .arabic { font-family: 'Amiri', serif; }
          .header { text-align: center; border-bottom: 3px double #163b2f; padding-bottom: 12px; margin-bottom: 24px; position: relative; }
          .header h1 { margin: 0; font-size: 16pt; color: #163b2f; text-transform: uppercase; letter-spacing: 1px; font-weight: 800; }
          .header h2 { margin: 4px 0 0 0; font-size: 17pt; color: #163b2f; font-weight: normal; }
          .header p { margin: 4px 0 0 0; font-size: 9pt; color: #475569; }
          .tagline { display: inline-block; background: #fff2eb; color: #ff5e14; border: 1px solid #ffd0b8; padding: 2px 10px; border-radius: 9999px; font-weight: bold; font-size: 8pt; margin-top: 6px; }

          .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px; }
          .stat-card { border: 1px solid #cbd5e1; border-radius: 8px; padding: 10px; text-align: center; background: #f8fafc; }
          .stat-card .val { font-size: 16pt; font-weight: bold; color: #ff5e14; }
          .stat-card .lbl { font-size: 9pt; color: #64748b; margin-top: 2px; }

          table { width: 100%; border-collapse: collapse; margin-bottom: 30px; font-size: 10pt; }
          th, td { border: 1px solid #cbd5e1; padding: 7px 10px; text-align: left; }
          th { background-color: #e8f5ed; color: #163b2f; font-weight: bold; }
          .text-center { text-align: center; }

          .signature-section { display: flex; justify-content: space-between; margin-top: 40px; page-break-inside: avoid; gap: 16px; }
          .signature-box { width: 220px; text-align: center; }
          .signature-space { height: 75px; position: relative; }
          .stamp { position: absolute; top: 5px; left: 25px; width: 90px; height: 90px; border: 2px dashed #163b2f; border-radius: 50%; color: #163b2f; font-size: 7pt; font-weight: bold; display: flex; align-items: center; justify-content: center; transform: rotate(-12deg); opacity: 0.7; }

          @media print {
            body { margin: 15mm; }
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <h2 class="arabic">${esc(cfg.INSTITUTION_ARABIC)} &bull; ${esc(cfg.INSTITUTION_COUNTRY_ARABIC)}</h2>
          <h1>SEKOLAH ISLAM TERPADU MENTARI ILMU</h1>
          <p>${esc(instName)}: ${esc(instAddr)}</p>
          <div class="tagline">${esc(tagline)}</div>
          <p style="font-weight: bold; margin-top: 6px; color: #163b2f;">LEMBAR REKAPITULASI RESMI MUTABAAH, BIMBEL, &amp; TAHFIZH SANTRI</p>
          <p style="font-size: 9pt; color: #64748b;">Dicetak pada: ${esc(today)} &bull; Zona Waktu ${esc(cfg.TIMEZONE_LABEL)}</p>
        </div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="val">${Number(stats.totalSantri)}</div>
            <div class="lbl">Santri Aktif Markaz</div>
          </div>
          <div class="stat-card">
            <div class="val">${Number(stats.mutabaahAvgScore)}%</div>
            <div class="lbl">Kedisiplinan 22 Poin</div>
          </div>
          <div class="stat-card">
            <div class="val">${Number(stats.bimbelRate)}%</div>
            <div class="lbl">Kehadiran Bimbel</div>
          </div>
          <div class="stat-card">
            <div class="val">${Number(stats.totalSetoranTahfizh)}</div>
            <div class="lbl">Total Setoran Tahfizh</div>
          </div>
        </div>

        <h3 style="font-size: 11pt; color: #163b2f; margin-bottom: 8px;">Daftar Evaluasi ${santriList.length} Santri Resmi ${esc(instName)}:</h3>
        <table>
          <thead>
            <tr>
              <th style="width: 30px;" class="text-center">No</th>
              <th>Nama Santri</th>
              <th>NIS</th>
              <th>Mustawa</th>
              <th>Unit Markaz (Cairo)</th>
              <th class="text-center">Hafalan Saat Ini</th>
              <th class="text-center">Target Capaian</th>
              <th class="text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            ${santriList.map((s, idx) => `
              <tr>
                <td class="text-center">${idx + 1}</td>
                <td><b>${esc(s.name)}</b> ${s.isNew ? '<span style="color:#ff5e14;font-size:8pt;font-weight:bold;">[BARU]</span>' : ''}</td>
                <td>${esc(s.nis)}</td>
                <td>${esc(s.mustawa)}</td>
                <td>${esc(s.unitMarkaz)}</td>
                <td class="text-center"><b>Juz ${Number(s.currentJuz) || 0}</b></td>
                <td class="text-center">${Number(s.targetJuz) || 30} Juz</td>
                <td class="text-center" style="color: ${s.isActive === false ? '#b91c1c' : '#163b2f'}; font-weight: bold;">${s.isActive === false ? 'Nonaktif' : 'Aktif'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="signature-section">
          <div class="signature-box">
            <p style="margin: 0;">Mengetahui,</p>
            <p style="font-weight: bold; margin: 2px 0 0 0;">Pembina Putri &amp; Tahfizh</p>
            <div class="signature-space"></div>
            <p style="font-weight: bold; border-top: 1px solid #334155; margin: 0; padding-top: 4px;">${esc(cfg.LEADERSHIP.musyrifah)}</p>
            <p style="font-size: 9pt; color: #64748b; margin: 0;">Pembina Markaz Cairo</p>
          </div>

          <div class="signature-box">
            <p style="margin: 0;">Menyetujui,</p>
            <p style="font-weight: bold; margin: 2px 0 0 0;">Pembina &amp; Penguji Tahfizh</p>
            <div class="signature-space">
              <div class="stamp">MARKAZ<br>MENTARI ILMU<br>CAIRO</div>
            </div>
            <p style="font-weight: bold; border-top: 1px solid #334155; margin: 0; padding-top: 4px;">${esc(cfg.LEADERSHIP.musyrifSenior)}</p>
            <p style="font-size: 9pt; color: #64748b; margin: 0;">Dewan Pembina Cairo</p>
          </div>

          <div class="signature-box">
            <p style="margin: 0;">Cairo, ${esc(shortDate)}</p>
            <p style="font-weight: bold; margin: 2px 0 0 0;">Super Admin / Musyrif Utama</p>
            <div class="signature-space"></div>
            <p style="font-weight: bold; border-top: 1px solid #334155; margin: 0; padding-top: 4px;">${esc(cfg.LEADERSHIP.superAdmin)}</p>
            <p style="font-size: 9pt; color: #64748b; margin: 0;">Pengelola Utama Markaz Cairo</p>
          </div>
        </div>

        <script>
          window.onload = function() {
            window.print();
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(htmlContent);
    printWindow.document.close();
  },

  printMutabaahTable() {
    this.printOfficialReport();
  },

  printBimbelReport() {
    this.printOfficialReport();
  },

  printTahfizhCertificate(santriId) {
    const s = window.store.getSantriById(santriId);
    if (!s) return;
    this.printOfficialReport();
  }
};

window.exportUtils = exportUtils;
