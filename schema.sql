-- =============================================================================
-- SKEMA DATABASE LENGKAP (POSTGRESQL / SUPABASE)
-- Sistem Informasi Mutabaah, Bimbel, & Hafalan Santri
-- Markaz Mentari Ilmu Cairo (Hay Sabi & Hay Asyir, Nasr City, Cairo - Mesir)
-- Mendukung: Strict Single Super Admin, Full CRUD, & Audit Log Terstruktur
-- =============================================================================

-- 1. ENUM TYPES
CREATE TYPE user_role AS ENUM ('admin', 'pengajar', 'santri');
CREATE TYPE attendance_status AS ENUM ('Hadir', 'Izin', 'Sakit', 'Alpha', 'Tugas Luar');
CREATE TYPE tahfizh_grade AS ENUM ('Lancar', 'Kurang Lancar', 'Ulangi');
CREATE TYPE mustawa_level AS ENUM ('Tsanawy 2', 'Tsanawy 3', 'DK', 'Kullu Tullab');
CREATE TYPE audit_action_type AS ENUM ('CREATE', 'UPDATE', 'DELETE', 'LOGIN', 'LOGOUT', 'SETTINGS', 'RESET');

-- 2. TABEL PENGATURAN PARAMETER SISTEM & KONTEN WEB
CREATE TABLE system_settings (
    id SERIAL PRIMARY KEY,
    min_mutabaah_score INT DEFAULT 70 CHECK (min_mutabaah_score >= 10 AND min_mutabaah_score <= 100),
    wajib_subuh_jamaah BOOLEAN DEFAULT TRUE,
    wajib_kumpul_hp BOOLEAN DEFAULT TRUE,
    sanction_note VARCHAR(255) DEFAULT 'Penyitaan HP 1 Hari',
    institution_name VARCHAR(150) DEFAULT 'Markaz Mentari Ilmu Cairo',
    institution_address VARCHAR(255) DEFAULT 'Hay Sabi & Hay Asyir, Nasr City, Cairo - Republik Arab Mesir',
    tagline VARCHAR(150) DEFAULT '#GrowingMinds with Islamic Value',
    announcement_text TEXT DEFAULT '',
    updated_by VARCHAR(150) DEFAULT 'Muhammad Nasywan Aulia Ilmi',
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. TABEL PENGGUNA & AUTH (STRICT SINGLE SUPER ADMIN)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    username VARCHAR(50) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'santri',
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(25),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Constraint Strict Single Super Admin: maksimal hanya boleh ada 1 baris dengan role = 'admin'
CREATE UNIQUE INDEX idx_single_super_admin ON users (role) WHERE role = 'admin';

-- 4. TABEL DATA SANTRI (24 SANTRI RESMI MARKAZ MENTARI ILMU CAIRO)
CREATE TABLE santri (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    nis VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(150) NOT NULL,
    mustawa mustawa_level DEFAULT 'Tsanawy 2',
    unit_markaz VARCHAR(120) DEFAULT 'Markaz Mentari Ilmu Cairo (Nasr City)',
    asal_daerah VARCHAR(100),
    target_juz INT DEFAULT 30 CHECK (target_juz >= 1 AND target_juz <= 30),
    current_juz INT DEFAULT 0 CHECK (current_juz >= 0 AND current_juz <= 30),
    is_new BOOLEAN DEFAULT FALSE,
    is_active BOOLEAN DEFAULT TRUE,
    avatar VARCHAR(10),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. TABEL PENGAJAR BIMBEL & PEMBINA (PENUGASAN MADDAH & MUSTAWA)
CREATE TABLE pengajar (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    nip VARCHAR(25) UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    maddah VARCHAR(150) NOT NULL,
    mustawa mustawa_level NOT NULL DEFAULT 'Kullu Tullab',
    phone VARCHAR(25),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. TABEL JADWAL BIMBEL (MADDAH & MUSTAWA) ZONA WAKTU AFRICA/CAIRO (CLT)
CREATE TABLE jadwal_bimbel (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pengajar_id UUID REFERENCES pengajar(id) ON DELETE CASCADE,
    maddah VARCHAR(100) NOT NULL,
    mustawa mustawa_level NOT NULL,
    hari VARCHAR(20) NOT NULL,
    jam_mulai TIME NOT NULL,
    jam_selesai TIME NOT NULL,
    ruangan VARCHAR(80) DEFAULT 'Ruang Kelas Markaz Mentari Ilmu Cairo',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. TABEL MUTABAAH YAUMIYAH (22 POIN LENGKAP & SANKSI PENYITAAN HP)
CREATE TABLE mutabaah_yaumiyah (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    santri_id UUID REFERENCES santri(id) ON DELETE CASCADE,
    tanggal DATE NOT NULL,

    p1_tahajud BOOLEAN DEFAULT FALSE,
    p2_qobliah_subuh BOOLEAN DEFAULT FALSE,
    p3_subuh_jamaah BOOLEAN DEFAULT FALSE,
    p4_halaqah_subuh BOOLEAN DEFAULT FALSE,
    p5_dhuha BOOLEAN DEFAULT FALSE,
    p6_piket_harian BOOLEAN DEFAULT FALSE,
    p7_baca_quran BOOLEAN DEFAULT FALSE,
    p8_qobliah_dzuhur BOOLEAN DEFAULT FALSE,
    p9_dzuhur_jamaah BOOLEAN DEFAULT FALSE,
    p10_badiyah_dzuhur BOOLEAN DEFAULT FALSE,
    p11_ashar_jamaah BOOLEAN DEFAULT FALSE,
    p12_belajar_mandiri BOOLEAN DEFAULT FALSE,
    p13_maghrib_jamaah BOOLEAN DEFAULT FALSE,
    p14_badiyah_magrib BOOLEAN DEFAULT FALSE,
    p15_isya_jamaah BOOLEAN DEFAULT FALSE,
    p16_badiyah_isya BOOLEAN DEFAULT FALSE,
    p17_merapikan_kamar BOOLEAN DEFAULT FALSE,
    p18_doa_pagi_petang BOOLEAN DEFAULT FALSE,
    p19_puasa BOOLEAN DEFAULT FALSE,
    p20_bimbel BOOLEAN DEFAULT FALSE,
    p21_pengumpulan_hp BOOLEAN DEFAULT FALSE,
    p22_sekolah BOOLEAN DEFAULT FALSE,

    total_poin_tercapai INT DEFAULT 0,
    score_percentage NUMERIC(5,2) DEFAULT 0.00,

    is_sanctioned BOOLEAN DEFAULT FALSE,
    sanction_detail VARCHAR(255),
    sanction_reason TEXT,

    status_validasi VARCHAR(30) DEFAULT 'Belum Divalidasi',
    validated_by VARCHAR(150),
    catatan_musyrif TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_santri_tanggal UNIQUE (santri_id, tanggal)
);

-- 8. TABEL SESI BIMBEL & ABSENSI PENGAJAR
CREATE TABLE sesi_bimbel (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    jadwal_id UUID REFERENCES jadwal_bimbel(id) ON DELETE SET NULL,
    maddah VARCHAR(100) NOT NULL,
    mustawa mustawa_level NOT NULL,
    tanggal DATE NOT NULL,
    pengajar_id UUID REFERENCES pengajar(id) ON DELETE CASCADE,
    kehadiran_pengajar attendance_status NOT NULL DEFAULT 'Hadir',
    catatan_pengajar TEXT,
    materi_diajarkan TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. TABEL ABSENSI SANTRI DALAM SESI BIMBEL
CREATE TABLE absensi_bimbel_santri (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sesi_id UUID REFERENCES sesi_bimbel(id) ON DELETE CASCADE,
    santri_id UUID REFERENCES santri(id) ON DELETE CASCADE,
    status attendance_status NOT NULL DEFAULT 'Hadir',
    catatan_santri VARCHAR(255),
    CONSTRAINT unique_sesi_santri UNIQUE (sesi_id, santri_id)
);

-- 10. TABEL SETORAN HAFALAN AL-QUR'AN (TAHFIZH)
CREATE TABLE setoran_tahfizh (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    santri_id UUID REFERENCES santri(id) ON DELETE CASCADE,
    tanggal DATE NOT NULL,
    nama_surat VARCHAR(100) NOT NULL,
    juz INT NOT NULL CHECK (juz >= 1 AND juz <= 30),
    ayat_mulai INT NOT NULL CHECK (ayat_mulai >= 1),
    ayat_selesai INT NOT NULL CHECK (ayat_selesai >= ayat_mulai),
    predikat tahfizh_grade NOT NULL DEFAULT 'Lancar',
    musyrif_penguji VARCHAR(150) NOT NULL,
    catatan_tajwid TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. TABEL AUDIT LOG SISTEM (JEJAK PERUBAHAN DATA & KEAMANAN)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    actor_id VARCHAR(100) NOT NULL,
    actor_name VARCHAR(150) NOT NULL,
    actor_role user_role NOT NULL,
    action_type audit_action_type NOT NULL,
    entity_type VARCHAR(60) NOT NULL,                 -- auth, santri, pengajar, jadwal_bimbel, mutabaah_yaumiyah, sesi_bimbel, setoran_tahfizh, system_settings
    entity_id VARCHAR(100),
    summary TEXT NOT NULL,
    old_data JSONB,
    new_data JSONB,
    waktu_clt VARCHAR(50) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- INDEKS UNTUK PERFORMA TINGGI
CREATE INDEX idx_mutabaah_santri_tgl ON mutabaah_yaumiyah(santri_id, tanggal);
CREATE INDEX idx_mutabaah_sanction ON mutabaah_yaumiyah(is_sanctioned);
CREATE INDEX idx_bimbel_sesi_tgl ON sesi_bimbel(tanggal);
CREATE INDEX idx_tahfizh_santri ON setoran_tahfizh(santri_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);
CREATE INDEX idx_audit_action ON audit_logs(action_type, entity_type);
