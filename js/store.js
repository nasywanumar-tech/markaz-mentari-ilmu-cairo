/**
 * STORE.JS - Central Data Management, Single Admin Guard, Audit Log & LocalStorage Persistence
 * Markaz Mentari Ilmu Cairo (Hay Sabi & Hay Asyir, Nasr City, Cairo - Mesir)
 * Selaras dengan schema.sql (users, santri, pengajar, jadwal_bimbel,
 * mutabaah_yaumiyah, sesi_bimbel, absensi_bimbel_santri, setoran_tahfizh, system_settings, audit_logs).
 */

const STORAGE_KEYS = {
  USERS: 'mmic_users_cairo_v5',
  SANTRI: 'mmic_santri_cairo_v5',
  PENGAJAR: 'mmic_pengajar_cairo_v5',
  JADWAL: 'mmic_jadwal_cairo_v5',
  MUTABAAH: 'mmic_mutabaah_cairo_v5',
  BIMBEL: 'mmic_bimbel_cairo_v5',
  TAHFIZH: 'mmic_tahfizh_cairo_v5',
  SETTINGS: 'mmic_settings_cairo_v5',
  AUDIT_LOGS: 'mmic_audit_logs_cairo_v5'
};

// 22 POIN MUTABAAH YAUMIYAH RESMI MARKAZ MENTARI ILMU CAIRO
const MUTABAAH_22_ITEMS = [
  { id: 'p1_tahajud', label: '1. Tahajud dan Witir (minimal 4 kali)', category: 'Sholat Malam & Witir' },
  { id: 'p2_qobliah_subuh', label: '2. Qobliah Subuh (Gab. 4)', category: 'Sholat Fardhu & Rawatib' },
  { id: 'p3_subuh_jamaah', label: '3. Subuh awal waktu + Jama\'ah (Gab. 4)', category: 'Sholat Fardhu & Rawatib', critical: true },
  { id: 'p4_halaqah_subuh', label: '4. Halaqah ba\'da subuh (2)', category: 'Halaqah & Al-Qur\'an' },
  { id: 'p5_dhuha', label: '5. Sholat Dhuha (2)', category: 'Sholat Sunnah' },
  { id: 'p6_piket_harian', label: '6. Piket harian (2)', category: 'Kebersihan & Kedisiplinan' },
  { id: 'p7_baca_quran', label: '7. Membaca al-Qur\'an', category: 'Halaqah & Al-Qur\'an' },
  { id: 'p8_qobliah_dzuhur', label: '8. Qobliah Dzuhur (Gab. 4)', category: 'Sholat Fardhu & Rawatib' },
  { id: 'p9_dzuhur_jamaah', label: '9. Dzuhur awal waktu + Jama\'ah (Gab. 4)', category: 'Sholat Fardhu & Rawatib' },
  { id: 'p10_badiyah_dzuhur', label: '10. Ba\'diyah Dzuhur (Gab. 4)', category: 'Sholat Fardhu & Rawatib' },
  { id: 'p11_ashar_jamaah', label: '11. Ashar awal waktu + Jama\'ah (Gab. 4)', category: 'Sholat Fardhu & Rawatib' },
  { id: 'p12_belajar_mandiri', label: '12. Belajar mandiri', category: 'Akademik' },
  { id: 'p13_maghrib_jamaah', label: '13. Maghrib awal waktu + Jama\'ah (Gab. 4)', category: 'Sholat Fardhu & Rawatib' },
  { id: 'p14_badiyah_magrib', label: '14. Ba\'diyah Magrib (Gab. 4)', category: 'Sholat Fardhu & Rawatib' },
  { id: 'p15_isya_jamaah', label: '15. Isya awal waktu + Jama\'ah (Gab. 4)', category: 'Sholat Fardhu & Rawatib' },
  { id: 'p16_badiyah_isya', label: '16. Ba\'diyah Isya (Gab. 4)', category: 'Sholat Fardhu & Rawatib' },
  { id: 'p17_merapikan_kamar', label: '17. Merapikan kamar', category: 'Kebersihan & Kedisiplinan' },
  { id: 'p18_doa_pagi_petang', label: '18. Do\'a pagi petang (2)', category: 'Dzikir' },
  { id: 'p19_puasa', label: '19. Puasa (2)', category: 'Ibadah Sunnah' },
  { id: 'p20_bimbel', label: '20. Bimbel (1)', category: 'Akademik' },
  { id: 'p21_pengumpulan_hp', label: '21. Pengumpulan HP (1)', category: 'Kedisiplinan Markaz', critical: true },
  { id: 'p22_sekolah', label: '22. Sekolah (2)', category: 'Akademik' }
];

// DAFTAR RESMI 24 SANTRI MARKAZ MENTARI ILMU CAIRO
const OFFICIAL_SANTRI = [
  { id: 'san_1', userId: 'usr_san_1', nis: 'MMIC-01', name: 'Abdullah Azam Amali', mustawa: 'DK', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 20, currentJuz: 8, avatar: 'AA', isNew: false, isActive: true },
  { id: 'san_2', userId: 'usr_san_2', nis: 'MMIC-02', name: 'Ahmad Dzaky Palogie', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 15, currentJuz: 5, avatar: 'AD', isNew: false, isActive: true },
  { id: 'san_3', userId: 'usr_san_3', nis: 'MMIC-03', name: 'Ahmad Haikal Alfaruq', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Sabi)', targetJuz: 15, currentJuz: 4, avatar: 'AH', isNew: true, isActive: true },
  { id: 'san_4', userId: 'usr_san_4', nis: 'MMIC-04', name: 'Dhiwa Aisyah Ahmad', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Putri - Nasr City)', targetJuz: 30, currentJuz: 8, avatar: 'DA', isNew: false, isActive: true },
  { id: 'san_5', userId: 'usr_san_5', nis: 'MMIC-05', name: 'Firyal Izzah Maulida', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Putri - Nasr City)', targetJuz: 30, currentJuz: 11, avatar: 'FI', isNew: false, isActive: true },
  { id: 'san_6', userId: 'usr_san_6', nis: 'MMIC-06', name: 'Ghani Rahman Effendi', mustawa: 'Tsanawy 3', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 20, currentJuz: 7, avatar: 'GR', isNew: true, isActive: true },
  { id: 'san_7', userId: 'usr_san_7', nis: 'MMIC-07', name: 'Ghilman Hauna Fauzan', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 30, currentJuz: 12, avatar: 'GH', isNew: false, isActive: true },
  { id: 'san_8', userId: 'usr_san_8', nis: 'MMIC-08', name: 'Hafizah', mustawa: 'DK', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Putri - Nasr City)', targetJuz: 30, currentJuz: 16, avatar: 'HF', isNew: false, isActive: true },
  { id: 'san_9', userId: 'usr_san_9', nis: 'MMIC-09', name: 'Khansa Zachary Rasya', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Putri - Nasr City)', targetJuz: 30, currentJuz: 13, avatar: 'KZ', isNew: false, isActive: true },
  { id: 'san_10', userId: 'usr_san_10', nis: 'MMIC-10', name: 'M. Arvin Alhamdi', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Sabi)', targetJuz: 15, currentJuz: 5, avatar: 'MA', isNew: true, isActive: true },
  { id: 'san_11', userId: 'usr_san_11', nis: 'MMIC-11', name: 'Maulana Syarif Hidayatulloh', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Sabi)', targetJuz: 20, currentJuz: 9, avatar: 'MH', isNew: false, isActive: true },
  { id: 'san_12', userId: 'usr_san_12', nis: 'MMIC-12', name: 'Muhamad Putra Wildan Humaidi Hartono', mustawa: 'Tsanawy 3', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 20, currentJuz: 6, avatar: 'MP', isNew: true, isActive: true },
  { id: 'san_13', userId: 'usr_san_13', nis: 'MMIC-13', name: 'Muhammad Almughni Yusuf', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Sabi)', targetJuz: 15, currentJuz: 4, avatar: 'MY', isNew: false, isActive: true },
  { id: 'san_14', userId: 'usr_san_14', nis: 'MMIC-14', name: 'Muhammad Daris Dzulfahmi', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 15, currentJuz: 5, avatar: 'MD', isNew: true, isActive: true },
  { id: 'san_15', userId: 'usr_san_15', nis: 'MMIC-15', name: 'Muhammad Fadlan Robani', mustawa: 'Tsanawy 3', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 30, currentJuz: 17, avatar: 'MF', isNew: false, isActive: true },
  { id: 'san_16', userId: 'usr_san_16', nis: 'MMIC-16', name: 'Muhammad Usamah Ayyash Syihabuddin', mustawa: 'Tsanawy 3', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 30, currentJuz: 22, avatar: 'MU', isNew: false, isActive: true },
  { id: 'san_17', userId: 'usr_san_17', nis: 'MMIC-17', name: 'Muhammad Varrat Taqy', mustawa: 'DK', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 20, currentJuz: 6, avatar: 'MV', isNew: true, isActive: true },
  { id: 'san_18', userId: 'usr_san_18', nis: 'MMIC-18', name: 'Muhyiddin Syarief', mustawa: 'Tsanawy 3', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 30, currentJuz: 14, avatar: 'MS', isNew: false, isActive: true },
  { id: 'san_19', userId: 'usr_san_19', nis: 'MMIC-19', name: 'Naufal Rafi Najasyi', mustawa: 'Tsanawy 3', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Sabi)', targetJuz: 30, currentJuz: 19, avatar: 'NR', isNew: false, isActive: true },
  { id: 'san_20', userId: 'usr_san_20', nis: 'MMIC-20', name: 'Ratu', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Putri - Nasr City)', targetJuz: 20, currentJuz: 7, avatar: 'RT', isNew: true, isActive: true },
  { id: 'san_21', userId: 'usr_san_21', nis: 'MMIC-21', name: 'Revan Alviasyah', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 15, currentJuz: 6, avatar: 'RA', isNew: false, isActive: true },
  { id: 'san_22', userId: 'usr_san_22', nis: 'MMIC-22', name: 'Rizky Evan Ghifary', mustawa: 'Tsanawy 2', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 15, currentJuz: 5, avatar: 'RE', isNew: true, isActive: true },
  { id: 'san_23', userId: 'usr_san_23', nis: 'MMIC-23', name: 'Sulaeman Haris', mustawa: 'DK', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 20, currentJuz: 10, avatar: 'SH', isNew: false, isActive: true },
  { id: 'san_24', userId: 'usr_san_24', nis: 'MMIC-24', name: 'Zufarullah Almusaid', mustawa: 'DK', unitMarkaz: 'Markaz Mentari Ilmu Cairo (Hay Asyir)', targetJuz: 15, currentJuz: 7, avatar: 'ZA', isNew: false, isActive: true }
];

// DAFTAR RESMI DEWAN PENGAJAR & PEMBINA MARKAZ MENTARI ILMU CAIRO
const OFFICIAL_PENGAJAR = [
  { id: 'peng_1', userId: 'usr_peng_1', nip: 'PEG-01', name: 'Ust. Azhari Novrizal Pane, Lc', maddah: 'Fiqih, Nahwu Sharaf, DK', mustawa: 'Tsanawy 3', phone: '+20 102 345 6781', isActive: true },
  { id: 'peng_2', userId: 'usr_peng_2', nip: 'PEG-02', name: 'Ust. Agung Sarwiji Syam, Lc., Dpl.', maddah: 'Ushul, Balaghah DK', mustawa: 'Kullu Tullab', phone: '+20 114 987 6543', isActive: true },
  { id: 'peng_3', userId: 'usr_peng_3', nip: 'PEG-03', name: 'Usth. Luthfiyani Fajrin Mima, Lc., M.A.', maddah: 'Tauhid', mustawa: 'Tsanawy 2', phone: '+20 122 123 4567', isActive: true },
  { id: 'peng_4', userId: 'usr_super_admin', nip: 'PEG-04', name: 'Muhammad Nasywan Aulia Ilmi', maddah: 'Fiqih', mustawa: 'Tsanawy 2', phone: '+20 109 654 3210', isActive: true },
  { id: 'peng_5', userId: 'usr_peng_5', nip: 'PEG-05', name: 'Syaikh Ibrahim', maddah: 'Al-Qur\'an', mustawa: 'Kullu Tullab', phone: '+20 101 234 5678', isActive: true },
  { id: 'peng_6', userId: 'usr_peng_6', nip: 'PEG-06', name: 'Syaikh Isa', maddah: 'Al-Qur\'an', mustawa: 'Kullu Tullab', phone: '+20 102 345 6789', isActive: true },
  { id: 'peng_7', userId: 'usr_peng_7', nip: 'PEG-07', name: 'Ust. Abdullah Kayyis Mujahid', maddah: 'Hadist', mustawa: 'Tsanawy 2', phone: '+20 115 876 5432', isActive: true },
  { id: 'peng_8', userId: 'usr_peng_8', nip: 'PEG-08', name: 'Ust. Fahri Aplaha', maddah: 'B. Arab', mustawa: 'Tsanawy 2', phone: '+20 128 334 4556', isActive: true },
  { id: 'peng_9', userId: 'usr_peng_9', nip: 'PEG-09', name: 'Ust. Mohammad Iqbal Marzuki, Lc., Dpl', maddah: 'Bahasa Arab', mustawa: 'DK', phone: '+20 106 223 3445', isActive: true },
  { id: 'peng_10', userId: 'usr_peng_10', nip: 'PEG-10', name: 'Ust. Saihek, S.H., Lc.', maddah: 'Tahfizh & Pembinaan', mustawa: 'Kullu Tullab', phone: '+20 100 000 0003', isActive: true },
  { id: 'peng_11', userId: 'usr_peng_11', nip: 'PEG-11', name: 'Usth. Nur Khamidah, S.Pt.', maddah: 'Tahfizh & Pembinaan Putri', mustawa: 'Kullu Tullab', phone: '+20 100 000 0002', isActive: true }
];

const OFFICIAL_JADWAL = [
  { id: 'jad_1', pengajarId: 'peng_1', pengajarName: 'Ust. Azhari Novrizal Pane, Lc', maddah: 'Fiqih, Nahwu Sharaf, DK', mustawa: 'Tsanawy 3', hari: 'Senin', jamMulai: '16:00', jamSelesai: '17:30', jam: '16:00 - 17:30 CLT', ruang: 'Kelas Tsanawy 3 Markaz' },
  { id: 'jad_2', pengajarId: 'peng_2', pengajarName: 'Ust. Agung Sarwiji Syam, Lc., Dpl.', maddah: 'Ushul, Balaghah DK', mustawa: 'Kullu Tullab', hari: 'Selasa', jamMulai: '16:30', jamSelesai: '18:00', jam: '16:30 - 18:00 CLT', ruang: 'Aula Utama Markaz Cairo' },
  { id: 'jad_3', pengajarId: 'peng_3', pengajarName: 'Usth. Luthfiyani Fajrin Mima, Lc., M.A.', maddah: 'Tauhid', mustawa: 'Tsanawy 2', hari: 'Rabu', jamMulai: '16:00', jamSelesai: '17:30', jam: '16:00 - 17:30 CLT', ruang: 'Kelas Tsanawy 2 Markaz' },
  { id: 'jad_4', pengajarId: 'peng_4', pengajarName: 'Muhammad Nasywan Aulia Ilmi', maddah: 'Fiqih', mustawa: 'Tsanawy 2', hari: 'Kamis', jamMulai: '16:00', jamSelesai: '17:30', jam: '16:00 - 17:30 CLT', ruang: 'Kelas Tsanawy 2 Markaz' },
  { id: 'jad_5', pengajarId: 'peng_5', pengajarName: 'Syaikh Ibrahim', maddah: 'Al-Qur\'an', mustawa: 'Kullu Tullab', hari: 'Jum\'at', jamMulai: '08:30', jamSelesai: '10:30', jam: '08:30 - 10:30 CLT', ruang: 'Musholla Markaz Cairo' },
  { id: 'jad_6', pengajarId: 'peng_6', pengajarName: 'Syaikh Isa', maddah: 'Al-Qur\'an', mustawa: 'Kullu Tullab', hari: 'Sabtu', jamMulai: '08:30', jamSelesai: '10:30', jam: '08:30 - 10:30 CLT', ruang: 'Musholla Markaz Cairo' },
  { id: 'jad_7', pengajarId: 'peng_7', pengajarName: 'Ust. Abdullah Kayyis Mujahid', maddah: 'Hadist', mustawa: 'Tsanawy 2', hari: 'Sabtu', jamMulai: '16:00', jamSelesai: '17:30', jam: '16:00 - 17:30 CLT', ruang: 'Kelas Tsanawy 2 Markaz' },
  { id: 'jad_8', pengajarId: 'peng_8', pengajarName: 'Ust. Fahri Aplaha', maddah: 'B. Arab', mustawa: 'Tsanawy 2', hari: 'Ahad', jamMulai: '09:00', jamSelesai: '10:30', jam: '09:00 - 10:30 CLT', ruang: 'Kelas Tsanawy 2 Markaz' },
  { id: 'jad_9', pengajarId: 'peng_9', pengajarName: 'Ust. Mohammad Iqbal Marzuki, Lc., Dpl', maddah: 'Bahasa Arab', mustawa: 'DK', hari: 'Ahad', jamMulai: '16:00', jamSelesai: '17:30', jam: '16:00 - 17:30 CLT', ruang: 'Kelas DK Markaz' }
];

function getIsoDate(offset = 0) {
  if (window.SecurityUtils && typeof window.SecurityUtils.getCairoIsoDate === 'function') {
    return window.SecurityUtils.getCairoIsoDate(offset);
  }
  const d = new Date();
  d.setDate(d.getDate() - offset);
  return d.toISOString().split('T')[0];
}

function safeParseStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

class StoreService {
  constructor() {
    this.init();
  }

  init() {
    if (!localStorage.getItem(STORAGE_KEYS.SANTRI)) {
      this.seedInitialData();
    } else {
      // Pastikan aturan Strict Single Super Admin selalu terjaga saat boot
      const users = safeParseStorage(STORAGE_KEYS.USERS, []);
      if (users.length > 0) {
        const sanitized = this.enforceSingleAdminUsers(users);
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(sanitized));
      }
    }
  }

  /**
   * STRICT SINGLE SUPER ADMIN INVARIANT:
   * Hanya akun Muhammad Nasywan Aulia Ilmi (usr_super_admin / username: nasywan) yang boleh memiliki role 'admin'.
   */
  enforceSingleAdminUsers(users) {
    const adminId = (window.APP_CONFIG && window.APP_CONFIG.SINGLE_ADMIN_ID) || 'usr_super_admin';
    const adminUsername = (window.APP_CONFIG && window.APP_CONFIG.SINGLE_ADMIN_USERNAME) || 'nasywan';
    let adminFound = false;

    return (users || []).map(u => {
      const isDesignatedSuperAdmin = u.id === adminId || (u.username && u.username.toLowerCase() === adminUsername);
      if (isDesignatedSuperAdmin && !adminFound) {
        adminFound = true;
        return { ...u, id: adminId, username: adminUsername, role: 'admin', isActive: true };
      }
      if (u.role === 'admin') {
        return { ...u, role: 'pengajar' };
      }
      return u;
    });
  }

  buildInitialUsers() {
    const hash = (pw) => window.SecurityUtils.hashPassword(pw);
    const created = new Date().toISOString();

    // SATU-SATUNYA SUPER ADMIN DI SISTEM
    const superAdminUser = {
      id: 'usr_super_admin',
      username: 'nasywan',
      passwordHash: hash('SuperAdmin@Cairo2026'),
      role: 'admin',
      fullName: 'Muhammad Nasywan Aulia Ilmi',
      phone: '+20 109 654 3210',
      isActive: true,
      createdAt: created
    };

    // Pengajar & Pembina (semuanya role: 'pengajar', tidak ada admin kedua)
    const pengajarUsers = OFFICIAL_PENGAJAR
      .filter(p => p.userId !== 'usr_super_admin')
      .map(p => ({
        id: p.userId,
        username: p.nip.toLowerCase(),
        passwordHash: hash('Pengajar@Cairo2026'),
        role: 'pengajar',
        fullName: p.name,
        phone: p.phone,
        isActive: p.isActive !== false,
        createdAt: created
      }));

    const santriUsers = OFFICIAL_SANTRI.map(s => ({
      id: s.userId,
      username: s.nis.toLowerCase(),
      passwordHash: hash('Santri@Cairo2026'),
      role: 'santri',
      fullName: s.name,
      phone: '',
      isActive: s.isActive !== false,
      createdAt: created
    }));

    return this.enforceSingleAdminUsers([superAdminUser, ...pengajarUsers, ...santriUsers]);
  }

  seedInitialData() {
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(this.buildInitialUsers()));
    localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(OFFICIAL_SANTRI));
    localStorage.setItem(STORAGE_KEYS.PENGAJAR, JSON.stringify(OFFICIAL_PENGAJAR));
    localStorage.setItem(STORAGE_KEYS.JADWAL, JSON.stringify(OFFICIAL_JADWAL));

    const defaultSettings = {
      id: 1,
      minScore: 70,
      wajibSubuhJamaah: true,
      wajibPengumpulanHP: true,
      sanksiTeks: 'Penyitaan HP 1 Hari',
      institutionName: 'Markaz Mentari Ilmu Cairo',
      institutionAddress: 'Hay Sabi & Hay Asyir, Nasr City, Cairo - Republik Arab Mesir',
      tagline: '#GrowingMinds with Islamic Value',
      announcementText: '',
      updatedBy: 'Muhammad Nasywan Aulia Ilmi',
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(defaultSettings));

    const today = getIsoDate(0);
    const yesterday = getIsoDate(1);
    const initialMutabaah = [];

    const make22Items = (full = true, missingKey = null) => {
      const items = {};
      MUTABAAH_22_ITEMS.forEach(p => {
        items[p.id] = full;
      });
      if (missingKey) items[missingKey] = false;
      return items;
    };

    initialMutabaah.push(this.computeMutabaahRecord({
      santriId: 'san_4',
      santriName: 'Dhiwa Aisyah Ahmad',
      tanggal: today,
      items: make22Items(true),
      statusValidasi: 'Tervalidasi',
      divalidasiOleh: 'Muhammad Nasywan Aulia Ilmi',
      catatanMusyrif: 'Alhamdulillah Mumtazah, 22 poin ibadah yaumiyah terlaksana dengan istiqomah.'
    }, defaultSettings));

    initialMutabaah.push(this.computeMutabaahRecord({
      santriId: 'san_3',
      santriName: 'Ahmad Haikal Alfaruq',
      tanggal: today,
      items: make22Items(true, 'p19_puasa'),
      statusValidasi: 'Tervalidasi',
      divalidasiOleh: 'Muhammad Nasywan Aulia Ilmi',
      catatanMusyrif: 'Sangat baik untuk santri baru, lanjutkan hafalan dan qobliyah.'
    }, defaultSettings));

    const muhyiddinItems = make22Items(true);
    muhyiddinItems['p3_subuh_jamaah'] = false;
    muhyiddinItems['p21_pengumpulan_hp'] = false;
    muhyiddinItems['p1_tahajud'] = false;
    muhyiddinItems['p6_piket_harian'] = false;
    muhyiddinItems['p17_merapikan_kamar'] = false;
    muhyiddinItems['p19_puasa'] = false;

    initialMutabaah.push(this.computeMutabaahRecord({
      santriId: 'san_18',
      santriName: 'Muhyiddin Syarief',
      tanggal: today,
      items: muhyiddinItems,
      statusValidasi: 'Belum Divalidasi',
      divalidasiOleh: null,
      catatanMusyrif: 'Terlambat Subuh & belum mengumpulkan HP. Sanksi diterapkan.'
    }, defaultSettings));

    initialMutabaah.push(this.computeMutabaahRecord({
      santriId: 'san_16',
      santriName: 'Muhammad Usamah Ayyash Syihabuddin',
      tanggal: today,
      items: make22Items(true),
      statusValidasi: 'Tervalidasi',
      divalidasiOleh: 'Muhammad Nasywan Aulia Ilmi',
      catatanMusyrif: 'Mumtaz, hafalan 22 juz dan ibadah sangat terjaga.'
    }, defaultSettings));

    initialMutabaah.push(this.computeMutabaahRecord({
      santriId: 'san_19',
      santriName: 'Naufal Rafi Najasyi',
      tanggal: today,
      items: make22Items(true, 'p1_tahajud'),
      statusValidasi: 'Tervalidasi',
      divalidasiOleh: 'Muhammad Nasywan Aulia Ilmi',
      catatanMusyrif: 'Pertahankan sholat berjamaah awal waktu.'
    }, defaultSettings));

    initialMutabaah.push(this.computeMutabaahRecord({
      santriId: 'san_4',
      santriName: 'Dhiwa Aisyah Ahmad',
      tanggal: yesterday,
      items: make22Items(true),
      statusValidasi: 'Tervalidasi',
      divalidasiOleh: 'Muhammad Nasywan Aulia Ilmi',
      catatanMusyrif: 'Sangat baik.'
    }, defaultSettings));

    initialMutabaah.push(this.computeMutabaahRecord({
      santriId: 'san_16',
      santriName: 'Muhammad Usamah Ayyash Syihabuddin',
      tanggal: yesterday,
      items: make22Items(true),
      statusValidasi: 'Tervalidasi',
      divalidasiOleh: 'Muhammad Nasywan Aulia Ilmi',
      catatanMusyrif: 'Pertahankan.'
    }, defaultSettings));

    localStorage.setItem(STORAGE_KEYS.MUTABAAH, JSON.stringify(initialMutabaah));

    const initialBimbel = [
      {
        id: 'bim_101',
        jadwalId: 'jad_1',
        maddah: 'Fiqih, Nahwu Sharaf, DK',
        mustawa: 'Tsanawy 3',
        tanggal: yesterday,
        pengajarId: 'peng_1',
        pengajarName: 'Ust. Azhari Novrizal Pane, Lc',
        kehadiranPengajar: 'Hadir',
        materi: 'Bab Fiqih Muamalah: Syarat dan Rukun Jual Beli menurut Mazhab Syafi\'i.',
        catatanPengajar: 'Santri aktif dalam muraja\'ah kaidah fiqih.',
        attendance: OFFICIAL_SANTRI.filter(s => s.mustawa === 'Tsanawy 3' || s.mustawa === 'Kullu Tullab').map(s => ({
          santriId: s.id,
          santriName: s.name,
          status: 'Hadir',
          note: ''
        }))
      },
      {
        id: 'bim_102',
        jadwalId: 'jad_3',
        maddah: 'Tauhid',
        mustawa: 'Tsanawy 2',
        tanggal: today,
        pengajarId: 'peng_3',
        pengajarName: 'Usth. Luthfiyani Fajrin Mima, Lc., M.A.',
        kehadiranPengajar: 'Hadir',
        materi: 'Kitab Al-Aqidah Al-Wasithiyyah: Pembahasan Sifat 20 dan Dalil Naqli.',
        catatanPengajar: 'Persiapan tasmi\' matan pertemuan berikutnya.',
        attendance: OFFICIAL_SANTRI.filter(s => s.mustawa === 'Tsanawy 2').map((s, idx) => ({
          santriId: s.id,
          santriName: s.name,
          status: idx === 2 ? 'Izin' : 'Hadir',
          note: idx === 2 ? 'Izin pengurusan iqamah' : ''
        }))
      }
    ];
    localStorage.setItem(STORAGE_KEYS.BIMBEL, JSON.stringify(initialBimbel));

    const initialTahfizh = [
      {
        id: 'tah_101',
        santriId: 'san_16',
        santriName: 'Muhammad Usamah Ayyash Syihabuddin',
        tanggal: today,
        surah: 'Al-Anbiya\'',
        ayatMulai: 1,
        ayatSelesai: 40,
        juz: 17,
        predikat: 'Lancar',
        musyrif: 'Syaikh Ibrahim',
        catatanTajwid: 'Ghunnah dan mad shilah sangat rapi. Mutasyabihat terjaga dengan baik.'
      },
      {
        id: 'tah_102',
        santriId: 'san_19',
        santriName: 'Naufal Rafi Najasyi',
        tanggal: today,
        surah: 'Maryam',
        ayatMulai: 1,
        ayatSelesai: 50,
        juz: 16,
        predikat: 'Lancar',
        musyrif: 'Syaikh Isa',
        catatanTajwid: 'Makhraj huruf shad dan tho sangat fasih. Mumtaz.'
      },
      {
        id: 'tah_103',
        santriId: 'san_18',
        santriName: 'Muhyiddin Syarief',
        tanggal: today,
        surah: 'Al-Hijr',
        ayatMulai: 1,
        ayatSelesai: 35,
        juz: 14,
        predikat: 'Kurang Lancar',
        musyrif: 'Muhammad Nasywan Aulia Ilmi',
        catatanTajwid: 'Perlu muraja\'ah sambungan ayat. Wajib tasmi\' mandiri sebelum setoran lanjutan.'
      },
      {
        id: 'tah_104',
        santriId: 'san_4',
        santriName: 'Dhiwa Aisyah Ahmad',
        tanggal: yesterday,
        surah: 'Al-A\'raf',
        ayatMulai: 1,
        ayatSelesai: 30,
        juz: 8,
        predikat: 'Lancar',
        musyrif: 'Usth. Nur Khamidah, S.Pt.',
        catatanTajwid: 'Sangat lancar, nagham Bayyati bagus dan makhraj rapi.'
      },
      {
        id: 'tah_105',
        santriId: 'san_3',
        santriName: 'Ahmad Haikal Alfaruq',
        tanggal: today,
        surah: 'An-Nisa\'',
        ayatMulai: 1,
        ayatSelesai: 25,
        juz: 4,
        predikat: 'Lancar',
        musyrif: 'Ust. Saihek, S.H., Lc.',
        catatanTajwid: 'Capaian awal santri baru sangat membanggakan. Terus muraja\'ah.'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.TAHFIZH, JSON.stringify(initialTahfizh));

    // Seed 1 Audit Log awal inisialisasi sistem
    const initialAudit = [
      {
        id: 'aud_' + Date.now(),
        actorId: 'system',
        actorName: 'System Bootstrap',
        actorRole: 'admin',
        actionType: 'RESET',
        entityType: 'system_settings',
        entityId: 'init',
        summary: 'Inisialisasi database Markaz Mentari Ilmu Cairo (24 Santri, 11 Pengajar/Pembina, 1 Super Admin).',
        oldData: null,
        newData: { totalSantri: 24, totalPengajar: OFFICIAL_PENGAJAR.length, singleAdmin: 'Muhammad Nasywan Aulia Ilmi' },
        timestamp: new Date().toISOString(),
        waktuClt: window.SecurityUtils.formatCairoDateTime()
      }
    ];
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(initialAudit));
  }

  // ==================== AUDIT LOG ENGINE ====================

  addAuditLog({ actor = null, actionType, entityType, entityId = '', summary, oldData = null, newData = null }) {
    const currentUser = actor || (window.auth && window.auth.getCurrentUser()) || {
      id: 'system',
      name: 'System',
      role: 'admin'
    };

    const logs = safeParseStorage(STORAGE_KEYS.AUDIT_LOGS, []);
    const entry = {
      id: 'aud_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
      actorId: currentUser.id || 'system',
      actorName: currentUser.name || 'System',
      actorRole: currentUser.role || 'santri',
      actionType: String(actionType || 'UPDATE').toUpperCase(),
      entityType: String(entityType || 'system'),
      entityId: String(entityId || ''),
      summary: String(summary || ''),
      oldData: oldData !== undefined ? oldData : null,
      newData: newData !== undefined ? newData : null,
      timestamp: new Date().toISOString(),
      waktuClt: window.SecurityUtils.formatCairoDateTime()
    };

    logs.unshift(entry);
    // Batasi maksimal 500 entri log terbaru agar ringan di LocalStorage
    const trimmed = logs.slice(0, 500);
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(trimmed));
    return entry;
  }

  getAuditLogs(filters = {}) {
    let logs = safeParseStorage(STORAGE_KEYS.AUDIT_LOGS, []);
    if (filters.actionType && filters.actionType !== 'ALL') {
      logs = logs.filter(l => l.actionType === filters.actionType);
    }
    if (filters.entityType && filters.entityType !== 'ALL') {
      logs = logs.filter(l => l.entityType === filters.entityType);
    }
    if (filters.query && filters.query.trim()) {
      const q = filters.query.toLowerCase();
      logs = logs.filter(l =>
        (l.actorName && l.actorName.toLowerCase().includes(q)) ||
        (l.summary && l.summary.toLowerCase().includes(q)) ||
        (l.entityId && l.entityId.toLowerCase().includes(q)) ||
        (l.entityType && l.entityType.toLowerCase().includes(q))
      );
    }
    return logs;
  }

  // ==================== USERS & SINGLE SUPER ADMIN GUARD ====================

  getUsers() {
    let users = safeParseStorage(STORAGE_KEYS.USERS, []);
    if (!users || users.length === 0) {
      users = this.buildInitialUsers();
      localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    }
    return this.enforceSingleAdminUsers(users);
  }

  upsertLinkedUser({ id, username, role, fullName, phone = '', isActive = true, plainPassword = null }) {
    // Cegah keras pembuatan atau perubahan user menjadi admin kedua
    if (role === 'admin' && id !== window.APP_CONFIG.SINGLE_ADMIN_ID) {
      throw new Error('PELANGGARAN KEBIJAKAN: Sistem hanya mengizinkan SATU akun Super Admin.');
    }

    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === id);
    const defaultPw = role === 'pengajar' ? 'Pengajar@Cairo2026' : 'Santri@Cairo2026';

    if (idx !== -1) {
      const targetRole = users[idx].id === window.APP_CONFIG.SINGLE_ADMIN_ID ? 'admin' : role;
      users[idx] = {
        ...users[idx],
        username: (username || users[idx].username).toLowerCase(),
        role: targetRole,
        fullName,
        phone,
        isActive
      };
      if (plainPassword) {
        users[idx].passwordHash = window.SecurityUtils.hashPassword(plainPassword);
      }
    } else {
      users.push({
        id,
        username: String(username).toLowerCase(),
        passwordHash: window.SecurityUtils.hashPassword(plainPassword || defaultPw),
        role,
        fullName,
        phone,
        isActive,
        createdAt: new Date().toISOString()
      });
    }

    const guarded = this.enforceSingleAdminUsers(users);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(guarded));
  }

  removeLinkedUser(userId) {
    if (userId === window.APP_CONFIG.SINGLE_ADMIN_ID) {
      throw new Error('Akun Super Admin tunggal tidak dapat dihapus.');
    }
    const users = this.getUsers().filter(u => u.id !== userId);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
  }

  // ==================== MUTABAAH ENGINE ====================

  computeMutabaahRecord(rec, settings = null) {
    if (!settings) settings = this.getSettings();
    const items = rec.items || {};
    let countAchieved = 0;
    MUTABAAH_22_ITEMS.forEach(p => {
      if (items[p.id]) countAchieved++;
    });

    const score = Math.round((countAchieved / MUTABAAH_22_ITEMS.length) * 100);
    rec.score = score;
    rec.achievedPoints = countAchieved;
    rec.totalPoints = MUTABAAH_22_ITEMS.length;

    let isSanctioned = false;
    const reasons = [];

    if (score < settings.minScore) {
      isSanctioned = true;
      reasons.push(`Skor mutabaah ${score}% (Batas minimal: ${settings.minScore}%)`);
    }
    if (settings.wajibPengumpulanHP && !items['p21_pengumpulan_hp']) {
      isSanctioned = true;
      reasons.push('Tidak mengumpulkan HP');
    }
    if (settings.wajibSubuhJamaah && !items['p3_subuh_jamaah']) {
      isSanctioned = true;
      reasons.push('Tidak Subuh tepat waktu / Berjamaah');
    }

    rec.isSanctioned = isSanctioned;
    rec.sanctionTeks = isSanctioned ? settings.sanksiTeks : null;
    rec.sanctionReason = reasons.join(', ');

    if (!rec.id) rec.id = 'mut_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
    return rec;
  }

  getSettings() {
    return safeParseStorage(STORAGE_KEYS.SETTINGS, {
      id: 1,
      minScore: 70,
      wajibSubuhJamaah: true,
      wajibPengumpulanHP: true,
      sanksiTeks: 'Penyitaan HP 1 Hari',
      institutionName: 'Markaz Mentari Ilmu Cairo',
      institutionAddress: 'Hay Sabi & Hay Asyir, Nasr City, Cairo - Republik Arab Mesir',
      tagline: '#GrowingMinds with Islamic Value',
      announcementText: '',
      updatedBy: 'Muhammad Nasywan Aulia Ilmi',
      updatedAt: new Date().toISOString()
    });
  }

  saveSettings(newSettings) {
    const oldSettings = this.getSettings();
    const merged = {
      ...oldSettings,
      ...newSettings,
      updatedAt: new Date().toISOString()
    };
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(merged));

    const list = this.getMutabaah();
    list.forEach(m => {
      this.computeMutabaahRecord(m, merged);
    });
    localStorage.setItem(STORAGE_KEYS.MUTABAAH, JSON.stringify(list));

    this.addAuditLog({
      actionType: 'SETTINGS',
      entityType: 'system_settings',
      entityId: '1',
      summary: `Memperbarui pengaturan sistem & evaluasi (Min skor: ${merged.minScore}%, Sanksi: ${merged.sanksiTeks})`,
      oldData: {
        minScore: oldSettings.minScore,
        wajibSubuhJamaah: oldSettings.wajibSubuhJamaah,
        wajibPengumpulanHP: oldSettings.wajibPengumpulanHP,
        sanksiTeks: oldSettings.sanksiTeks,
        institutionName: oldSettings.institutionName,
        announcementText: oldSettings.announcementText
      },
      newData: {
        minScore: merged.minScore,
        wajibSubuhJamaah: merged.wajibSubuhJamaah,
        wajibPengumpulanHP: merged.wajibPengumpulanHP,
        sanksiTeks: merged.sanksiTeks,
        institutionName: merged.institutionName,
        announcementText: merged.announcementText
      }
    });

    return merged;
  }

  // ==================== SANTRI CRUD ====================

  getSantri(includeInactive = true) {
    const list = safeParseStorage(STORAGE_KEYS.SANTRI, []);
    return includeInactive ? list : list.filter(s => s.isActive !== false);
  }

  getSantriById(id) {
    return this.getSantri(true).find(s => s.id === id);
  }

  saveSantri(santri) {
    const list = this.getSantri(true);
    const cleanName = window.SecurityUtils.sanitizeText(santri.name, 150);
    const cleanNis = window.SecurityUtils.sanitizeText(santri.nis, 25).toUpperCase();
    const cleanUnit = window.SecurityUtils.sanitizeText(santri.unitMarkaz || 'Markaz Mentari Ilmu Cairo', 120);
    const initials = cleanName.split(/\s+/).map(n => n[0]).join('').substring(0, 2).toUpperCase() || 'ST';

    if (santri.id) {
      const idx = list.findIndex(s => s.id === santri.id);
      if (idx !== -1) {
        const oldData = { ...list[idx] };
        const updated = {
          ...list[idx],
          ...santri,
          name: cleanName,
          nis: cleanNis,
          unitMarkaz: cleanUnit,
          avatar: initials,
          isActive: santri.isActive !== undefined ? Boolean(santri.isActive) : (list[idx].isActive !== false)
        };
        list[idx] = updated;
        localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(list));

        this.upsertLinkedUser({
          id: updated.userId || ('usr_' + updated.id),
          username: updated.nis,
          role: 'santri',
          fullName: updated.name,
          isActive: updated.isActive
        });

        this.addAuditLog({
          actionType: 'UPDATE',
          entityType: 'santri',
          entityId: updated.id,
          summary: `Memperbarui data santri: ${updated.name} (${updated.nis})`,
          oldData: { name: oldData.name, nis: oldData.nis, mustawa: oldData.mustawa, unitMarkaz: oldData.unitMarkaz, isActive: oldData.isActive },
          newData: { name: updated.name, nis: updated.nis, mustawa: updated.mustawa, unitMarkaz: updated.unitMarkaz, isActive: updated.isActive }
        });
        return updated;
      }
    }

    const newSantri = {
      ...santri,
      id: 'san_' + Date.now(),
      userId: 'usr_san_' + Date.now(),
      name: cleanName,
      nis: cleanNis,
      mustawa: santri.mustawa || 'Tsanawy 2',
      unitMarkaz: cleanUnit,
      currentJuz: Number(santri.currentJuz) || 0,
      targetJuz: Number(santri.targetJuz) || 30,
      isNew: Boolean(santri.isNew),
      isActive: santri.isActive !== undefined ? Boolean(santri.isActive) : true,
      avatar: initials
    };
    list.push(newSantri);
    localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(list));

    this.upsertLinkedUser({
      id: newSantri.userId,
      username: newSantri.nis,
      role: 'santri',
      fullName: newSantri.name,
      isActive: newSantri.isActive
    });

    this.addAuditLog({
      actionType: 'CREATE',
      entityType: 'santri',
      entityId: newSantri.id,
      summary: `Menambahkan santri baru: ${newSantri.name} (${newSantri.nis})`,
      oldData: null,
      newData: { name: newSantri.name, nis: newSantri.nis, mustawa: newSantri.mustawa, unitMarkaz: newSantri.unitMarkaz }
    });

    return newSantri;
  }

  toggleSantriStatus(id) {
    const list = this.getSantri(true);
    const idx = list.findIndex(s => s.id === id);
    if (idx === -1) return null;

    const oldStatus = list[idx].isActive !== false;
    const newStatus = !oldStatus;
    list[idx].isActive = newStatus;
    localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(list));

    if (list[idx].userId) {
      this.upsertLinkedUser({
        id: list[idx].userId,
        username: list[idx].nis,
        role: 'santri',
        fullName: list[idx].name,
        isActive: newStatus
      });
    }

    this.addAuditLog({
      actionType: 'UPDATE',
      entityType: 'santri',
      entityId: id,
      summary: `${newStatus ? 'Mengaktifkan' : 'Menonaktifkan'} akun santri: ${list[idx].name}`,
      oldData: { isActive: oldStatus },
      newData: { isActive: newStatus }
    });
    return list[idx];
  }

  deleteSantri(id) {
    const list = this.getSantri(true);
    const target = list.find(s => s.id === id);
    if (!target) return;

    const remaining = list.filter(s => s.id !== id);
    localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(remaining));

    if (target.userId) {
      try {
        this.removeLinkedUser(target.userId);
      } catch (e) {
        // Ignore if protected
      }
    }

    this.addAuditLog({
      actionType: 'DELETE',
      entityType: 'santri',
      entityId: id,
      summary: `Menghapus data santri: ${target.name} (${target.nis})`,
      oldData: { name: target.name, nis: target.nis, mustawa: target.mustawa },
      newData: null
    });
  }

  // ==================== PENGAJAR CRUD ====================

  getPengajar(includeInactive = true) {
    const list = safeParseStorage(STORAGE_KEYS.PENGAJAR, []);
    return includeInactive ? list : list.filter(p => p.isActive !== false);
  }

  getPengajarById(id) {
    return this.getPengajar(true).find(p => p.id === id);
  }

  savePengajar(peng) {
    const list = this.getPengajar(true);
    const cleanName = window.SecurityUtils.sanitizeText(peng.name, 150);
    const cleanNip = window.SecurityUtils.sanitizeText(peng.nip || ('PEG-' + Math.floor(12 + Math.random() * 88)), 25).toUpperCase();
    const cleanMaddah = window.SecurityUtils.sanitizeText(peng.maddah, 150);
    const cleanPhone = window.SecurityUtils.sanitizeText(peng.phone || '-', 30);

    if (peng.id) {
      const idx = list.findIndex(p => p.id === peng.id);
      if (idx !== -1) {
        const oldData = { ...list[idx] };
        const updated = {
          ...list[idx],
          ...peng,
          name: cleanName,
          nip: cleanNip,
          maddah: cleanMaddah,
          phone: cleanPhone,
          isActive: peng.isActive !== undefined ? Boolean(peng.isActive) : (list[idx].isActive !== false)
        };
        list[idx] = updated;
        localStorage.setItem(STORAGE_KEYS.PENGAJAR, JSON.stringify(list));

        if (updated.userId !== window.APP_CONFIG.SINGLE_ADMIN_ID) {
          this.upsertLinkedUser({
            id: updated.userId || ('usr_' + updated.id),
            username: updated.nip,
            role: 'pengajar',
            fullName: updated.name,
            phone: updated.phone,
            isActive: updated.isActive
          });
        }

        // Sinkronkan nama pengajar di jadwal bila nama berubah
        if (oldData.name !== updated.name) {
          const jadwals = this.getJadwal().map(j =>
            j.pengajarId === updated.id ? { ...j, pengajarName: updated.name } : j
          );
          localStorage.setItem(STORAGE_KEYS.JADWAL, JSON.stringify(jadwals));
        }

        this.addAuditLog({
          actionType: 'UPDATE',
          entityType: 'pengajar',
          entityId: updated.id,
          summary: `Memperbarui data pengajar: ${updated.name} (${updated.maddah})`,
          oldData: { name: oldData.name, nip: oldData.nip, maddah: oldData.maddah, mustawa: oldData.mustawa, isActive: oldData.isActive },
          newData: { name: updated.name, nip: updated.nip, maddah: updated.maddah, mustawa: updated.mustawa, isActive: updated.isActive }
        });
        return updated;
      }
    }

    const newPeng = {
      id: 'peng_' + Date.now(),
      userId: 'usr_peng_' + Date.now(),
      nip: cleanNip,
      name: cleanName,
      maddah: cleanMaddah,
      mustawa: peng.mustawa || 'Kullu Tullab',
      phone: cleanPhone,
      isActive: peng.isActive !== undefined ? Boolean(peng.isActive) : true
    };
    list.push(newPeng);
    localStorage.setItem(STORAGE_KEYS.PENGAJAR, JSON.stringify(list));

    this.upsertLinkedUser({
      id: newPeng.userId,
      username: newPeng.nip,
      role: 'pengajar',
      fullName: newPeng.name,
      phone: newPeng.phone,
      isActive: newPeng.isActive
    });

    this.addAuditLog({
      actionType: 'CREATE',
      entityType: 'pengajar',
      entityId: newPeng.id,
      summary: `Menambahkan pengajar baru: ${newPeng.name} (${newPeng.maddah} - ${newPeng.mustawa})`,
      oldData: null,
      newData: { name: newPeng.name, nip: newPeng.nip, maddah: newPeng.maddah, mustawa: newPeng.mustawa }
    });
    return newPeng;
  }

  togglePengajarStatus(id) {
    const list = this.getPengajar(true);
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return null;

    if (list[idx].userId === window.APP_CONFIG.SINGLE_ADMIN_ID) {
      throw new Error('Status Super Admin tunggal tidak dapat dinonaktifkan.');
    }

    const oldStatus = list[idx].isActive !== false;
    const newStatus = !oldStatus;
    list[idx].isActive = newStatus;
    localStorage.setItem(STORAGE_KEYS.PENGAJAR, JSON.stringify(list));

    if (list[idx].userId) {
      this.upsertLinkedUser({
        id: list[idx].userId,
        username: list[idx].nip,
        role: 'pengajar',
        fullName: list[idx].name,
        phone: list[idx].phone,
        isActive: newStatus
      });
    }

    this.addAuditLog({
      actionType: 'UPDATE',
      entityType: 'pengajar',
      entityId: id,
      summary: `${newStatus ? 'Mengaktifkan' : 'Menonaktifkan'} pengajar: ${list[idx].name}`,
      oldData: { isActive: oldStatus },
      newData: { isActive: newStatus }
    });
    return list[idx];
  }

  deletePengajar(id) {
    const list = this.getPengajar(true);
    const target = list.find(p => p.id === id);
    if (!target) return;

    if (target.userId === window.APP_CONFIG.SINGLE_ADMIN_ID) {
      throw new Error('Entri pengajar milik Super Admin tunggal tidak dapat dihapus.');
    }

    const remaining = list.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.PENGAJAR, JSON.stringify(remaining));

    if (target.userId) {
      this.removeLinkedUser(target.userId);
    }

    this.addAuditLog({
      actionType: 'DELETE',
      entityType: 'pengajar',
      entityId: id,
      summary: `Menghapus pengajar: ${target.name} (${target.nip})`,
      oldData: { name: target.name, nip: target.nip, maddah: target.maddah },
      newData: null
    });
  }

  // ==================== JADWAL CRUD ====================

  getJadwal() {
    return safeParseStorage(STORAGE_KEYS.JADWAL, []);
  }

  saveJadwal(jadwal) {
    const list = this.getJadwal();
    if (jadwal.id) {
      const idx = list.findIndex(j => j.id === jadwal.id);
      if (idx !== -1) {
        const oldData = { ...list[idx] };
        const updated = { ...list[idx], ...jadwal };
        list[idx] = updated;
        localStorage.setItem(STORAGE_KEYS.JADWAL, JSON.stringify(list));

        this.addAuditLog({
          actionType: 'UPDATE',
          entityType: 'jadwal_bimbel',
          entityId: updated.id,
          summary: `Memperbarui jadwal bimbel: ${updated.maddah} (${updated.hari}, ${updated.jam})`,
          oldData: { maddah: oldData.maddah, pengajarName: oldData.pengajarName, mustawa: oldData.mustawa, hari: oldData.hari, jam: oldData.jam },
          newData: { maddah: updated.maddah, pengajarName: updated.pengajarName, mustawa: updated.mustawa, hari: updated.hari, jam: updated.jam }
        });
        return updated;
      }
    }

    const newJad = { ...jadwal, id: 'jad_' + Date.now() };
    list.push(newJad);
    localStorage.setItem(STORAGE_KEYS.JADWAL, JSON.stringify(list));

    this.addAuditLog({
      actionType: 'CREATE',
      entityType: 'jadwal_bimbel',
      entityId: newJad.id,
      summary: `Menambahkan jadwal bimbel: ${newJad.maddah} (${newJad.mustawa}) bersama ${newJad.pengajarName}`,
      oldData: null,
      newData: { maddah: newJad.maddah, pengajarName: newJad.pengajarName, mustawa: newJad.mustawa, hari: newJad.hari, jam: newJad.jam }
    });
    return newJad;
  }

  deleteJadwal(id) {
    const list = this.getJadwal();
    const target = list.find(j => j.id === id);
    if (!target) return;

    const remaining = list.filter(j => j.id !== id);
    localStorage.setItem(STORAGE_KEYS.JADWAL, JSON.stringify(remaining));

    this.addAuditLog({
      actionType: 'DELETE',
      entityType: 'jadwal_bimbel',
      entityId: id,
      summary: `Menghapus jadwal bimbel: ${target.maddah} (${target.hari}, ${target.jam})`,
      oldData: { maddah: target.maddah, mustawa: target.mustawa, hari: target.hari },
      newData: null
    });
  }

  // ==================== MUTABAAH ====================

  getMutabaah(filters = {}) {
    let list = safeParseStorage(STORAGE_KEYS.MUTABAAH, []);
    if (filters.tanggal) {
      list = list.filter(m => m.tanggal === filters.tanggal);
    }
    if (filters.santriId) {
      list = list.filter(m => m.santriId === filters.santriId);
    }
    if (filters.status) {
      list = list.filter(m => m.statusValidasi === filters.status);
    }
    if (filters.isSanctioned !== undefined) {
      list = list.filter(m => m.isSanctioned === filters.isSanctioned);
    }
    return list.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  }

  saveMutabaah(record) {
    const list = safeParseStorage(STORAGE_KEYS.MUTABAAH, []);
    this.computeMutabaahRecord(record);

    const existingIdx = list.findIndex(m => m.santriId === record.santriId && m.tanggal === record.tanggal);
    let actionType = 'CREATE';
    let oldData = null;

    if (existingIdx !== -1) {
      actionType = 'UPDATE';
      oldData = { score: list[existingIdx].score, isSanctioned: list[existingIdx].isSanctioned };
      record.id = list[existingIdx].id;
      if (!record.statusValidasi) {
        record.statusValidasi = list[existingIdx].statusValidasi || 'Belum Divalidasi';
      }
      if (!record.catatanMusyrif && list[existingIdx].catatanMusyrif) {
        record.catatanMusyrif = list[existingIdx].catatanMusyrif;
      }
      list[existingIdx] = record;
    } else {
      record.statusValidasi = record.statusValidasi || 'Belum Divalidasi';
      list.unshift(record);
    }

    localStorage.setItem(STORAGE_KEYS.MUTABAAH, JSON.stringify(list));

    this.addAuditLog({
      actionType,
      entityType: 'mutabaah_yaumiyah',
      entityId: record.id,
      summary: `${actionType === 'CREATE' ? 'Input' : 'Pembaruan'} 22 poin mutabaah ${record.santriName} (${record.tanggal}) — Skor ${record.score}%`,
      oldData,
      newData: { score: record.score, achievedPoints: record.achievedPoints, isSanctioned: record.isSanctioned }
    });
    return record;
  }

  validateMutabaah(recordId, musyrifName, notes = '') {
    const list = safeParseStorage(STORAGE_KEYS.MUTABAAH, []);
    const record = list.find(m => m.id === recordId);
    if (record) {
      const oldStatus = record.statusValidasi;
      record.statusValidasi = 'Tervalidasi';
      record.divalidasiOleh = musyrifName || 'Muhammad Nasywan Aulia Ilmi';
      if (notes) record.catatanMusyrif = window.SecurityUtils.sanitizeText(notes, 400);
      localStorage.setItem(STORAGE_KEYS.MUTABAAH, JSON.stringify(list));

      this.addAuditLog({
        actionType: 'UPDATE',
        entityType: 'mutabaah_yaumiyah',
        entityId: record.id,
        summary: `Validasi mutabaah ${record.santriName} (${record.tanggal})`,
        oldData: { statusValidasi: oldStatus },
        newData: { statusValidasi: 'Tervalidasi', divalidasiOleh: record.divalidasiOleh }
      });
    }
    return record;
  }

  batchValidateMutabaah(date, musyrifName) {
    const list = safeParseStorage(STORAGE_KEYS.MUTABAAH, []);
    let count = 0;
    list.forEach(m => {
      if (m.tanggal === date && m.statusValidasi !== 'Tervalidasi') {
        m.statusValidasi = 'Tervalidasi';
        m.divalidasiOleh = musyrifName || 'Muhammad Nasywan Aulia Ilmi';
        if (!m.catatanMusyrif) {
          m.catatanMusyrif = m.isSanctioned
            ? 'Tervalidasi apel subuh. Santri tercatat sanksi penyitaan HP 1 hari.'
            : 'Tervalidasi apel subuh. Mutabaah istiqomah.';
        }
        count++;
      }
    });
    localStorage.setItem(STORAGE_KEYS.MUTABAAH, JSON.stringify(list));

    if (count > 0) {
      this.addAuditLog({
        actionType: 'UPDATE',
        entityType: 'mutabaah_yaumiyah',
        entityId: date,
        summary: `Validasi massal ${count} mutabaah santri tanggal ${date}`,
        oldData: null,
        newData: { validatedCount: count, date }
      });
    }
    return count;
  }

  // ==================== BIMBEL ====================

  getBimbelSessions(filters = {}) {
    let list = safeParseStorage(STORAGE_KEYS.BIMBEL, []);
    if (filters.pengajarId) {
      list = list.filter(b => b.pengajarId === filters.pengajarId);
    }
    if (filters.mustawa && filters.mustawa !== 'ALL') {
      list = list.filter(b => b.mustawa === filters.mustawa);
    }
    if (filters.tanggal) {
      list = list.filter(b => b.tanggal === filters.tanggal);
    }
    return list.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  }

  saveBimbelSession(session) {
    const list = safeParseStorage(STORAGE_KEYS.BIMBEL, []);
    const existingIdx = list.findIndex(b =>
      (session.id && b.id === session.id) ||
      (b.jadwalId === session.jadwalId && b.tanggal === session.tanggal)
    );
    let actionType = 'CREATE';
    let oldData = null;

    if (existingIdx !== -1) {
      actionType = 'UPDATE';
      oldData = { materi: list[existingIdx].materi, kehadiranPengajar: list[existingIdx].kehadiranPengajar };
      session.id = list[existingIdx].id;
      list[existingIdx] = session;
    } else {
      session.id = 'bim_' + Date.now();
      list.unshift(session);
    }
    localStorage.setItem(STORAGE_KEYS.BIMBEL, JSON.stringify(list));

    this.addAuditLog({
      actionType,
      entityType: 'sesi_bimbel',
      entityId: session.id,
      summary: `${actionType === 'CREATE' ? 'Input' : 'Update'} sesi bimbel ${session.maddah} (${session.mustawa}) — ${session.tanggal}`,
      oldData,
      newData: { pengajarName: session.pengajarName, kehadiranPengajar: session.kehadiranPengajar, jumlahSantri: (session.attendance || []).length }
    });
    return session;
  }

  getSantriBimbelHistory(santriId) {
    const sessions = this.getBimbelSessions();
    const history = [];
    sessions.forEach(sess => {
      const record = (sess.attendance || []).find(a => a.santriId === santriId);
      if (record) {
        history.push({
          sessionId: sess.id,
          tanggal: sess.tanggal,
          maddah: sess.maddah,
          mustawa: sess.mustawa,
          pengajarName: sess.pengajarName,
          kehadiranPengajar: sess.kehadiranPengajar,
          materi: sess.materi || sess.catatanPengajar,
          status: record.status,
          note: record.note
        });
      }
    });
    return history;
  }

  // ==================== TAHFIZH ====================

  getTahfizh(filters = {}) {
    let list = safeParseStorage(STORAGE_KEYS.TAHFIZH, []);
    if (filters.santriId) {
      list = list.filter(t => t.santriId === filters.santriId);
    }
    if (filters.predikat) {
      list = list.filter(t => t.predikat === filters.predikat);
    }
    if (filters.juz) {
      list = list.filter(t => Number(t.juz) === Number(filters.juz));
    }
    return list.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));
  }

  saveTahfizhSetoran(setoran) {
    const list = safeParseStorage(STORAGE_KEYS.TAHFIZH, []);
    setoran.id = 'tah_' + Date.now();
    list.unshift(setoran);
    localStorage.setItem(STORAGE_KEYS.TAHFIZH, JSON.stringify(list));

    if (setoran.predikat === 'Lancar' && setoran.juz) {
      const santriList = this.getSantri(true);
      const s = santriList.find(st => st.id === setoran.santriId);
      if (s && Number(setoran.juz) > Number(s.currentJuz)) {
        s.currentJuz = Number(setoran.juz);
        localStorage.setItem(STORAGE_KEYS.SANTRI, JSON.stringify(santriList));
      }
    }

    this.addAuditLog({
      actionType: 'CREATE',
      entityType: 'setoran_tahfizh',
      entityId: setoran.id,
      summary: `Setoran tahfizh ${setoran.santriName}: QS ${setoran.surah} (${setoran.ayatMulai}-${setoran.ayatSelesai}, Juz ${setoran.juz}) — ${setoran.predikat}`,
      oldData: null,
      newData: { surah: setoran.surah, juz: setoran.juz, predikat: setoran.predikat, penguji: setoran.musyrif }
    });
    return setoran;
  }

  getSantri30JuzProgress(santriId) {
    const santri = this.getSantriById(santriId);
    const setoran = this.getTahfizh({ santriId });

    const juzMap = {};
    for (let j = 1; j <= 30; j++) {
      juzMap[j] = {
        juz: j,
        status: 'Belum',
        lastSetoran: null
      };
    }

    setoran.forEach(item => {
      const j = Number(item.juz);
      if (j >= 1 && j <= 30) {
        if (item.predikat === 'Lancar') {
          juzMap[j].status = 'Lancar';
        } else if (item.predikat === 'Kurang Lancar' && juzMap[j].status !== 'Lancar') {
          juzMap[j].status = 'Kurang Lancar';
        } else if (item.predikat === 'Ulangi' && juzMap[j].status === 'Belum') {
          juzMap[j].status = 'Sedang';
        }
        if (!juzMap[j].lastSetoran) {
          juzMap[j].lastSetoran = item;
        }
      }
    });

    if (santri && santri.currentJuz) {
      for (let j = 1; j <= santri.currentJuz; j++) {
        if (juzMap[j].status === 'Belum') {
          juzMap[j].status = 'Lancar';
        }
      }
    }

    return Object.values(juzMap);
  }

  getDashboardStats() {
    const santriAll = this.getSantri(true);
    const santriActive = santriAll.filter(s => s.isActive !== false);
    const today = getIsoDate(0);
    const mutabaahToday = this.getMutabaah({ tanggal: today });
    const bimbelSessions = this.getBimbelSessions();
    const tahfizhAll = this.getTahfizh();

    const avgScoreToday = mutabaahToday.length > 0
      ? Math.round(mutabaahToday.reduce((acc, curr) => acc + (curr.score || 0), 0) / mutabaahToday.length)
      : 88;

    const validatedToday = mutabaahToday.filter(m => m.statusValidasi === 'Tervalidasi').length;
    const sanctionedToday = mutabaahToday.filter(m => m.isSanctioned).length;

    let totalAttendanceChecks = 0;
    let totalPresent = 0;
    bimbelSessions.forEach(s => {
      (s.attendance || []).forEach(a => {
        totalAttendanceChecks++;
        if (a.status === 'Hadir') totalPresent++;
      });
    });
    const bimbelRate = totalAttendanceChecks > 0 ? Math.round((totalPresent / totalAttendanceChecks) * 100) : 94;
    const totalSetoranLancar = tahfizhAll.filter(t => t.predikat === 'Lancar').length;

    return {
      totalSantri: santriActive.length,
      totalSantriAll: santriAll.length,
      santriBaruCount: santriActive.filter(s => s.isNew).length,
      mutabaahTodayFilled: mutabaahToday.length,
      mutabaahAvgScore: avgScoreToday,
      validatedToday,
      pendingValidation: Math.max(0, mutabaahToday.length - validatedToday),
      sanctionedToday,
      bimbelRate,
      totalBimbelSessions: bimbelSessions.length,
      totalSetoranTahfizh: tahfizhAll.length,
      totalSetoranLancar
    };
  }

  // ==================== STRUCTURED RESET & AUDIT ARCHIVE ====================

  resetStructuredData(scope = 'full') {
    if (scope === 'audit') {
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify([]));
      this.addAuditLog({
        actionType: 'RESET',
        entityType: 'audit_logs',
        entityId: 'audit_archive',
        summary: 'Membersihkan / mengarsipkan riwayat Audit Log lama oleh Super Admin.',
        oldData: { action: 'clear_audit_logs' },
        newData: { count: 1 }
      });
      return;
    }

    if (scope === 'operational') {
      localStorage.setItem(STORAGE_KEYS.MUTABAAH, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.BIMBEL, JSON.stringify([]));
      localStorage.setItem(STORAGE_KEYS.TAHFIZH, JSON.stringify([]));
      this.addAuditLog({
        actionType: 'RESET',
        entityType: 'system_settings',
        entityId: 'operational_reset',
        summary: 'Reset terstruktur log operasional (Mutabaah, Bimbel, Tahfizh) dengan mempertahankan data master Santri, Pengajar, & Jadwal.',
        oldData: { scope: 'operational' },
        newData: { mutabaah: 0, bimbel: 0, tahfizh: 0 }
      });
      return;
    }

    // Full reset ke seed data resmi
    this.resetAll(true);
  }

  resetAll(keepActorLog = false) {
    const actor = keepActorLog && window.auth ? window.auth.getCurrentUser() : null;
    Object.values(STORAGE_KEYS).forEach(k => localStorage.removeItem(k));
    this.seedInitialData();
    if (actor) {
      this.addAuditLog({
        actor,
        actionType: 'RESET',
        entityType: 'system_settings',
        entityId: 'full_reset',
        summary: `Reset penuh seluruh database ke seed resmi Markaz Mentari Ilmu Cairo oleh ${actor.name}.`,
        oldData: null,
        newData: { scope: 'full_reset' }
      });
    }
  }
}

window.store = new StoreService();
window.MUTABAAH_22_ITEMS = MUTABAAH_22_ITEMS;
