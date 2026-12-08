'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './MainDashboard.module.css';
import {
  FolderKanban,
  Briefcase,
  Wallet,
  BookOpen,
  ShoppingCart,
  Users,
  FileCheck2,
  MapPin,
  UserCheck,
  Clock,
  CreditCard,
  StickyNote,
  ShieldCheck,
  Database,
  Bell,
  LogOut,
  ArrowUpRight,
  Sparkles
} from 'lucide-react';

const MainDashboard = () => {
  const router = useRouter();
  const [selectedGroup, setSelectedGroup] = useState('all');

  const moduleGroups = [
    {
      id: 'main',
      name: 'Main',
      subtitle: 'Operasional Proyek, Komersial, Keuangan & Pengadaan',
      accentColor: '#2563eb',
      modules: [
        {
          id: 'project',
          title: 'Project',
          description: 'Monitoring progres proyek, timeline pekerjaan, dan alokasi sumber daya proyek.',
          icon: FolderKanban,
          path: '/project/dashboard',
          bg: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
          color: '#1d4ed8',
          gradient: 'linear-gradient(90deg, #1d4ed8 0%, #60a5fa 100%)',
          code: 'MAIN-01'
        },
        {
          id: 'commerce',
          title: 'Commerce',
          description: 'Pengelolaan Data Pra-PO, Kontrak Kerja Proyek, dan Purchase Order (PO) Baru.',
          icon: Briefcase,
          path: '/commerce/dashboard',
          bg: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
          color: '#4338ca',
          gradient: 'linear-gradient(90deg, #4338ca 0%, #818cf8 100%)',
          code: 'MAIN-02'
        },
        {
          id: 'finance',
          title: 'Finance',
          description: 'Penagihan invoice ke Customer, manajemen Kas & Bank, serta Hutang & Piutang.',
          icon: Wallet,
          path: '/finance/dashboard',
          bg: 'linear-gradient(135deg, #ecfeff 0%, #cffafe 100%)',
          color: '#0891b2',
          gradient: 'linear-gradient(90deg, #0891b2 0%, #22d3ee 100%)',
          code: 'MAIN-03'
        },
        {
          id: 'accounting',
          title: 'Accounting',
          description: 'Pencatatan jurnal transaksi, buku besar, penyesuaian, dan laporan keuangan.',
          icon: BookOpen,
          path: '/accounting/dashboard',
          bg: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
          color: '#7e22ce',
          gradient: 'linear-gradient(90deg, #7e22ce 0%, #c084fc 100%)',
          code: 'MAIN-04'
        },
        {
          id: 'purchasing',
          title: 'Purchasing',
          description: 'Permintaan pembelian (PR), pengadaan vendor, dan kontrol stok persediaan barang.',
          icon: ShoppingCart,
          path: '/purchasing/dashboard',
          bg: 'linear-gradient(135deg, #fff1f2 0%, #ffe4e6 100%)',
          color: '#e11d48',
          gradient: 'linear-gradient(90deg, #e11d48 0%, #fb7185 100%)',
          code: 'MAIN-05'
        }
      ]
    },
    {
      id: 'hrms',
      name: 'HRMS',
      subtitle: 'Human Resource Management System',
      accentColor: '#059669',
      modules: [
        {
          id: 'hr-business',
          title: 'HR Business',
          description: 'Perencanaan SDM, rekrutmen, evaluasi kinerja, dan administrasi bisnis HR.',
          icon: Users,
          path: '/hr/dashboard',
          bg: 'linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%)',
          color: '#4f46e5',
          gradient: 'linear-gradient(90deg, #4f46e5 0%, #818cf8 100%)',
          code: 'HRMS-01'
        },
        {
          id: 'pengajuan',
          title: 'Pengajuan',
          description: 'Pengajuan cuti, izin, lembur, klaim operasional, dan persetujuan berjenjang.',
          icon: FileCheck2,
          path: '/pengajuan/dashboard',
          bg: 'linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%)',
          color: '#ea580c',
          gradient: 'linear-gradient(90deg, #ea580c 0%, #fb923c 100%)',
          code: 'HRMS-02'
        },
        {
          id: 'regional',
          title: 'Regional',
          description: 'Monitoring operasional wilayah, area cabang, dan distribusi penempatan proyek.',
          icon: MapPin,
          path: '/regional/dashboard',
          bg: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
          color: '#059669',
          gradient: 'linear-gradient(90deg, #059669 0%, #34d399 100%)',
          code: 'HRMS-03'
        },
        {
          id: 'employee',
          title: 'Employee',
          description: 'Database profil karyawan, riwayat kontrak kerja, jabatan, dan dokumen personal.',
          icon: UserCheck,
          path: '/employee/dashboard',
          bg: 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
          color: '#0284c7',
          gradient: 'linear-gradient(90deg, #0284c7 0%, #38bdf8 100%)',
          code: 'HRMS-04'
        },
        {
          id: 'attendance',
          title: 'Attendance',
          description: 'Rekapitulasi absensi harian, jadwal shift kerja, dan pemantauan keterlambatan.',
          icon: Clock,
          path: '/attendance/dashboard',
          bg: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 100%)',
          color: '#0d9488',
          gradient: 'linear-gradient(90deg, #0d9488 0%, #2dd4bf 100%)',
          code: 'HRMS-05'
        },
        {
          id: 'payroll',
          title: 'Payroll',
          description: 'Pengolahan komponen gaji bulanan, tunjangan, potongan, dan penerbitan slip gaji.',
          icon: CreditCard,
          path: '/payroll/dashboard',
          bg: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
          color: '#d97706',
          gradient: 'linear-gradient(90deg, #d97706 0%, #fbbf24 100%)',
          code: 'HRMS-06'
        }
      ]
    },
    {
      id: 'setting',
      name: 'Setting',
      subtitle: 'Konfigurasi Sistem, Hak Akses & Data Referensi',
      accentColor: '#475569',
      modules: [
        {
          id: 'catatan',
          title: 'Catatan',
          description: 'Log aktivitas sistem, catatan riwayat perubahan, dan memo internal administrator.',
          icon: StickyNote,
          path: '/setting/catatan',
          bg: 'linear-gradient(135deg, #fefce8 0%, #fef08a 100%)',
          color: '#ca8a04',
          gradient: 'linear-gradient(90deg, #ca8a04 0%, #facc15 100%)',
          code: 'SET-01'
        },
        {
          id: 'akses-user',
          title: 'Akses User',
          description: 'Pengaturan akun pengguna, pembagian role, dan hak akses tiap modul aplikasi.',
          icon: ShieldCheck,
          path: '/setting/akses-user',
          bg: 'linear-gradient(135deg, #f1f5f9 0%, #e2e8f0 100%)',
          color: '#334155',
          gradient: 'linear-gradient(90deg, #334155 0%, #64748b 100%)',
          code: 'SET-02'
        },
        {
          id: 'master-data',
          title: 'Master Data',
          description: 'Pengelolaan data referensi utama seperti daftar klien, vendor, departemen, dan unit.',
          icon: Database,
          path: '/setting/master-data',
          bg: 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
          color: '#6d28d9',
          gradient: 'linear-gradient(90deg, #6d28d9 0%, #a78bfa 100%)',
          code: 'SET-03'
        }
      ]
    }
  ];

  const handleLogout = () => {
    router.push('/');
  };

  const filteredGroups =
    selectedGroup === 'all'
      ? moduleGroups
      : moduleGroups.filter((grp) => grp.id === selectedGroup);

  return (
    <div className={styles.container}>
      {/* Top Navbar */}
      <header className={styles.navbar}>
        <div className={styles.navContent}>
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            className={styles.logoButton}
            title="Kembali ke Main Dashboard"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '14px',
              textAlign: 'left',
            }}
          >
            <img
              src="/single-logo-bpl.jpeg"
              alt="Logo PT Bahtera Pesat Lintasbuana"
              style={{
                height: '44px',
                width: '44px',
                borderRadius: '50%',
                objectFit: 'cover',
                backgroundColor: '#ffffff',
                border: '1px solid #e2e8f0',
                display: 'block',
                flexShrink: 0,
              }}
            />
            <div>
              <div className={styles.companyName}>BPL Integrated System</div>
              <div
                className={styles.systemTag}
                style={{
                  letterSpacing: '2.2px',
                  textTransform: 'uppercase',
                }}
              >
                BAHTERA PESAT LINTASBUANA
              </div>
            </div>
          </button>

          <div className={styles.userMenu}>
            <button className={styles.iconBtn} title="Notifikasi">
              <Bell size={19} />
              <span className={styles.notifDot}></span>
            </button>

            <div className={styles.divider}></div>

            <div className={styles.profileBox}>
              <div className={styles.profileText}>
                <p className={styles.profileName}>Admin BPL</p>
                <p className={styles.profileRole}>Super Administrator</p>
              </div>
              <div className={styles.avatar}>AB</div>
            </div>

            <button onClick={handleLogout} className={styles.logoutBtn}>
              <LogOut size={15} />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className={styles.main}>
        {/* Hero Welcome Card */}
        <div className={styles.heroCard}>
          <div className={styles.heroGlow}></div>
          <span className={styles.heroBadge}>
            <Sparkles size={13} /> Workspace Terintegrasi • PT Bahtera Pesat Lintasbuana
          </span>
          <h2 className={styles.heroTitle}>
            Portal Sistem Informasi Terpadu
          </h2>

          <p className={styles.heroDesc}>
            Pilih modul kerja dari kelompok Main, HRMS, atau Setting di bawah ini untuk mengelola operasional dan konfigurasi sistem perusahaan.
          </p>
        </div>

        {/* Group Filter Bar */}
        <div className={styles.filterBar}>
          <div className={styles.tabsContainer}>
            <button
              type="button"
              onClick={() => setSelectedGroup('all')}
              className={`${styles.tabBtn} ${
                selectedGroup === 'all' ? styles.tabBtnActive : ''
              }`}
            >
              Semua Modul
            </button>
            {moduleGroups.map((grp) => (
              <button
                key={grp.id}
                type="button"
                onClick={() => setSelectedGroup(grp.id)}
                className={`${styles.tabBtn} ${
                  selectedGroup === grp.id ? styles.tabBtnActive : ''
                }`}
              >
                {grp.name}
              </button>
            ))}
          </div>
        </div>

        {/* Grouped Sections & Modules */}
        {filteredGroups.map((group) => (
          <section key={group.id} className={styles.divisionSection}>
            <div className={styles.divisionHeader}>
              <div className={styles.divisionTitleGroup}>
                <span
                  className={styles.divisionAccent}
                  style={{ backgroundColor: group.accentColor }}
                ></span>
                <div>
                  <h3 className={styles.divisionTitle}>
                    {group.name}
                    <span className={styles.divisionSubtitle}>
                      — {group.subtitle}
                    </span>
                  </h3>
                </div>
              </div>
              <span className={styles.divisionCount}>
                {group.modules.length} Modul
              </span>
            </div>

            <div className={styles.grid}>
              {group.modules.map((mod) => {
                const IconComponent = mod.icon;
                return (
                  <div
                    key={mod.id}
                    onClick={() => router.push(mod.path)}
                    className={styles.card}
                  >
                    <div
                      className={styles.cardTopBar}
                      style={{ background: mod.gradient }}
                    ></div>

                    <div>
                      <div className={styles.cardTop}>
                        <div
                          className={styles.iconWrapper}
                          style={{ background: mod.bg, color: mod.color }}
                        >
                          <IconComponent size={24} />
                        </div>
                        <span className={styles.codePill}>{mod.code}</span>
                      </div>

                      <h4 className={styles.cardTitle}>{mod.title}</h4>
                      <p className={styles.cardDesc}>{mod.description}</p>
                    </div>

                    <div className={styles.cardFooter}>
                      <span>Akses Modul</span>
                      <div className={styles.arrowCircle}>
                        <ArrowUpRight size={15} />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        ))}
      </main>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className={styles.footerContent}>
          <p>&copy; 2026 PT Bahtera Pesat Lintasbuana. All rights reserved.</p>
          <p>Enterprise Integrated System</p>
        </div>
      </footer>
    </div>
  );
};

export default MainDashboard;