'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './CommerceSales.module.css';
import {
  Bell,
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Layers,
  ChevronUp,
  ChevronDown,
  Download,
  Eye,
  Settings,
  ArrowRight,
  FileText,
  CheckCircle2,
} from 'lucide-react';

const formatTanggal = (iso) => {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const toDateInput = (iso) => {
  if (!iso) return new Date().toISOString().split('T')[0];
  return new Date(iso).toISOString().split('T')[0];
};

const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(angka || 0);

const labelKategori = {
  COMMERCE_1: 'Commerce I (Banking, Finance & Insurance)',
  COMMERCE_2: 'Commerce II (Telco, IT Network & Media)',
  COMMERCE_3: 'Commerce III (Mining, Oil & Gas)',
};

const FEATURE_ITEMS = [
  { key: 'prapo', label: 'Data PraPO' },
  { key: 'project', label: 'List Project' },
  { key: 'mitra', label: 'Data Mitra' },
  { key: 'kompetitor', label: 'Data Kompetitor' },
  { key: 'kendala', label: 'Riwayat Sales' },
];

const CommerceSales = () => {
  const router = useRouter();
  const [activeFeature, setActiveFeature] = useState('prapo'); // 'prapo' | 'project' | 'mitra' | 'kompetitor' | 'kendala'
  const [menuOpen, setMenuOpen] = useState(false);

  // Filter & Search States
  const [search, setSearch] = useState('');
  const [filterCommerce, setFilterCommerce] = useState('ALL');
  const [filterExtra, setFilterExtra] = useState('ALL');

  // Data States
  const [pipelineList, setPipelineList] = useState([]);
  const [projectList, setProjectList] = useState([]);
  const [mitraList, setMitraList] = useState([]);
  const [kompetitorList, setKompetitorList] = useState([]);
  const [kendalaList, setKendalaList] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- STATE FORM MULTI-STEP PRA PO & PENAWARAN (FIGMA) ---
  const [showPraPoForm, setShowPraPoForm] = useState(false);
  const [praPoStep, setPraPoStep] = useState(1); // 1 = Info Peluang, 2 = Penawaran
  const [showConfirmStep2, setShowConfirmStep2] = useState(false);
  const [editingPraPoId, setEditingPraPoId] = useState(null);

  const [praPoForm, setPraPoForm] = useState({
    nomorDokumen: '',
    tglMulai: toDateInput(),
    tglSelesai: toDateInput(),
    kategoriCommerce: 'COMMERCE_1',
    funnelType: 'Normal',
    ikutiDataMitra: true,
    mitraId: '',
    namaMitraBaru: '',
    inisial: '',
    picNama: '',
    picJabatan: '',
    picPhone: '',
    picEmail: '',
    alamat: '',
    provinsi: 'DKI Jakarta',
    kota: 'Jakarta Selatan',
    judulPeluang: '',
    insentifInfo: '',
    layanan: 'Tenaga Alih Daya (TAD)',
    tipePerhitungan: 'Cost Plus / Management Fee',
    jumlahKebutuhan: 10,
    namaSales: 'Admin Commerce',
    sumberInfo: 'Direct / Referensi',
    estimasiPeriode: '12 Bulan',
    potensi: 'Tinggi',
    progresPersen: 35,
    kunciUtama: '',
    statusFunnel: 'ON_PROGRESS',
    deskripsiProgres: '',
  });

  // Step 2: Penawaran States
  const [tadRows, setTadRows] = useState([
    { posisi: 'IT Support', tipeHarga: 'UMP', wilayah: 'DKI Jakarta', keterangan: '', jumlah: 5, satuan: 'Orang', durasi: 12, hargaSatuan: 5500000 },
  ]);
  const [barangRows, setBarangRows] = useState([
    { jenisBarang: 'Seragam & Perlengkapan Kerja', wilayah: 'Jakarta', keterangan: '', jumlah: 5, satuan: 'Paket', durasi: 1, hargaSatuan: 750000 },
  ]);
  const [includePPN, setIncludePPN] = useState(true);
  const [includePPh23, setIncludePPh23] = useState(true);
  const [diskonNominal, setDiskonNominal] = useState(0);
  const [catatanPenawaran, setCatatanPenawaran] = useState('');

  // --- MODAL STATES UNTUK MITRA, KOMPETITOR, KENDALA ---
  const [showMitraModal, setShowMitraModal] = useState(false);
  const [editingMitraId, setEditingMitraId] = useState(null);
  const [mitraForm, setMitraForm] = useState({
    namaMitra: '',
    tanggalJoin: toDateInput(),
    divisi: 'Jakarta',
    kota: 'Jakarta Selatan',
    industri: 'Banking & Finance',
    kategoriCommerce: 'COMMERCE_1',
    tipeMitra: 'MITRA',
    statusMitra: 'AKTIF',
    tglMulaiKontrak: toDateInput(),
    tglSelesaiKontrak: toDateInput(),
  });

  const [showKompetitorModal, setShowKompetitorModal] = useState(false);
  const [editingKompetitorId, setEditingKompetitorId] = useState(null);
  const [kompetitorForm, setKompetitorForm] = useState({
    namaMitra: '',
    brand: '',
    kota: '',
    layanan: '',
    website: '',
    catatan: '',
  });

  const [showKendalaModal, setShowKendalaModal] = useState(false);
  const [editingKendalaId, setEditingKendalaId] = useState(null);
  const [kendalaForm, setKendalaForm] = useState({
    nomorPO: '',
    judulKondisi: '',
    deskripsiKondisi: '',
    kategoriCommerce: 'COMMERCE_1',
    permasalahan: '',
    potensi: 'Sedang',
    progresPersen: 50,
    keputusan: 'BELUM_ADA_SOLUSI',
    mitraId: '',
  });

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [resPipe, resProj, resMitra, resKomp, resKendala] = await Promise.all([
        fetch('/api/commerce/pipeline'),
        fetch('/api/commerce/kontrak-kerja'),
        fetch('/api/commerce/mitra'),
        fetch('/api/commerce/kompetitor'),
        fetch('/api/commerce/kendala'),
      ]);
      const [dPipe, dProj, dMitra, dKomp, dKendala] = await Promise.all([
        resPipe.json().catch(() => []),
        resProj.json().catch(() => []),
        resMitra.json().catch(() => []),
        resKomp.json().catch(() => []),
        resKendala.json().catch(() => []),
      ]);
      setPipelineList(Array.isArray(dPipe) ? dPipe : []);
      setProjectList(Array.isArray(dProj) ? dProj : []);
      setMitraList(Array.isArray(dMitra) ? dMitra : []);
      setKompetitorList(Array.isArray(dKomp) ? dKomp : []);
      setKendalaList(Array.isArray(dKendala) ? dKendala : []);
    } catch (err) {
      console.error('Gagal memuat data sales:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // --- KALKULASI STEP 2 PENAWARAN ---
  const totalTADNominal = tadRows.reduce(
    (sum, r) => sum + (Number(r.jumlah) || 0) * (Number(r.durasi) || 1) * (Number(r.hargaSatuan) || 0),
    0
  );
  const totalBarangNominal = barangRows.reduce(
    (sum, r) => sum + (Number(r.jumlah) || 0) * (Number(r.durasi) || 1) * (Number(r.hargaSatuan) || 0),
    0
  );
  const estimasiRevenue = totalTADNominal + totalBarangNominal;
  const setelahDiskon = Math.max(estimasiRevenue - (Number(diskonNominal) || 0), 0);
  const nilaiPPN = includePPN ? setelahDiskon * 0.11 : 0;
  const nilaiPPh23 = includePPh23 ? setelahDiskon * 0.02 : 0;
  const totalNominalPenawaran = setelahDiskon + nilaiPPN - nilaiPPh23;

  // --- HANDLER PRA PO ---
  const openAddPraPo = () => {
    setEditingPraPoId(null);
    setPraPoStep(1);
    setPraPoForm({
      nomorDokumen: `PRA-PO/2026/${String(pipelineList.length + 1).padStart(3, '0')}`,
      tglMulai: toDateInput(),
      tglSelesai: toDateInput(),
      kategoriCommerce: 'COMMERCE_1',
      funnelType: 'Normal',
      ikutiDataMitra: true,
      mitraId: mitraList[0]?.id || '',
      namaMitraBaru: '',
      inisial: '',
      picNama: '',
      picJabatan: '',
      picPhone: '',
      picEmail: '',
      alamat: '',
      provinsi: 'DKI Jakarta',
      kota: 'Jakarta Selatan',
      judulPeluang: '',
      insentifInfo: '',
      layanan: 'Tenaga Alih Daya (TAD)',
      tipePerhitungan: 'Cost Plus / Management Fee',
      jumlahKebutuhan: 10,
      namaSales: 'Admin Commerce',
      sumberInfo: 'Direct / Referensi',
      estimasiPeriode: '12 Bulan',
      potensi: 'Tinggi',
      progresPersen: 35,
      kunciUtama: '',
      statusFunnel: 'ON_PROGRESS',
      deskripsiProgres: '',
    });
    setShowPraPoForm(true);
  };

  const openEditPraPo = (p) => {
    setEditingPraPoId(p.id);
    setPraPoStep(1);
    setPraPoForm({
      ...praPoForm,
      nomorDokumen: p.nomorDokumen || '',
      tglMulai: toDateInput(p.tglMulai),
      tglSelesai: toDateInput(p.tglSelesai),
      kategoriCommerce: p.kategoriCommerce || 'COMMERCE_1',
      mitraId: p.mitraId || '',
      judulPeluang: p.judulPeluang || '',
      layanan: p.layanan || 'Tenaga Alih Daya (TAD)',
      namaSales: p.namaSales || 'Admin Commerce',
      potensi: p.potensi || 'Tinggi',
      progresPersen: p.progresPersen || 35,
      statusFunnel: p.statusFunnel || 'ON_PROGRESS',
      deskripsiProgres: p.deskripsiProgres || '',
    });
    if (p.penawaranJson) {
      try {
        const parsed = JSON.parse(p.penawaranJson);
        if (parsed.tadRows) setTadRows(parsed.tadRows);
        if (parsed.barangRows) setBarangRows(parsed.barangRows);
      } catch {}
    }
    setShowPraPoForm(true);
  };

  const handleSavePraPo = async (tahapanTarget = 'INFO_PELUANG') => {
    const selectedMitra = mitraList.find((m) => String(m.id) === String(praPoForm.mitraId));
    const method = editingPraPoId ? 'PUT' : 'POST';
    const payload = {
      id: editingPraPoId,
      nomorDokumen: praPoForm.nomorDokumen,
      judulPeluang: praPoForm.judulPeluang || 'Peluang Baru',
      tahapan: tahapanTarget,
      statusFunnel: praPoForm.statusFunnel,
      kategoriCommerce: praPoForm.kategoriCommerce,
      layanan: praPoForm.layanan,
      industri: selectedMitra?.industri || 'Enterprise',
      namaSales: praPoForm.namaSales,
      sumberInfo: praPoForm.sumberInfo,
      estimasiPeriode: praPoForm.estimasiPeriode,
      potensi: praPoForm.potensi,
      progresPersen: tahapanTarget === 'PENAWARAN' ? 60 : Number(praPoForm.progresPersen),
      tglMulai: praPoForm.tglMulai,
      tglSelesai: praPoForm.tglSelesai,
      estimasiNilai: totalNominalPenawaran > 0 ? totalNominalPenawaran : 250000000,
      deskripsiProgres: praPoForm.deskripsiProgres,
      mitraId: praPoForm.mitraId || null,
      penawaranJson: {
        tadRows,
        barangRows,
        includePPN,
        includePPh23,
        diskonNominal,
        catatanPenawaran,
      },
    };

    const res = await fetch('/api/commerce/pipeline', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setShowPraPoForm(false);
      loadAllData();
    } else {
      alert('Gagal menyimpan data Pra PO.');
    }
  };

  const handleDeletePraPo = async (id, judul) => {
    if (!confirm(`Yakin ingin menghapus Pra PO "${judul}"?`)) return;
    const res = await fetch(`/api/commerce/pipeline?id=${id}`, { method: 'DELETE' });
    if (res.ok) loadAllData();
  };

  // --- HANDLER MITRA ---
  const handleSaveMitra = async (e) => {
    e.preventDefault();
    const method = editingMitraId ? 'PUT' : 'POST';
    const payload = editingMitraId ? { ...mitraForm, id: editingMitraId } : mitraForm;
    const res = await fetch('/api/commerce/mitra', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setShowMitraModal(false);
      loadAllData();
    }
  };

  // --- HANDLER KOMPETITOR ---
  const handleSaveKompetitor = async (e) => {
    e.preventDefault();
    const method = editingKompetitorId ? 'PUT' : 'POST';
    const payload = editingKompetitorId ? { ...kompetitorForm, id: editingKompetitorId } : kompetitorForm;
    const res = await fetch('/api/commerce/kompetitor', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setShowKompetitorModal(false);
      loadAllData();
    }
  };

  const handleDeleteKompetitor = async (id, nama) => {
    if (!confirm(`Hapus kompetitor "${nama}"?`)) return;
    const res = await fetch(`/api/commerce/kompetitor?id=${id}`, { method: 'DELETE' });
    if (res.ok) loadAllData();
  };

  // --- HANDLER SALES KENDALA ---
  const handleSaveKendala = async (e) => {
    e.preventDefault();
    const method = editingKendalaId ? 'PUT' : 'POST';
    const payload = editingKendalaId ? { ...kendalaForm, id: editingKendalaId } : kendalaForm;
    const res = await fetch('/api/commerce/kendala', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setShowKendalaModal(false);
      loadAllData();
    }
  };

  const renderStatusPill = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'ON_PROGRESS' || s === 'AKTIF' || s === 'SUDAH_ADA_SOLUSI') {
      return <span className={styles.statusPillGreen}>{status.replace(/_/g, ' ')}</span>;
    }
    if (s === 'PENDING' || s === 'PROSPEK') {
      return <span className={styles.statusPillAmber}>{status.replace(/_/g, ' ')}</span>;
    }
    if (s === 'BATAL' || s === 'KENDALA' || s === 'TIDAK_AKTIF' || s === 'BELUM_ADA_SOLUSI') {
      return <span className={styles.statusPillRed}>{status.replace(/_/g, ' ')}</span>;
    }
    return <span className={styles.statusPillBlue}>{status}</span>;
  };

  const exportCSV = (filename, headers, rows) => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.map((v) => `"${v ?? ''}"`).join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={styles.pageWrapper}>
      {/* Top Corporate Blue Navbar */}
      <header className={styles.topBlueBar}>
        <button
          type="button"
          onClick={() => router.push('/dashboard')}
          className={styles.brandGroup}
        >
          <img
            src="/logo-bpl.png"
            alt="Logo BPL"
            style={{ height: '44px', width: 'auto', objectFit: 'contain', display: 'block' }}
          />
        </button>

        <div className={styles.topRight}>
          <button type="button" className={styles.notifBtn}>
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

        <nav className={styles.subNavPill}>
          <button
            type="button"
            onClick={() => router.push('/commerce/dashboard')}
            className={styles.subNavBtn}
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveFeature('prapo');
              setShowPraPoForm(false);
            }}
            className={`${styles.subNavBtn} ${styles.subNavBtnActive}`}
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

      {/* Main Content */}
      <main className={styles.container}>
        {/* =================================================================
            FITUR 1: DATA PRA PO + FORM MULTI-STEP (INFO PELUANG & PENAWARAN)
           ================================================================= */}
        {activeFeature === 'prapo' && !showPraPoForm && (
          <>
            <div className={styles.pageTopRow}>
              <div>
                <h1 className={styles.pageTitle}>Data Pra PO</h1>
                <p className={styles.pageDesc}>
                  Kelola daftar peluang bisnis (Pra-PO), estimasi nilai penawaran, dan progres negosiasi mitra.
                </p>
              </div>
            </div>

            <section className={styles.cardSection}>
              <div className={styles.toolbar}>
                <div className={styles.toolbarLeft}>
                  <div className={styles.searchBox}>
                    <Search size={16} color="#64748b" />
                    <input
                      type="text"
                      placeholder="Cari nomor dokumen, mitra, atau layanan..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className={styles.searchInput}
                    />
                  </div>
                  <select
                    value={filterCommerce}
                    onChange={(e) => setFilterCommerce(e.target.value)}
                    className={styles.filterSelect}
                  >
                    <option value="ALL">Pilih Commerce</option>
                    <option value="COMMERCE_1">Commerce I</option>
                    <option value="COMMERCE_2">Commerce II</option>
                    <option value="COMMERCE_3">Commerce III</option>
                  </select>
                </div>

                <button type="button" onClick={openAddPraPo} className={styles.primaryBtn}>
                  <Plus size={16} />
                  <span>Tambah Data</span>
                </button>
              </div>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Nomor Dokumen</th>
                      <th>Mitra</th>
                      <th>Layanan</th>
                      <th>Industri</th>
                      <th>Sales</th>
                      <th>Commerce</th>
                      <th>Tanggal</th>
                      <th>Potensi</th>
                      <th>Progres</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pipelineList
                      .filter(
                        (p) =>
                          (filterCommerce === 'ALL' || p.kategoriCommerce === filterCommerce) &&
                          (p.judulPeluang.toLowerCase().includes(search.toLowerCase()) ||
                            (p.mitra?.namaMitra || '').toLowerCase().includes(search.toLowerCase()))
                      )
                      .map((p, idx) => (
                        <tr key={p.id}>
                          <td>{idx + 1}</td>
                          <td style={{ fontWeight: 600 }}>
                            {p.nomorDokumen || `PRA-PO/2026/${String(p.id).padStart(3, '0')}`}
                          </td>
                          <td className={styles.textLeft}>
                            <div style={{ fontWeight: 600 }}>{p.mitra?.namaMitra || p.judulPeluang}</div>
                            <div style={{ fontSize: '11.5px', color: '#64748b' }}>{p.judulPeluang}</div>
                          </td>
                          <td>{p.layanan || 'Tenaga Alih Daya'}</td>
                          <td>{p.industri || p.mitra?.industri || '-'}</td>
                          <td>{p.namaSales || 'Admin Sales'}</td>
                          <td>{p.kategoriCommerce.replace('_', ' ')}</td>
                          <td>{formatTanggal(p.createdAt)}</td>
                          <td>{p.potensi || 'Tinggi'}</td>
                          <td>
                            <div className={styles.progressWrap}>
                              <div className={styles.progressTrack}>
                                <div
                                  className={styles.progressFill}
                                  style={{ width: `${p.progresPersen || 35}%` }}
                                />
                              </div>
                              <span style={{ fontSize: '12px', fontWeight: 600 }}>
                                {p.progresPersen || 35}%
                              </span>
                            </div>
                          </td>
                          <td>{renderStatusPill(p.statusFunnel || 'ON_PROGRESS')}</td>
                          <td>
                            <div className={styles.actionGroup}>
                              <button
                                type="button"
                                onClick={() => openEditPraPo(p)}
                                className={styles.editBtn}
                                title="Edit / Lanjut Penawaran"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeletePraPo(p.id, p.judulPeluang)}
                                className={styles.deleteBtn}
                                title="Hapus"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {/* FORM MULTI-STEP TAMBAH PRA PO (STEP 1: INFO PELUANG & STEP 2: PENAWARAN) */}
        {activeFeature === 'prapo' && showPraPoForm && (
          <div className={styles.stepFormContainer}>
            <div className={styles.stepHeaderBar}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <button
                  type="button"
                  onClick={() => (praPoStep === 2 ? setPraPoStep(1) : setShowPraPoForm(false))}
                  className={styles.cancelBtn}
                >
                  <ArrowLeft size={15} /> Kembali
                </button>
                <div>
                  <h2 className={styles.modalTitle}>
                    {praPoStep === 1 ? 'Tambah Data Pra PO — Info Peluang' : 'Form Penawaran Harga'}
                  </h2>
                  <span style={{ fontSize: '12px', color: '#64748b' }}>
                    Unit Bisnis: <strong>{labelKategori[praPoForm.kategoriCommerce]}</strong>
                  </span>
                </div>
              </div>

              <div className={styles.stepPills}>
                <span className={praPoStep === 1 ? styles.stepBadgeActive : styles.stepBadgeInactive}>
                  1. Info Peluang
                </span>
                <span className={praPoStep === 2 ? styles.stepBadgeActive : styles.stepBadgeInactive}>
                  2. Penawaran
                </span>
              </div>
            </div>

            {praPoStep === 1 ? (
              <>
                {/* Informasi Umum Dokumen */}
                <div className={styles.subSectionBox}>
                  <div className={styles.subSectionTitle}>Informasi Dokumen Pra-PO</div>
                  <div className={styles.formGrid3}>
                    <div>
                      <label className={styles.formLabel}>Nomor Dokumen Pra PO</label>
                      <input
                        type="text"
                        value={praPoForm.nomorDokumen}
                        onChange={(e) => setPraPoForm({ ...praPoForm, nomorDokumen: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                    <div>
                      <label className={styles.formLabel}>Tanggal Mulai</label>
                      <input
                        type="date"
                        value={praPoForm.tglMulai}
                        onChange={(e) => setPraPoForm({ ...praPoForm, tglMulai: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                    <div>
                      <label className={styles.formLabel}>Tanggal Selesai</label>
                      <input
                        type="date"
                        value={praPoForm.tglSelesai}
                        onChange={(e) => setPraPoForm({ ...praPoForm, tglSelesai: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                    <div>
                      <label className={styles.formLabel}>Kategori Commerce</label>
                      <select
                        value={praPoForm.kategoriCommerce}
                        onChange={(e) => setPraPoForm({ ...praPoForm, kategoriCommerce: e.target.value })}
                        className={styles.formSelect}
                      >
                        <option value="COMMERCE_1">Commerce I</option>
                        <option value="COMMERCE_2">Commerce II</option>
                        <option value="COMMERCE_3">Commerce III</option>
                      </select>
                    </div>
                    <div>
                      <label className={styles.formLabel}>Funnel</label>
                      <select
                        value={praPoForm.funnelType}
                        onChange={(e) => setPraPoForm({ ...praPoForm, funnelType: e.target.value })}
                        className={styles.formSelect}
                      >
                        <option value="Normal">Normal</option>
                        <option value="Fast Track">Fast Track</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Card Calon Mitra */}
                <div className={styles.subSectionBox}>
                  <div className={styles.subSectionTitle}>Calon Mitra</div>
                  <div className={styles.formGrid3}>
                    <div>
                      <label className={styles.formLabel}>Pilih Mitra Terdaftar</label>
                      <select
                        value={praPoForm.mitraId}
                        onChange={(e) => setPraPoForm({ ...praPoForm, mitraId: e.target.value })}
                        className={styles.formSelect}
                      >
                        <option value="">-- Pilih Calon Mitra --</option>
                        {mitraList.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.namaMitra}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className={styles.formLabel}>Inisial</label>
                      <input
                        type="text"
                        placeholder="Contoh: BNI / TLKM"
                        value={praPoForm.inisial}
                        onChange={(e) => setPraPoForm({ ...praPoForm, inisial: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                    <div>
                      <label className={styles.formLabel}>Nama PIC</label>
                      <input
                        type="text"
                        placeholder="Nama lengkap PIC"
                        value={praPoForm.picNama}
                        onChange={(e) => setPraPoForm({ ...praPoForm, picNama: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                    <div>
                      <label className={styles.formLabel}>Jabatan PIC</label>
                      <input
                        type="text"
                        placeholder="Procurement / HR Manager"
                        value={praPoForm.picJabatan}
                        onChange={(e) => setPraPoForm({ ...praPoForm, picJabatan: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                    <div>
                      <label className={styles.formLabel}>Nomor Handphone</label>
                      <input
                        type="text"
                        placeholder="0812..."
                        value={praPoForm.picPhone}
                        onChange={(e) => setPraPoForm({ ...praPoForm, picPhone: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                    <div>
                      <label className={styles.formLabel}>Email PIC</label>
                      <input
                        type="email"
                        placeholder="pic@perusahaan.co.id"
                        value={praPoForm.picEmail}
                        onChange={(e) => setPraPoForm({ ...praPoForm, picEmail: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                  </div>
                </div>

                {/* Card Objective */}
                <div className={styles.subSectionBox}>
                  <div className={styles.subSectionTitle}>Objective & Peluang Bisnis</div>
                  <div className={styles.formGrid3}>
                    <div className={styles.formFull}>
                      <label className={styles.formLabel}>Nama Proyek *</label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Pengadaan Tenaga IT Support & Helpdesk"
                        value={praPoForm.judulPeluang}
                        onChange={(e) => setPraPoForm({ ...praPoForm, judulPeluang: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                    <div>
                      <label className={styles.formLabel}>Layanan</label>
                      <input
                        type="text"
                        value={praPoForm.layanan}
                        onChange={(e) => setPraPoForm({ ...praPoForm, layanan: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                    <div>
                      <label className={styles.formLabel}>Sales PIC</label>
                      <input
                        type="text"
                        value={praPoForm.namaSales}
                        onChange={(e) => setPraPoForm({ ...praPoForm, namaSales: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                    <div>
                      <label className={styles.formLabel}>Potensi</label>
                      <select
                        value={praPoForm.potensi}
                        onChange={(e) => setPraPoForm({ ...praPoForm, potensi: e.target.value })}
                        className={styles.formSelect}
                      >
                        <option value="Tinggi">Tinggi</option>
                        <option value="Sedang">Sedang</option>
                        <option value="Rendah">Rendah</option>
                      </select>
                    </div>
                    <div>
                      <label className={styles.formLabel}>Status Funnel</label>
                      <select
                        value={praPoForm.statusFunnel}
                        onChange={(e) => setPraPoForm({ ...praPoForm, statusFunnel: e.target.value })}
                        className={styles.formSelect}
                      >
                        <option value="ON_PROGRESS">On Progress</option>
                        <option value="PENDING">Pending</option>
                        <option value="BATAL">Batal</option>
                        <option value="KENDALA">Kendala</option>
                      </select>
                    </div>
                    <div>
                      <label className={styles.formLabel}>Progres (%)</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={praPoForm.progresPersen}
                        onChange={(e) => setPraPoForm({ ...praPoForm, progresPersen: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                    <div className={styles.formFull}>
                      <label className={styles.formLabel}>Deskripsi Progres Pra PO</label>
                      <input
                        type="text"
                        placeholder="Catatan tindak lanjut peluang..."
                        value={praPoForm.deskripsiProgres}
                        onChange={(e) => setPraPoForm({ ...praPoForm, deskripsiProgres: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                  </div>
                </div>

                <div className={styles.modalFooter}>
                  <button
                    type="button"
                    onClick={() => handleSavePraPo('INFO_PELUANG')}
                    className={styles.cancelBtn}
                  >
                    Simpan Draft
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowConfirmStep2(true)}
                    className={styles.primaryBtn}
                  >
                    <span>Lanjut Penawaran</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              </>
            ) : (
              /* STEP 2: FORM PENAWARAN (KEBUTUHAN TAD, BARANG, PPN, PPH 23, RINGKASAN) */
              <>
                <div className={styles.subSectionBox}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div className={styles.subSectionTitle} style={{ marginBottom: 0 }}>
                      Tambah Kebutuhan TAD
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setTadRows([
                          ...tadRows,
                          { posisi: '', tipeHarga: 'UMP', wilayah: 'DKI Jakarta', keterangan: '', jumlah: 1, satuan: 'Orang', durasi: 12, hargaSatuan: 5500000 },
                        ])
                      }
                      className={styles.primaryBtn}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      <Plus size={14} /> Tambah Data
                    </button>
                  </div>

                  <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Posisi</th>
                          <th>Harga</th>
                          <th>Wilayah</th>
                          <th>Jumlah</th>
                          <th>Durasi (Bln)</th>
                          <th>Harga Satuan (Rp)</th>
                          <th>Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tadRows.map((row, idx) => (
                          <tr key={idx}>
                            <td>
                              <input
                                type="text"
                                value={row.posisi}
                                onChange={(e) => {
                                  const next = [...tadRows];
                                  next[idx].posisi = e.target.value;
                                  setTadRows(next);
                                }}
                                className={styles.formInput}
                              />
                            </td>
                            <td>
                              <select
                                value={row.tipeHarga}
                                onChange={(e) => {
                                  const next = [...tadRows];
                                  next[idx].tipeHarga = e.target.value;
                                  setTadRows(next);
                                }}
                                className={styles.formSelect}
                              >
                                <option value="UMP">UMP</option>
                                <option value="UMK">UMK</option>
                              </select>
                            </td>
                            <td>
                              <input
                                type="text"
                                value={row.wilayah}
                                onChange={(e) => {
                                  const next = [...tadRows];
                                  next[idx].wilayah = e.target.value;
                                  setTadRows(next);
                                }}
                                className={styles.formInput}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                value={row.jumlah}
                                onChange={(e) => {
                                  const next = [...tadRows];
                                  next[idx].jumlah = e.target.value;
                                  setTadRows(next);
                                }}
                                className={styles.formInput}
                                style={{ width: '75px' }}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                value={row.durasi}
                                onChange={(e) => {
                                  const next = [...tadRows];
                                  next[idx].durasi = e.target.value;
                                  setTadRows(next);
                                }}
                                className={styles.formInput}
                                style={{ width: '75px' }}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                value={row.hargaSatuan}
                                onChange={(e) => {
                                  const next = [...tadRows];
                                  next[idx].hargaSatuan = e.target.value;
                                  setTadRows(next);
                                }}
                                className={styles.formInput}
                              />
                            </td>
                            <td style={{ fontWeight: 700 }}>
                              {formatRupiah((row.jumlah || 0) * (row.durasi || 1) * (row.hargaSatuan || 0))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Kebutuhan Barang */}
                <div className={styles.subSectionBox}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                    <div className={styles.subSectionTitle} style={{ marginBottom: 0 }}>
                      Tambah Kebutuhan Barang
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setBarangRows([
                          ...barangRows,
                          { jenisBarang: '', wilayah: 'Jakarta', keterangan: '', jumlah: 1, satuan: 'Unit', durasi: 1, hargaSatuan: 500000 },
                        ])
                      }
                      className={styles.primaryBtn}
                      style={{ padding: '6px 12px', fontSize: '12px' }}
                    >
                      <Plus size={14} /> Tambah Data
                    </button>
                  </div>

                  <div className={styles.tableWrapper}>
                    <table className={styles.table}>
                      <thead>
                        <tr>
                          <th>Jenis Barang</th>
                          <th>Wilayah</th>
                          <th>Jumlah</th>
                          <th>Durasi</th>
                          <th>Harga Satuan (Rp)</th>
                          <th>Subtotal</th>
                        </tr>
                      </thead>
                      <tbody>
                        {barangRows.map((row, idx) => (
                          <tr key={idx}>
                            <td>
                              <input
                                type="text"
                                value={row.jenisBarang}
                                onChange={(e) => {
                                  const next = [...barangRows];
                                  next[idx].jenisBarang = e.target.value;
                                  setBarangRows(next);
                                }}
                                className={styles.formInput}
                              />
                            </td>
                            <td>
                              <input
                                type="text"
                                value={row.wilayah}
                                onChange={(e) => {
                                  const next = [...barangRows];
                                  next[idx].wilayah = e.target.value;
                                  setBarangRows(next);
                                }}
                                className={styles.formInput}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                value={row.jumlah}
                                onChange={(e) => {
                                  const next = [...barangRows];
                                  next[idx].jumlah = e.target.value;
                                  setBarangRows(next);
                                }}
                                className={styles.formInput}
                                style={{ width: '75px' }}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                value={row.durasi}
                                onChange={(e) => {
                                  const next = [...barangRows];
                                  next[idx].durasi = e.target.value;
                                  setBarangRows(next);
                                }}
                                className={styles.formInput}
                                style={{ width: '75px' }}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                value={row.hargaSatuan}
                                onChange={(e) => {
                                  const next = [...barangRows];
                                  next[idx].hargaSatuan = e.target.value;
                                  setBarangRows(next);
                                }}
                                className={styles.formInput}
                              />
                            </td>
                            <td style={{ fontWeight: 700 }}>
                              {formatRupiah((row.jumlah || 0) * (row.durasi || 1) * (row.hargaSatuan || 0))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pajak & 6 Kartu Ringkasan Estimasi Pra-PO */}
                <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '12px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={includePPN}
                      onChange={(e) => setIncludePPN(e.target.checked)}
                    />
                    Include PPN (11%)
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: 600 }}>
                    <input
                      type="checkbox"
                      checked={includePPh23}
                      onChange={(e) => setIncludePPh23(e.target.checked)}
                    />
                    Include PPh 23 (2%)
                  </label>
                </div>

                <div className={styles.summaryCards6}>
                  <div className={styles.summaryMiniCard}>
                    <div className={styles.summaryMiniLabel}>Estimasi Revenue</div>
                    <div className={styles.summaryMiniVal}>{formatRupiah(estimasiRevenue)}</div>
                  </div>
                  <div className={styles.summaryMiniCard}>
                    <div className={styles.summaryMiniLabel}>Nominal Penawaran (Min - Max)</div>
                    <div className={styles.summaryMiniVal}>{formatRupiah(estimasiRevenue)}</div>
                  </div>
                  <div className={styles.summaryMiniCard}>
                    <div className={styles.summaryMiniLabel}>Setelah Diskon</div>
                    <div className={styles.summaryMiniVal}>{formatRupiah(setelahDiskon)}</div>
                  </div>
                  <div className={styles.summaryMiniCard}>
                    <div className={styles.summaryMiniLabel}>Setelah PPN (+11%)</div>
                    <div className={styles.summaryMiniVal}>{formatRupiah(setelahDiskon + nilaiPPN)}</div>
                  </div>
                  <div className={styles.summaryMiniCard}>
                    <div className={styles.summaryMiniLabel}>Potongan PPh 23 (-2%)</div>
                    <div className={styles.summaryMiniVal}>{formatRupiah(nilaiPPh23)}</div>
                  </div>
                  <div className={styles.summaryMiniCard} style={{ backgroundColor: '#f0f9ff' }}>
                    <div className={styles.summaryMiniLabel}>Total Nominal Penawaran</div>
                    <div className={styles.summaryMiniVal} style={{ color: '#0284c7' }}>
                      {formatRupiah(totalNominalPenawaran)}
                    </div>
                  </div>
                </div>

                <div className={styles.modalFooter}>
                  <button type="button" onClick={() => setPraPoStep(1)} className={styles.cancelBtn}>
                    Kembali ke Info Peluang
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSavePraPo('PENAWARAN')}
                    className={styles.primaryBtn}
                  >
                    Simpan Penawaran
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* =================================================================
            FITUR 2: LIST PROJECT
           ================================================================= */}
        {activeFeature === 'project' && (
          <>
            <div className={styles.pageTopRow}>
              <div>
                <h1 className={styles.pageTitle}>List Project</h1>
                <p className={styles.pageDesc}>
                  Daftar proyek aktif beserta durasi kontrak, nomor PO, PKS BPL/Mitra, nilai PKS, dan realisasinya.
                </p>
              </div>
            </div>

            <section className={styles.cardSection}>
              <div className={styles.toolbar}>
                <div className={styles.toolbarLeft}>
                  <div className={styles.searchBox}>
                    <Search size={16} color="#64748b" />
                    <input
                      type="text"
                      placeholder="Cari nomor PO, mitra, atau nama proyek..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className={styles.searchInput}
                    />
                  </div>
                  <select
                    value={filterCommerce}
                    onChange={(e) => setFilterCommerce(e.target.value)}
                    className={styles.filterSelect}
                  >
                    <option value="ALL">Semua Commerce (I, II, III)</option>
                    <option value="COMMERCE_1">Commerce I</option>
                    <option value="COMMERCE_2">Commerce II</option>
                    <option value="COMMERCE_3">Commerce III</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    exportCSV(
                      'list-project-boss.csv',
                      ['No', 'Nomor PO', 'Mitra', 'Nama Proyek', 'Commerce', 'Nilai PKS'],
                      projectList.map((p, i) => [
                        i + 1,
                        p.nomorPO,
                        p.mitra?.namaMitra,
                        p.namaPO,
                        p.kategoriCommerce,
                        p.nilaiProyek,
                      ])
                    )
                  }
                  className={styles.warningBtn}
                >
                  <Download size={16} />
                  <span>Unduh</span>
                </button>
              </div>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Tgl Terbit</th>
                      <th>Tgl Mulai</th>
                      <th>Tgl Berakhir</th>
                      <th>Durasi Tersisa</th>
                      <th>Nomor PO</th>
                      <th>Nomor PKS BPL</th>
                      <th>Nomor PKS Mitra</th>
                      <th>Commerce</th>
                      <th>Mitra</th>
                      <th>Nama Proyek</th>
                      <th>Nama Sales</th>
                      <th>Layanan</th>
                      <th>Jenis Industri</th>
                      <th>Nilai PKS</th>
                      <th>Realisasi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {projectList
                      .filter(
                        (k) =>
                          (filterCommerce === 'ALL' || k.kategoriCommerce === filterCommerce) &&
                          (k.namaPO.toLowerCase().includes(search.toLowerCase()) ||
                            k.nomorPO.toLowerCase().includes(search.toLowerCase()) ||
                            (k.mitra?.namaMitra || '').toLowerCase().includes(search.toLowerCase()))
                      )
                      .map((k, idx) => {
                        const sisaHari = Math.max(
                          Math.ceil((new Date(k.tglSelesai) - new Date()) / (1000 * 60 * 60 * 24)),
                          0
                        );
                        return (
                          <tr key={k.id}>
                            <td>{idx + 1}</td>
                            <td>{formatTanggal(k.createdAt)}</td>
                            <td>{formatTanggal(k.tglMulai)}</td>
                            <td>{formatTanggal(k.tglSelesai)}</td>
                            <td>
                              <span className={sisaHari <= 30 ? styles.statusPillRed : styles.statusPillGreen}>
                                {sisaHari} Hari
                              </span>
                            </td>
                            <td style={{ fontWeight: 600 }}>{k.nomorPO}</td>
                            <td>{k.nomorPKSBPL || `PKS-BPL/${k.id}/2026`}</td>
                            <td>{k.nomorPKSMitra || `PKS-MTR/${k.id}/2026`}</td>
                            <td>{k.kategoriCommerce.replace('_', ' ')}</td>
                            <td className={styles.textLeft}>{k.mitra?.namaMitra || '-'}</td>
                            <td className={styles.textLeft} style={{ fontWeight: 600 }}>{k.namaPO}</td>
                            <td>{k.namaSales || 'Sales BPL'}</td>
                            <td>{k.layanan || k.jenisKontrak}</td>
                            <td>{k.mitra?.industri || '-'}</td>
                            <td className={styles.textRight}>{formatRupiah(k.nilaiProyek)}</td>
                            <td className={styles.textRight}>{formatRupiah(k.realisasiNilai || k.nilaiProyek)}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {/* =================================================================
            FITUR 3: DATA MITRA
           ================================================================= */}
        {activeFeature === 'mitra' && (
          <>
            <div className={styles.pageTopRow}>
              <div>
                <h1 className={styles.pageTitle}>Data Mitra</h1>
                <p className={styles.pageDesc}>
                  Master data Calon Mitra dan Mitra aktif beserta kelengkapan dokumen legalitasnya.
                </p>
              </div>
            </div>

            <section className={styles.cardSection}>
              <div className={styles.toolbar}>
                <div className={styles.toolbarLeft}>
                  <div className={styles.searchBox}>
                    <Search size={16} color="#64748b" />
                    <input
                      type="text"
                      placeholder="Cari nama mitra, kota, atau industri..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className={styles.searchInput}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() =>
                      exportCSV(
                        'data-mitra-boss.csv',
                        ['No', 'Nomor Mitra', 'Nama Mitra', 'Kota', 'Industri', 'Status'],
                        mitraList.map((m, i) => [
                          i + 1,
                          m.nomorMitra || `MTR-${m.id}`,
                          m.namaMitra,
                          m.kota,
                          m.industri,
                          m.statusMitra || 'AKTIF',
                        ])
                      )
                    }
                    className={styles.warningBtn}
                  >
                    <Download size={16} />
                    <span>Unduh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingMitraId(null);
                      setShowMitraModal(true);
                    }}
                    className={styles.primaryBtn}
                  >
                    <Plus size={16} />
                    <span>Tambah Data</span>
                  </button>
                </div>
              </div>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Nomor Mitra</th>
                      <th>Tanggal Join</th>
                      <th>Mitra</th>
                      <th>Kota</th>
                      <th>Industri</th>
                      <th>Tipe Mitra</th>
                      <th>Kelengkapan Data</th>
                      <th>Status</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {mitraList
                      .filter(
                        (m) =>
                          m.namaMitra.toLowerCase().includes(search.toLowerCase()) ||
                          m.kota.toLowerCase().includes(search.toLowerCase())
                      )
                      .map((m, idx) => (
                        <tr key={m.id}>
                          <td>{idx + 1}</td>
                          <td style={{ fontWeight: 600 }}>
                            {m.nomorMitra || `MTR-2026-${String(m.id).padStart(3, '0')}`}
                          </td>
                          <td>{formatTanggal(m.tanggalJoin)}</td>
                          <td className={styles.textLeft} style={{ fontWeight: 600 }}>
                            {m.namaMitra}
                          </td>
                          <td>{m.kota}</td>
                          <td>{m.industri}</td>
                          <td>{m.tipeMitra === 'CALON_MITRA' ? 'Calon Mitra' : 'Mitra'}</td>
                          <td>
                            <span
                              className={
                                m.kelengkapanData !== false
                                  ? styles.statusPillGreen
                                  : styles.statusPillAmber
                              }
                            >
                              {m.kelengkapanData !== false ? 'Sudah' : 'Belum'}
                            </span>
                          </td>
                          <td>{renderStatusPill(m.statusMitra || (m.statusAktif ? 'AKTIF' : 'TIDAK_AKTIF'))}</td>
                          <td>
                            <div className={styles.actionGroup}>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingMitraId(m.id);
                                  setMitraForm({
                                    namaMitra: m.namaMitra,
                                    tanggalJoin: toDateInput(m.tanggalJoin),
                                    divisi: m.divisi,
                                    kota: m.kota,
                                    industri: m.industri,
                                    kategoriCommerce: m.kategoriCommerce,
                                    tipeMitra: m.tipeMitra || 'MITRA',
                                    statusMitra: m.statusMitra || 'AKTIF',
                                    tglMulaiKontrak: toDateInput(m.tglMulaiKontrak),
                                    tglSelesaiKontrak: toDateInput(m.tglSelesaiKontrak),
                                  });
                                  setShowMitraModal(true);
                                }}
                                className={styles.editBtn}
                              >
                                <Settings size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {/* =================================================================
            FITUR 4: DATA KOMPETITOR
           ================================================================= */}
        {activeFeature === 'kompetitor' && (
          <>
            <div className={styles.pageTopRow}>
              <div>
                <h1 className={styles.pageTitle}>Data Kompetitor</h1>
                <p className={styles.pageDesc}>
                  Pemetaan kompetitor penyedia layanan alih daya dan solusi bisnis di setiap wilayah.
                </p>
              </div>
            </div>

            <section className={styles.cardSection}>
              <div className={styles.toolbar}>
                <div className={styles.searchBox}>
                  <Search size={16} color="#64748b" />
                  <input
                    type="text"
                    placeholder="Cari nama perusahaan, brand, atau kota..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className={styles.searchInput}
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button
                    type="button"
                    onClick={() =>
                      exportCSV(
                        'data-kompetitor-boss.csv',
                        ['No', 'Mitra', 'Brand', 'Kota', 'Layanan', 'Website'],
                        kompetitorList.map((k, i) => [i + 1, k.namaMitra, k.brand, k.kota, k.layanan, k.website])
                      )
                    }
                    className={styles.warningBtn}
                  >
                    <Download size={16} />
                    <span>Unduh</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingKompetitorId(null);
                      setKompetitorForm({ namaMitra: '', brand: '', kota: '', layanan: '', website: '', catatan: '' });
                      setShowKompetitorModal(true);
                    }}
                    className={styles.primaryBtn}
                  >
                    <Plus size={16} />
                    <span>Tambah Data</span>
                  </button>
                </div>
              </div>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Mitra / Perusahaan</th>
                      <th>Brand</th>
                      <th>Kota</th>
                      <th>Layanan</th>
                      <th>Website</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kompetitorList.length === 0 ? (
                      <tr>
                        <td colSpan={7} style={{ padding: '32px', color: '#64748b' }}>
                          Belum ada data kompetitor. Klik <strong>+ Tambah Data</strong> untuk menambahkan.
                        </td>
                      </tr>
                    ) : (
                      kompetitorList
                        .filter(
                          (k) =>
                            k.namaMitra.toLowerCase().includes(search.toLowerCase()) ||
                            k.brand.toLowerCase().includes(search.toLowerCase())
                        )
                        .map((k, idx) => (
                          <tr key={k.id}>
                            <td>{idx + 1}</td>
                            <td className={styles.textLeft} style={{ fontWeight: 600 }}>{k.namaMitra}</td>
                            <td>{k.brand}</td>
                            <td>{k.kota}</td>
                            <td>{k.layanan}</td>
                            <td>{k.website || '-'}</td>
                            <td>
                              <div className={styles.actionGroup}>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingKompetitorId(k.id);
                                    setKompetitorForm(k);
                                    setShowKompetitorModal(true);
                                  }}
                                  className={styles.editBtn}
                                >
                                  <Pencil size={13} />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteKompetitor(k.id, k.namaMitra)}
                                  className={styles.deleteBtn}
                                >
                                  <Trash2 size={13} />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {/* =================================================================
            FITUR 5: RIWAYAT SALES / SALES KENDALA
           ================================================================= */}
        {activeFeature === 'kendala' && (
          <>
            <div className={styles.pageTopRow}>
              <div>
                <h1 className={styles.pageTitle}>Sales Kendala</h1>
                <p className={styles.pageDesc}>
                  Pemantauan kendala negosiasi, dokumen, dan tindak lanjut solusi pada setiap peluang/PO.
                </p>
              </div>
            </div>

            <section className={styles.cardSection}>
              <div className={styles.toolbar}>
                <div className={styles.toolbarLeft}>
                  <div className={styles.searchBox}>
                    <Search size={16} color="#64748b" />
                    <input
                      type="text"
                      placeholder="Cari nomor PO, kondisi, atau mitra..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className={styles.searchInput}
                    />
                  </div>
                  <select
                    value={filterCommerce}
                    onChange={(e) => setFilterCommerce(e.target.value)}
                    className={styles.filterSelect}
                  >
                    <option value="ALL">Semua Commerce</option>
                    <option value="COMMERCE_1">Commerce I</option>
                    <option value="COMMERCE_2">Commerce II</option>
                    <option value="COMMERCE_3">Commerce III</option>
                  </select>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setEditingKendalaId(null);
                    setKendalaForm({
                      nomorPO: '',
                      judulKondisi: '',
                      deskripsiKondisi: '',
                      kategoriCommerce: 'COMMERCE_1',
                      permasalahan: '',
                      potensi: 'Sedang',
                      progresPersen: 50,
                      keputusan: 'BELUM_ADA_SOLUSI',
                      mitraId: mitraList[0]?.id || '',
                    });
                    setShowKendalaModal(true);
                  }}
                  className={styles.primaryBtn}
                >
                  <Plus size={16} />
                  <span>Tambah Kendala</span>
                </button>
              </div>

              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>No.</th>
                      <th>Nomor PO</th>
                      <th>Kondisi</th>
                      <th>Mitra</th>
                      <th>Commerce</th>
                      <th>Permasalahan</th>
                      <th>Tgl Update</th>
                      <th>Lampiran</th>
                      <th>Potensi</th>
                      <th>Progres</th>
                      <th>Keputusan</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {kendalaList.length === 0 ? (
                      <tr>
                        <td colSpan={12} style={{ padding: '32px', color: '#64748b' }}>
                          Belum ada laporan kendala sales.
                        </td>
                      </tr>
                    ) : (
                      kendalaList
                        .filter((item) => filterCommerce === 'ALL' || item.kategoriCommerce === filterCommerce)
                        .map((item, idx) => (
                          <tr key={item.id}>
                            <td>{idx + 1}</td>
                            <td style={{ fontWeight: 600 }}>{item.nomorPO || '-'}</td>
                            <td className={styles.textLeft}>
                              <div style={{ fontWeight: 600 }}>{item.judulKondisi}</div>
                              <div style={{ fontSize: '11.5px', color: '#64748b' }}>{item.deskripsiKondisi}</div>
                            </td>
                            <td className={styles.textLeft}>{item.mitra?.namaMitra || '-'}</td>
                            <td>{item.kategoriCommerce.replace('_', ' ')}</td>
                            <td className={styles.textLeft}>{item.permasalahan}</td>
                            <td>{formatTanggal(item.createdAt)}</td>
                            <td>
                              <span className={styles.statusPillBlue}>{item.lampiranCount || 1} File</span>
                            </td>
                            <td>{item.potensi}</td>
                            <td>{item.progresPersen}%</td>
                            <td>{renderStatusPill(item.keputusan)}</td>
                            <td>{renderStatusPill(item.status)}</td>
                          </tr>
                        ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </main>

      {/* =====================================================================
          FLOATING MENU KANAN BAWAH: FITUR SALES (5) SESUAI FIGMA
         ===================================================================== */}
      <div className={styles.floatingMenuWrapper}>
        {menuOpen && (
          <div className={styles.floatingDropdown}>
            {FEATURE_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setActiveFeature(item.key);
                  setShowPraPoForm(false);
                  setSearch('');
                  setFilterCommerce('ALL');
                  setMenuOpen(false);
                }}
                className={`${styles.floatingItem} ${
                  activeFeature === item.key ? styles.floatingItemActive : ''
                }`}
              >
                <span>{item.label}</span>
                {activeFeature === item.key && <CheckCircle2 size={15} />}
              </button>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className={styles.floatingFab}
        >
          <Layers size={18} />
          <span>Fitur Sales (5)</span>
          {menuOpen ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
        </button>
      </div>

      {/* MODAL KONFIRMASI LANJUT KE STEP 2 PENAWARAN */}
      {showConfirmStep2 && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard} style={{ maxWidth: '440px', textAlign: 'center' }}>
            <h3 className={styles.modalTitle} style={{ marginBottom: '10px' }}>
              Lanjutkan ke Tahap Penawaran?
            </h3>
            <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '22px' }}>
              Data Info Peluang akan diteruskan ke formulir kalkulasi kebutuhan TAD, Barang, serta pajak PPN/PPh 23.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setShowConfirmStep2(false)}
                className={styles.cancelBtn}
              >
                Periksa Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirmStep2(false);
                  setPraPoStep(2);
                }}
                className={styles.primaryBtn}
              >
                Ya, Lanjut Penawaran
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH/EDIT MITRA */}
      {showMitraModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {editingMitraId ? 'Edit Data Mitra' : 'Tambah Data Mitra'}
              </h3>
              <button type="button" onClick={() => setShowMitraModal(false)} className={styles.closeBtn}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveMitra}>
              <div className={styles.formGrid}>
                <div className={styles.formFull}>
                  <label className={styles.formLabel}>Nama Mitra *</label>
                  <input
                    type="text"
                    required
                    value={mitraForm.namaMitra}
                    onChange={(e) => setMitraForm({ ...mitraForm, namaMitra: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>Tipe Mitra</label>
                  <select
                    value={mitraForm.tipeMitra}
                    onChange={(e) => setMitraForm({ ...mitraForm, tipeMitra: e.target.value })}
                    className={styles.formSelect}
                  >
                    <option value="CALON_MITRA">Calon Mitra</option>
                    <option value="MITRA">Mitra</option>
                  </select>
                </div>
                <div>
                  <label className={styles.formLabel}>Status</label>
                  <select
                    value={mitraForm.statusMitra}
                    onChange={(e) => setMitraForm({ ...mitraForm, statusMitra: e.target.value })}
                    className={styles.formSelect}
                  >
                    <option value="AKTIF">Aktif</option>
                    <option value="PROSPEK">Prospek</option>
                    <option value="TIDAK_AKTIF">Tidak Aktif</option>
                  </select>
                </div>
                <div>
                  <label className={styles.formLabel}>Kota *</label>
                  <input
                    type="text"
                    required
                    value={mitraForm.kota}
                    onChange={(e) => setMitraForm({ ...mitraForm, kota: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>Industri *</label>
                  <input
                    type="text"
                    required
                    value={mitraForm.industri}
                    onChange={(e) => setMitraForm({ ...mitraForm, industri: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
              </div>
              <div className={styles.modalFooter}>
                <button type="button" onClick={() => setShowMitraModal(false)} className={styles.cancelBtn}>
                  Batal
                </button>
                <button type="submit" className={styles.primaryBtn}>
                  Simpan Mitra
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH/EDIT KOMPETITOR */}
      {showKompetitorModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {editingKompetitorId ? 'Edit Data Kompetitor' : 'Tambah Data Kompetitor'}
              </h3>
              <button
                type="button"
                onClick={() => setShowKompetitorModal(false)}
                className={styles.closeBtn}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveKompetitor}>
              <div className={styles.formGrid}>
                <div>
                  <label className={styles.formLabel}>Nama Perusahaan *</label>
                  <input
                    type="text"
                    required
                    value={kompetitorForm.namaMitra}
                    onChange={(e) => setKompetitorForm({ ...kompetitorForm, namaMitra: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>Brand *</label>
                  <input
                    type="text"
                    required
                    value={kompetitorForm.brand}
                    onChange={(e) => setKompetitorForm({ ...kompetitorForm, brand: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>Kota</label>
                  <input
                    type="text"
                    value={kompetitorForm.kota}
                    onChange={(e) => setKompetitorForm({ ...kompetitorForm, kota: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>Layanan</label>
                  <input
                    type="text"
                    value={kompetitorForm.layanan}
                    onChange={(e) => setKompetitorForm({ ...kompetitorForm, layanan: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
                <div className={styles.formFull}>
                  <label className={styles.formLabel}>Website</label>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={kompetitorForm.website}
                    onChange={(e) => setKompetitorForm({ ...kompetitorForm, website: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
              </div>
              <div className={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setShowKompetitorModal(false)}
                  className={styles.cancelBtn}
                >
                  Batal
                </button>
                <button type="submit" className={styles.primaryBtn}>
                  Simpan Kompetitor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TAMBAH/EDIT SALES KENDALA */}
      {showKendalaModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>Tambah Laporan Sales Kendala</h3>
              <button type="button" onClick={() => setShowKendalaModal(false)} className={styles.closeBtn}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSaveKendala}>
              <div className={styles.formGrid}>
                <div>
                  <label className={styles.formLabel}>Nomor PO</label>
                  <input
                    type="text"
                    value={kendalaForm.nomorPO}
                    onChange={(e) => setKendalaForm({ ...kendalaForm, nomorPO: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>Mitra</label>
                  <select
                    value={kendalaForm.mitraId}
                    onChange={(e) => setKendalaForm({ ...kendalaForm, mitraId: e.target.value })}
                    className={styles.formSelect}
                  >
                    <option value="">-- Pilih Mitra --</option>
                    {mitraList.map((m) => (
                      <option key={m.id} value={m.id}>{m.namaMitra}</option>
                    ))}
                  </select>
                </div>
                <div className={styles.formFull}>
                  <label className={styles.formLabel}>Judul Kondisi *</label>
                  <input
                    type="text"
                    required
                    value={kendalaForm.judulKondisi}
                    onChange={(e) => setKendalaForm({ ...kendalaForm, judulKondisi: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
                <div className={styles.formFull}>
                  <label className={styles.formLabel}>Permasalahan *</label>
                  <input
                    type="text"
                    required
                    value={kendalaForm.permasalahan}
                    onChange={(e) => setKendalaForm({ ...kendalaForm, permasalahan: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
                <div>
                  <label className={styles.formLabel}>Keputusan</label>
                  <select
                    value={kendalaForm.keputusan}
                    onChange={(e) => setKendalaForm({ ...kendalaForm, keputusan: e.target.value })}
                    className={styles.formSelect}
                  >
                    <option value="BELUM_ADA_SOLUSI">Belum Ada Solusi</option>
                    <option value="SUDAH_ADA_SOLUSI">Sudah Ada Solusi</option>
                  </select>
                </div>
                <div>
                  <label className={styles.formLabel}>Commerce</label>
                  <select
                    value={kendalaForm.kategoriCommerce}
                    onChange={(e) => setKendalaForm({ ...kendalaForm, kategoriCommerce: e.target.value })}
                    className={styles.formSelect}
                  >
                    <option value="COMMERCE_1">Commerce I</option>
                    <option value="COMMERCE_2">Commerce II</option>
                    <option value="COMMERCE_3">Commerce III</option>
                  </select>
                </div>
              </div>
              <div className={styles.modalFooter}>
                <button type="button" onClick={() => setShowKendalaModal(false)} className={styles.cancelBtn}>
                  Batal
                </button>
                <button type="submit" className={styles.primaryBtn}>
                  Simpan Kendala
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommerceSales;