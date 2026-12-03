// ============================================================================
// FILE: src/pages/CommerceDashboard.jsx
// DESKRIPSI: Komponen utama halaman Dashboard Modul Commerce.
//            Menampilkan KPI dinamis berbasis database, grafik Funnel, Top 5 Mitra,
//            Ringkasan Kategori Commerce, serta tabel monitoring kontrak & profit.
// ============================================================================

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './CommerceDashboard.module.css';
import {
  Bell,
  ArrowLeft,
  ChevronDown,
  Calendar,
  Users,
  ShieldCheck,
  Coins,
  MessageSquareMore,
  Clock,
  TrendingUp,
  AlertOctagon,
  CheckCircle2,
} from 'lucide-react';

// --- [HELPER 1: FORMAT_MILIAR] ---
// Kegunaan: Mengubah nominal besar menjadi singkatan Miliar (contoh: Rp1.20 M)
const formatMiliar = (angka) => {
  if (!angka) return 'Rp0';
  const miliar = angka / 1_000_000_000;
  return `Rp${miliar % 1 === 0 ? miliar.toFixed(0) : miliar.toFixed(2)} M`;
};

// --- [HELPER 2: FORMAT_RUPIAH] ---
// Kegunaan: Memformat angka nominal menjadi mata uang Rupiah lengkap
const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(angka || 0);

// --- [HELPER 3: FORMAT_TANGGAL] ---
// Kegunaan: Mengubah format ISO Date menjadi tanggal lokal Indonesia
const formatTanggal = (iso) => {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const CommerceDashboard = () => {
  const router = useRouter();
  const [kategori, setKategori] = useState('ALL');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  // --- [FUNGSI 1: FETCH_DASHBOARD_DATA] ---
  // Kegunaan: Mengambil data analitik dari API /api/commerce/dashboard sesuai filter kategori
  // Dipanggil saat: Halaman dibuka pertama kali atau saat user mengubah dropdown filter kategori
  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/commerce/dashboard?kategori=${kategori}`);
        const json = await res.json();
        setData(json);
      } catch (err) {
        console.error('Gagal memuat dashboard commerce:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboard();
  }, [kategori]);

  const funnelItems = [
    { label: 'Info Peluang', count: data?.funnel?.INFO_PELUANG || 0, color: '#ea580c', r: 22 },
    { label: 'Penawaran', count: data?.funnel?.PENAWARAN || 0, color: '#f59e0b', r: 36 },
    { label: 'Negosiasi', count: data?.funnel?.NEGOSIASI || 0, color: '#0ea5e9', r: 50 },
    { label: 'Menunggu Persetujuan', count: data?.funnel?.MENUNGGU_PERSETUJUAN || 0, color: '#be4b78', r: 64 },
    { label: 'Data PO', count: data?.funnel?.DATA_PO || 0, color: '#2bb39b', r: 78 },
  ];

  const barColors = ['#0284c7', '#0ea5e9', '#34d399', '#f59e0b', '#ef4444'];
  const maxPendapatan = data?.top5Pendapatan?.[0]?.nilai || 1;
  const maxMargin = data?.top5Margin?.[0]?.nilai || 1;

  // Hitung tinggi batang Pendapatan per Kategori secara dinamis (0% jika data kosong)
  const p1 = data?.kategoriSummary?.COMMERCE_1?.pendapatan || 0;
  const p2 = data?.kategoriSummary?.COMMERCE_2?.pendapatan || 0;
  const p3 = data?.kategoriSummary?.COMMERCE_3?.pendapatan || 0;
  const maxKat = Math.max(p1, p2, p3);

  const getBarHeight = (val) => {
    if (!val || maxKat <= 0) return '0%';
    return `${Math.max((val / maxKat) * 85, 18)}%`;
  };

  // Hitung Profitabilitas per Mitra & Bulan (Januari, Februari, Maret)
  const profitMap = {};
  (data?.profitabilitas || []).forEach((row) => {
    const nama = row.mitra?.namaMitra || 'Mitra';
    if (!profitMap[nama]) profitMap[nama] = {};
    profitMap[nama][row.bulan] = row;
  });
  const profitMitraNames = Object.keys(profitMap);

  const sumBulan = (bulan, field) =>
    profitMitraNames.reduce((acc, m) => acc + (profitMap[m]?.[bulan]?.[field] || 0), 0);

  return (
    <div className={styles.pageWrapper}>
      {/* Top Corporate Blue Navbar */}
      <header className={styles.topBlueBar}>
        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          className={styles.brandGroup}
          title="Kembali ke Main Dashboard"
        >
          <img
            src="/logo-bpl.png"
            alt="Logo BPL"
            style={{
              height: '44px',
              width: 'auto',
              objectFit: 'contain',
              display: 'block',
            }}
          />
        </button>

        <div className={styles.topRight}>
          <button type="button" className={styles.notifBtn} title="Notifikasi">
            <Bell size={20} />
          </button>
          <div className={styles.adminInfo}>
            <div className={styles.adminText}>
              <div className={styles.adminName}>Administrator</div>
              <div className={styles.adminRole}>SuperAdmin</div>
            </div>
            <div className={styles.adminAvatar}>AD</div>
          </div>
        </div>
      </header>

      {/* Module Sub-Header */}
      <div className={styles.subHeader}>
        <div className={styles.subHeaderLeft}>
          <button
            type="button"
            onClick={() => router.push('/dashboard')}
            className={styles.homeBtn}
          >
            <ArrowLeft size={15} />
            <span>HOME</span>
          </button>
          <div>
            <div className={styles.moduleTitle}>Commerce</div>
            <div className={styles.moduleSubtitle}>
              Memantau aktivitas penjualan, performa kanal distribusi, dan peluang pertumbuhan revenue.
            </div>
          </div>
        </div>

        {/* Sub-Menu Pill Navigation */}
        <nav className={styles.subNavPill}>
          <button
            type="button"
            onClick={() => router.push('/commerce/dashboard')}
            className={`${styles.subNavBtn} ${styles.subNavBtnActive}`}
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => router.push('/commerce/sales')}
            className={styles.subNavBtn}
          >
            Sales
          </button>
          <button
            type="button"
            onClick={() => router.push('/commerce/kontrak')}
            className={styles.subNavBtn}
          >
            Kontrak Kerja
          </button>
        </nav>
      </div>

      {/* Main Dashboard Container */}
      <main className={styles.container}>
        <div className={styles.pageHeading}>
          <h1 className={styles.pageTitle}>Dashboard</h1>
          <p className={styles.pageDesc}>
            Pantau Pendapatan Enterprise, Pertumbuhan Mitra, Kesehatan Kontrak, dan Profitabilitas Proyek dalam satu ruang analitik terpadu.
          </p>
        </div>

        {/* Filter Bar */}
        <div className={styles.filterRow}>
          <div className={styles.selectWrapper}>
            <select
              value={kategori}
              onChange={(e) => setKategori(e.target.value)}
              className={styles.filterSelect}
            >
              <option value="ALL">Semua Commerce (I, II, III)</option>
              <option value="COMMERCE_1">Commerce I (Banking, Finance & Insurance)</option>
              <option value="COMMERCE_2">Commerce II (Telco, IT Network & Media)</option>
              <option value="COMMERCE_3">Commerce III (Mining, Oil & Gas)</option>
            </select>
            <ChevronDown size={16} className={styles.selectChevron} />
          </div>

          <button type="button" className={styles.calendarBtn} title="Filter Periode">
            <Calendar size={18} />
          </button>
        </div>

        {loading || !data ? (
          <p style={{ padding: '40px 0', color: '#64748b' }}>Memuat data analitik Commerce...</p>
        ) : (
          <>
            {/* 5 KPI Cards dengan Indikator Bawah Dinamis dari Database */}
            <section className={styles.kpiGrid}>
              {/* Kartu 1: Total TAD */}
              <div className={styles.kpiCard}>
                <div>
                  <div className={styles.kpiTop}>
                    <span className={styles.kpiLabel}>TOTAL TAD</span>
                    <div className={styles.kpiIconBox}><Users size={18} /></div>
                  </div>
                  <div className={styles.kpiValue}>
                    {data.kpi.totalTAD.toLocaleString('id-ID')}
                  </div>
                  <p className={styles.kpiSubtext}>
                    Tenaga kerja yang ditempatkan di seluruh kategori commerce aktif
                  </p>
                </div>
                <span className={styles.kpiTrendPositive}>
                  <TrendingUp size={14} /> Rata-rata {data.kpi.rataRataTADPerKontrak} org / PO
                </span>
              </div>

              {/* Kartu 2: Total Mitra Aktif */}
              <div className={styles.kpiCard}>
                <div>
                  <div className={styles.kpiTop}>
                    <span className={styles.kpiLabel}>TOTAL MITRA AKTIF</span>
                    <div className={styles.kpiIconBox}><ShieldCheck size={18} /></div>
                  </div>
                  <div className={styles.kpiValue}>{data.kpi.totalMitraAktif}</div>
                  <p className={styles.kpiSubtext}>
                    Mitra dengan kontribusi pendapatan aktif pada periode ini
                  </p>
                </div>
                <span className={styles.kpiTrendPositive}>
                  <TrendingUp size={14} /> {data.kpi.persentaseMitraAktif}% Aktif ({data.kpi.totalMitraAktif}/{data.kpi.totalSemuaMitra})
                </span>
              </div>

              {/* Kartu 3: Total Pendapatan */}
              <div className={styles.kpiCard}>
                <div>
                  <div className={styles.kpiTop}>
                    <span className={styles.kpiLabel}>TOTAL PENDAPATAN</span>
                    <div className={styles.kpiIconBox}><Coins size={18} /></div>
                  </div>
                  <div className={styles.kpiValue}>
                    {formatMiliar(data.kpi.totalPendapatan)}
                  </div>
                  <p className={styles.kpiSubtext}>
                    Pendapatan kotor yang tercatat untuk periode ini
                  </p>
                </div>
                <span className={styles.kpiTrendPositive}>
                  <TrendingUp size={14} /> Dari {data.kpi.totalKontrakAktif} Kontrak PO
                </span>
              </div>

              {/* Kartu 4: Total Margin */}
              <div className={styles.kpiCard}>
                <div>
                  <div className={styles.kpiTop}>
                    <span className={styles.kpiLabel}>TOTAL MARGIN</span>
                    <div className={styles.kpiIconBox}><MessageSquareMore size={18} /></div>
                  </div>
                  <div className={styles.kpiValue}>
                    {formatMiliar(data.kpi.totalMargin)}
                  </div>
                  <p className={styles.kpiSubtext}>
                    Margin kontribusi bersih setelah biaya delivery dan resource
                  </p>
                </div>
                <span className={styles.kpiTrendPositive}>
                  <TrendingUp size={14} /> Rasio Margin {data.kpi.persentaseMargin}%
                </span>
              </div>

              {/* Kartu 5: Kontrak Segera Berakhir */}
              <div className={styles.kpiCard}>
                <div>
                  <div className={styles.kpiTop}>
                    <span className={styles.kpiLabel}>KONTRAK SEGERA BERAKHIR</span>
                    <div className={styles.kpiIconBox}><Clock size={18} /></div>
                  </div>
                  <div className={styles.kpiValue}>
                    {data.kpi.kontrakSegeraBerakhirCount}
                  </div>
                  <p className={styles.kpiSubtext}>
                    Kontrak yang perlu ditinjau dalam 60 hari kedepan
                  </p>
                </div>
                {data.kpi.kontrakSegeraBerakhirCount > 0 ? (
                  <span className={styles.kpiTrendWarning}>
                    <AlertOctagon size={14} /> Perlu Tindakan ({data.kpi.kontrakSegeraBerakhirCount} PO)
                  </span>
                ) : (
                  <span className={styles.kpiTrendPositive}>
                    <CheckCircle2 size={14} /> Semua Kontrak Aman
                  </span>
                )}
              </div>
            </section>

            {/* Row 1 Charts: Tahapan Funnel & Top 5 Pendapatan Mitra */}
            <section className={styles.analyticsGrid}>
              <div className={styles.panelCard}>
                <h3 className={styles.panelTitle}>Tahapan Funnel</h3>
                <div className={styles.funnelBody} style={{ marginTop: 14 }}>
                  <div>
                    <div className={styles.funnelTotalLabel}>Total</div>
                    <div className={styles.funnelTotalNumber}>{data.funnel.total}</div>
                    <div className={styles.funnelLegend}>
                      {funnelItems.map((item) => (
                        <div key={item.label} className={styles.legendItem}>
                          <span
                            className={styles.legendDot}
                            style={{ backgroundColor: item.color }}
                          ></span>
                          <span>
                            {item.label} ({item.count})
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Radial Concentric Gauge SVG */}
                  <svg width="200" height="200" viewBox="0 0 200 200">
                    {funnelItems.map((item) => {
                      const circumference = 2 * Math.PI * item.r;
                      const ratio = Math.min(item.count / 45, 0.78);
                      const dash = circumference * ratio;
                      return (
                        <g key={item.label} transform="rotate(-90 100 100)">
                          <circle
                            cx="100"
                            cy="100"
                            r={item.r}
                            fill="none"
                            stroke="#e2e8f0"
                            strokeWidth="7"
                            strokeDasharray="4 4"
                          />
                          <circle
                            cx="100"
                            cy="100"
                            r={item.r}
                            fill="none"
                            stroke={item.color}
                            strokeWidth="8"
                            strokeLinecap="round"
                            strokeDasharray={`${dash} ${circumference}`}
                          />
                        </g>
                      );
                    })}
                  </svg>
                </div>
              </div>

              <div className={styles.panelCard}>
                <h3 className={styles.panelTitle}>Top 5 Pendapatan Mitra</h3>
                <p className={styles.panelSubtitle}>
                  Mitra dengan kontribusi pendapatan tertinggi bulan ini
                </p>
                <div className={styles.barList}>
                  {data.top5Pendapatan.map((item, idx) => (
                    <div key={item.namaMitra}>
                      <div className={styles.barHeader}>
                        <span>{item.namaMitra}</span>
                        <span>{formatMiliar(item.nilai)}</span>
                      </div>
                      <div className={styles.barTrack}>
                        <div
                          className={styles.barFill}
                          style={{
                            width: `${Math.max((item.nilai / maxPendapatan) * 100, 12)}%`,
                            backgroundColor: barColors[idx % barColors.length],
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Row 2 Charts: Top 5 Margin Mitra & Pendapatan per Kategori */}
            <section className={styles.analyticsGrid}>
              <div className={styles.panelCard}>
                <h3 className={styles.panelTitle}>Top 5 Margin Mitra</h3>
                <p className={styles.panelSubtitle}>
                  Peringkat Mitra dengan performa margin kontribusi bersih terbaik
                </p>
                <div className={styles.barList}>
                  {data.top5Margin.map((item, idx) => (
                    <div key={item.namaMitra}>
                      <div className={styles.barHeader}>
                        <span>{item.namaMitra}</span>
                        <span>{formatMiliar(item.nilai)}</span>
                      </div>
                      <div className={styles.barTrack}>
                        <div
                          className={styles.barFill}
                          style={{
                            width: `${Math.max((item.nilai / maxMargin) * 100, 12)}%`,
                            backgroundColor: barColors[idx % barColors.length],
                          }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className={styles.panelCard}>
                <h3 className={styles.panelTitle}>Pendapatan per Kategori Commerce</h3>
                <p className={styles.panelSubtitle}>
                  Perbandingan porsi pendapatan dari tiga sektor bisnis strategis
                </p>
                <div className={styles.verticalChartGrid}>
                  <div className={styles.vColItem}>
                    <div className={styles.vBarTrack}>
                      <div
                        className={styles.vBarFill}
                        style={{ height: getBarHeight(p1), backgroundColor: '#2dd4bf' }}
                      >
                        {p1 > 0 && formatMiliar(p1).replace('Rp', '')}
                      </div>
                    </div>
                    <div className={styles.vColLabel}>
                      Commerce I (Banking, Finance, & Insurance)
                    </div>
                  </div>

                  <div className={styles.vColItem}>
                    <div className={styles.vBarTrack}>
                      <div
                        className={styles.vBarFill}
                        style={{ height: getBarHeight(p2), backgroundColor: '#f87171' }}
                      >
                        {p2 > 0 && formatMiliar(p2).replace('Rp', '')}
                      </div>
                    </div>
                    <div className={styles.vColLabel}>
                      Commerce II (Telco, IT Network, & Telco Media)
                    </div>
                  </div>

                  <div className={styles.vColItem}>
                    <div className={styles.vBarTrack}>
                      <div
                        className={styles.vBarFill}
                        style={{ height: getBarHeight(p3), backgroundColor: '#facc15' }}
                      >
                        {p3 > 0 && formatMiliar(p3).replace('Rp', '')}
                      </div>
                    </div>
                    <div className={styles.vColLabel}>
                      Commerce III (Mining, Oil, & Gas)
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Jumlah TAD 3-Column Summary */}
            <h3 className={styles.sectionBlockTitle}>Jumlah TAD</h3>
            <section className={styles.tadGrid}>
              <div className={styles.tadCard}>
                <div className={styles.tadTitle}>COMMERCE 1</div>
                <div className={styles.tadSub}>(Banking, Finance, & Insurance)</div>
                <div className={styles.tadNumber} style={{ color: '#2dd4bf' }}>
                  {data.kategoriSummary.COMMERCE_1.tad.toLocaleString('id-ID')}
                </div>
              </div>
              <div className={styles.tadCard}>
                <div className={styles.tadTitle}>COMMERCE 2</div>
                <div className={styles.tadSub}>(Telco, IT Network, & Telco Multimedia)</div>
                <div className={styles.tadNumber} style={{ color: '#f59e0b' }}>
                  {data.kategoriSummary.COMMERCE_2.tad.toLocaleString('id-ID')}
                </div>
              </div>
              <div className={styles.tadCard}>
                <div className={styles.tadTitle}>COMMERCE 3</div>
                <div className={styles.tadSub}>(Mining, Oil, & Gas)</div>
                <div className={styles.tadNumber} style={{ color: '#0ea5e9' }}>
                  {data.kategoriSummary.COMMERCE_3.tad.toLocaleString('id-ID')}
                </div>
              </div>
            </section>

            {/* Table 1: Mitra Terbaru */}
            <section className={styles.tableSection}>
              <div className={styles.tableHeaderRow}>
                <div>
                  <h3 className={styles.panelTitle}>Mitra Terbaru</h3>
                  <p className={styles.panelSubtitle} style={{ marginBottom: 0 }}>
                    Data onboarding mitra terbaru dengan pencarian cepat, filter, dan ringkasan pagination.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => router.push('/commerce/sales')}
                  className={styles.seeAllBtn}
                >
                  Lihat Semua
                </button>
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>NO.</th>
                      <th>Tanggal Join</th>
                      <th>Nama Mitra</th>
                      <th>Divisi</th>
                      <th>Kota</th>
                      <th>Industri</th>
                      <th>Tgl Mulai Kontrak</th>
                      <th>Tgl Selesai Kontrak</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.mitraTerbaru.map((m, i) => (
                      <tr key={m.id}>
                        <td>{i + 1}</td>
                        <td>{formatTanggal(m.tanggalJoin)}</td>
                        <td className={styles.textLeft}>{m.namaMitra}</td>
                        <td>{m.divisi}</td>
                        <td>{m.kota}</td>
                        <td>{m.industri}</td>
                        <td>{formatTanggal(m.tglMulaiKontrak)}</td>
                        <td>{formatTanggal(m.tglSelesaiKontrak)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Table 2: Kontrak Yang Akan Berakhir Dalam 1 Bulan */}
            <section className={styles.tableSection}>
              <div className={styles.tableHeaderRow}>
                <div>
                  <h3 className={styles.panelTitle}>Kontrak Yang Akan Berakhir Dalam 1 Bulan</h3>
                  <p className={styles.panelSubtitle} style={{ marginBottom: 0 }}>
                    Pantau kontrak berdasarkan pelanggan, referensi PO, jenis kontrak, dan status urgensi.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => router.push('/commerce/kontrak')}
                  className={styles.seeAllBtn}
                >
                  Lihat Semua
                </button>
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>NO.</th>
                      <th>Nama Mitra</th>
                      <th>Nomor PO</th>
                      <th>Nama PO</th>
                      <th>Jenis</th>
                      <th>Periode</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.kontrakAkanBerakhir.map((k, i) => (
                      <tr key={k.id}>
                        <td>{i + 1}</td>
                        <td className={styles.textLeft}>{k.mitra?.namaMitra}</td>
                        <td>{k.nomorPO}</td>
                        <td>{k.namaPO}</td>
                        <td>{k.jenisKontrak}</td>
                        <td>
                          {formatTanggal(k.tglMulai)} - {formatTanggal(k.tglSelesai)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Table 3: Margin Bersih Per Proyek */}
            <section className={styles.tableSection}>
              <div className={styles.tableHeaderRow}>
                <div>
                  <h3 className={styles.panelTitle}>Margin Bersih Per Proyek</h3>
                  <p className={styles.panelSubtitle} style={{ marginBottom: 0 }}>
                    Pantau nilai proyek dan margin bersih mitra per Proyek
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => router.push('/commerce/kontrak')}
                  className={styles.seeAllBtn}
                >
                  Lihat Semua
                </button>
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>NO.</th>
                      <th>Nama Mitra</th>
                      <th>Nama Proyek</th>
                      <th>Nomor PO</th>
                      <th>Nilai Proyek</th>
                      <th>Margin</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.marginPerProyek.map((p, i) => (
                      <tr key={p.id}>
                        <td>{i + 1}</td>
                        <td className={styles.textLeft}>{p.mitra?.namaMitra}</td>
                        <td>{p.namaPO}</td>
                        <td>{p.nomorPO}</td>
                        <td>{formatRupiah(p.nilaiProyek)}</td>
                        <td>{formatRupiah(p.margin)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {/* Table 4: Laporan Profitabilitas */}
            <section className={styles.tableSection}>
              <div className={styles.tableHeaderRow}>
                <div>
                  <h3 className={styles.panelTitle}>Laporan Profitabilitas</h3>
                  <p className={styles.panelSubtitle} style={{ marginBottom: 0 }}>
                    Ringkasan performa dan efisiensi perusahaan dalam menghasilkan laba.
                  </p>
                </div>
              </div>
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th rowSpan={2}>NO.</th>
                      <th rowSpan={2}>Nama Mitra</th>
                      <th colSpan={4}>Januari</th>
                      <th colSpan={4}>Februari</th>
                      <th colSpan={4}>Maret</th>
                    </tr>
                    <tr>
                      <th>Revenue</th>
                      <th>COGS</th>
                      <th>Gross Profit</th>
                      <th>Margin</th>
                      <th>Revenue</th>
                      <th>COGS</th>
                      <th>Gross Profit</th>
                      <th>Margin</th>
                      <th>Revenue</th>
                      <th>COGS</th>
                      <th>Gross Profit</th>
                      <th>Margin</th>
                    </tr>
                  </thead>
                  <tbody>
                    {profitMitraNames.map((nama, idx) => {
                      const jan = profitMap[nama]?.Januari || {};
                      const feb = profitMap[nama]?.Februari || {};
                      const mar = profitMap[nama]?.Maret || {};
                      return (
                        <tr key={nama}>
                          <td>{idx + 1}</td>
                          <td className={styles.textLeft}>{nama}</td>
                          <td>{jan.revenue || 0}</td>
                          <td>{jan.cogs || 0}</td>
                          <td>{jan.grossProfit || 0}</td>
                          <td>{jan.marginPersen || 0}%</td>
                          <td>{feb.revenue || 0}</td>
                          <td>{feb.cogs || 0}</td>
                          <td>{feb.grossProfit || 0}</td>
                          <td>{feb.marginPersen || 0}%</td>
                          <td>{mar.revenue || 0}</td>
                          <td>{mar.cogs || 0}</td>
                          <td>{mar.grossProfit || 0}</td>
                          <td>{mar.marginPersen || 0}%</td>
                        </tr>
                      );
                    })}
                    <tr className={styles.totalRow}>
                      <td colSpan={2}>TOTAL</td>
                      <td>{sumBulan('Januari', 'revenue')}</td>
                      <td>{sumBulan('Januari', 'cogs')}</td>
                      <td>{sumBulan('Januari', 'grossProfit')}</td>
                      <td>
                        {sumBulan('Januari', 'revenue')
                          ? Math.round((sumBulan('Januari', 'grossProfit') / sumBulan('Januari', 'revenue')) * 100)
                          : 0}%
                      </td>
                      <td>{sumBulan('Februari', 'revenue')}</td>
                      <td>{sumBulan('Februari', 'cogs')}</td>
                      <td>{sumBulan('Februari', 'grossProfit')}</td>
                      <td>
                        {sumBulan('Februari', 'revenue')
                          ? Math.round((sumBulan('Februari', 'grossProfit') / sumBulan('Februari', 'revenue')) * 100)
                          : 0}%
                      </td>
                      <td>{sumBulan('Maret', 'revenue')}</td>
                      <td>{sumBulan('Maret', 'cogs')}</td>
                      <td>{sumBulan('Maret', 'grossProfit')}</td>
                      <td>
                        {sumBulan('Maret', 'revenue')
                          ? Math.round((sumBulan('Maret', 'grossProfit') / sumBulan('Maret', 'revenue')) * 100)
                          : 0}%
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default CommerceDashboard;