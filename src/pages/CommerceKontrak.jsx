// ============================================================================
// FILE: src/pages/CommerceKontrak.jsx
// DESKRIPSI: Komponen halaman Kontrak Kerja (PO) pada Modul Commerce.
//            Dilengkapi default dropdown "-- Pilih --" dan auto-reset form
//            saat pilihan Tarik Data Sales dikembalikan ke default.
// ============================================================================

'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './CommerceKontrak.module.css';
import {
  Bell,
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Sparkles,
  FileCheck2,
  Users,
  Coins,
  Clock,
  TrendingUp,
  AlertCircle,
} from 'lucide-react';

// --- [HELPER 1: FORMAT_TANGGAL] ---
// Kegunaan: Mengubah format ISO Date menjadi format tanggal Indonesia (contoh: 02 Des 2026)
const formatTanggal = (iso) => {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

// --- [HELPER 2: TO_DATE_INPUT] ---
// Kegunaan: Mengubah ISO Date menjadi format YYYY-MM-DD untuk input type="date"
const toDateInput = (iso) => {
  if (!iso) return new Date().toISOString().split('T')[0];
  return new Date(iso).toISOString().split('T')[0];
};

// --- [HELPER 3: FORMAT_RUPIAH] ---
// Kegunaan: Memformat angka nominal ke dalam mata uang Rupiah (Rp)
const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(angka || 0);

// --- [HELPER 4: CEK_SEGERA_BERAKHIR] ---
// Kegunaan: Mengecek apakah tanggal selesai kontrak berada dalam rentang 60 hari ke depan
const isSegeraBerakhir = (tglSelesai) => {
  if (!tglSelesai) return false;
  const sekarang = new Date();
  const selesai = new Date(tglSelesai);
  const selisihHari = (selesai - sekarang) / (1000 * 60 * 60 * 24);
  return selisihHari >= 0 && selisihHari <= 60;
};

const labelKategori = {
  COMMERCE_1: 'Commerce I (Banking & Finance)',
  COMMERCE_2: 'Commerce II (Telco & IT)',
  COMMERCE_3: 'Commerce III (Mining, Oil & Gas)',
};

// --- [STATE AWAL FORM KONTRAK (SEMUA DROPDOWN DEFAULT KOSONG / "-- Pilih --")] ---
const INITIAL_FORM = {
  salesPipelineId: '',
  nomorPO: '',
  namaPO: '',
  jenisKontrak: '',
  kategoriCommerce: '',
  mitraId: '',
  tglMulai: toDateInput(),
  tglSelesai: toDateInput(),
  jumlahTAD: 0,
  nilaiProyek: '',
  biayaCOGS: '',
};

const CommerceKontrak = () => {
  const router = useRouter();

  // --- [STATE DATA UTAMA] ---
  const [daftarKontrak, setDaftarKontrak] = useState([]);
  const [salesSiapKontrak, setSalesSiapKontrak] = useState([]);
  const [daftarMitra, setDaftarMitra] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // --- [STATE FILTER & PENCARIAN] ---
  const [search, setSearch] = useState('');
  const [filterKategori, setFilterKategori] = useState('ALL');

  // --- [STATE MODAL & FORM] ---
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM);

  // --- [FUNGSI 1: LOAD_ALL_DATA] ---
  // Kegunaan: Mengambil daftar Kontrak Kerja, data Sales (DATA_PO), dan Mitra aktif dari backend API
  // Dipanggil saat: Halaman pertama kali dibuka dan setelah simpan/ubah/hapus data
  const loadAllData = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/commerce/kontrak-kerja');
      const json = await res.json();

      if (json.success) {
        setDaftarKontrak(json.data || []);
        setSalesSiapKontrak(json.salesSiapKontrak || []);
        setDaftarMitra(json.daftarMitra || []);
      } else {
        alert(`Gagal memuat data kontrak: ${json.message}`);
      }
    } catch (err) {
      console.error('Gagal memuat data kontrak kerja:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // --- [FUNGSI 2: HANDLE_TARIK_DATA_SALES] ---
  // Kegunaan: Mengisi form kontrak otomatis (Auto-Fill) saat user memilih peluang dari modul Sales,
  //            dan mereset kembali kolom-kolom tersebut ke kosong jika dikembalikan ke "-- Pilih --".
  // Dipanggil saat: User mengubah pilihan pada dropdown "Tarik Data Otomatis dari Modul Sales"
  const handleTarikDataSales = (e) => {
    const selectedId = e.target.value;

    // Jika user mengembalikan dropdown ke "-- Pilih --", bersihkan semua field hasil auto-fill
    if (!selectedId) {
      setFormData((prev) => ({
        ...prev,
        salesPipelineId: '',
        namaPO: '',
        mitraId: '',
        kategoriCommerce: '',
        nilaiProyek: '',
      }));
      return;
    }

    // Jika user memilih salah satu data Sales, isi field secara otomatis
    const salesTerpilih = salesSiapKontrak.find(
      (s) => s.id === parseInt(selectedId, 10)
    );

    if (salesTerpilih) {
      setFormData((prev) => ({
        ...prev,
        salesPipelineId: salesTerpilih.id.toString(),
        namaPO: salesTerpilih.judulPeluang || '',
        kategoriCommerce: salesTerpilih.kategoriCommerce || '',
        nilaiProyek: salesTerpilih.estimasiNilai || '',
        mitraId: salesTerpilih.mitraId ? salesTerpilih.mitraId.toString() : '',
      }));
    }
  };

  // --- [FUNGSI 3: OPEN_ADD_MODAL] ---
  // Kegunaan: Membuka modal form dalam keadaan bersih dengan semua dropdown default "-- Pilih --"
  const openAddModal = () => {
    setEditingId(null);
    setFormData({
      ...INITIAL_FORM,
      tglMulai: toDateInput(),
      tglSelesai: toDateInput(),
    });
    setShowModal(true);
  };

  // --- [FUNGSI 4: OPEN_EDIT_MODAL] ---
  // Kegunaan: Membuka modal form dengan data kontrak yang sudah terisi untuk diedit
  const openEditModal = (k) => {
    setEditingId(k.id);
    setFormData({
      salesPipelineId: k.salesPipelineId ? k.salesPipelineId.toString() : '',
      nomorPO: k.nomorPO,
      namaPO: k.namaPO,
      jenisKontrak: k.jenisKontrak,
      kategoriCommerce: k.kategoriCommerce,
      mitraId: k.mitraId.toString(),
      tglMulai: toDateInput(k.tglMulai),
      tglSelesai: toDateInput(k.tglSelesai),
      jumlahTAD: k.jumlahTAD,
      nilaiProyek: k.nilaiProyek,
      biayaCOGS: k.biayaCOGS,
    });
    setShowModal(true);
  };

  // --- [FUNGSI 5: HANDLE_SAVE_KONTRAK] ---
  // Kegunaan: Mengirim data kontrak baru (POST) atau perubahan kontrak (PUT) ke API
  const handleSaveKontrak = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const url = editingId
        ? `/api/commerce/kontrak-kerja/${editingId}`
        : '/api/commerce/kontrak-kerja';
      const method = editingId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const json = await res.json();

      if (res.ok && json.success) {
        setShowModal(false);
        loadAllData();
      } else {
        alert(`Gagal menyimpan kontrak: ${json.message || res.statusText}`);
      }
    } catch (err) {
      console.error('Error simpan kontrak:', err);
      alert('Terjadi kesalahan koneksi saat menyimpan data.');
    } finally {
      setSubmitting(false);
    }
  };

  // --- [FUNGSI 6: HANDLE_DELETE_KONTRAK] ---
  // Kegunaan: Menghapus kontrak kerja setelah konfirmasi user
  const handleDeleteKontrak = async (id, nomorPO) => {
    if (!confirm(`Yakin ingin menghapus Kontrak PO "${nomorPO}"?`)) return;

    try {
      const res = await fetch(`/api/commerce/kontrak-kerja/${id}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        loadAllData();
      } else {
        alert('Gagal menghapus data kontrak.');
      }
    } catch (err) {
      console.error('Error hapus kontrak:', err);
    }
  };

  // --- [FILTER DATA & KALKULASI KPI] ---
  const filteredKontrak = daftarKontrak.filter((k) => {
    const cocokKategori =
      filterKategori === 'ALL' || k.kategoriCommerce === filterKategori;
    const cocokCari =
      k.nomorPO.toLowerCase().includes(search.toLowerCase()) ||
      k.namaPO.toLowerCase().includes(search.toLowerCase()) ||
      (k.mitra?.namaMitra || '').toLowerCase().includes(search.toLowerCase());
    return cocokKategori && cocokCari;
  });

  const totalTAD = filteredKontrak.reduce((acc, item) => acc + (item.jumlahTAD || 0), 0);
  const totalNilaiProyek = filteredKontrak.reduce(
    (acc, item) => acc + (item.nilaiProyek || 0),
    0
  );
  const totalMargin = filteredKontrak.reduce((acc, item) => acc + (item.margin || 0), 0);
  const jumlahSegeraBerakhir = filteredKontrak.filter((item) =>
    isSegeraBerakhir(item.tglSelesai)
  ).length;

  const estimasiMarginForm =
    (parseFloat(formData.nilaiProyek) || 0) - (parseFloat(formData.biayaCOGS) || 0);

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
              Pengelolaan Kontrak Kerja (PO), Alokasi TAD, dan Konversi Data Sales.
            </div>
          </div>
        </div>

        {/* Sub-Menu Pill Navigation */}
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
            onClick={() => router.push('/commerce/sales')}
            className={styles.subNavBtn}
          >
            Sales
          </button>
          <button
            type="button"
            onClick={() => router.push('/commerce/kontrak')}
            className={`${styles.subNavBtn} ${styles.subNavBtnActive}`}
          >
            Kontrak Kerja
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <main className={styles.container}>
        <div className={styles.pageTopRow}>
          <div>
            <h1 className={styles.pageTitle}>Manajemen Kontrak Kerja (PO)</h1>
            <p className={styles.pageDesc}>
              Kelola kontrak kerja resmi dengan Mitra dan konversi otomatis dari tahapan Data PO pada modul Sales.
            </p>
          </div>

          {salesSiapKontrak.length > 0 && (
            <div className={styles.salesAlertBadge}>
              <Sparkles size={15} />
              <span>{salesSiapKontrak.length} Data Sales (DATA PO) siap dikonversi menjadi Kontrak</span>
            </div>
          )}
        </div>

        {/* KPI Summary Cards */}
        <div className={styles.kpiGrid}>
          <div className={styles.kpiCard}>
            <div>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>TOTAL KONTRAK AKTIF</span>
                <div className={styles.kpiIconBox}>
                  <FileCheck2 size={18} />
                </div>
              </div>
              <div className={styles.kpiValue}>{filteredKontrak.length}</div>
              <div className={styles.kpiSub}>
                Dokumen PO aktif yang tercatat pada kategori terpilih
              </div>
            </div>
            <div className={styles.kpiFootPositive}>
              <TrendingUp size={14} />
              <span>Terhubung ke Dashboard</span>
            </div>
          </div>

          <div className={styles.kpiCard}>
            <div>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>TOTAL TENAGA ALIH DAYA</span>
                <div className={styles.kpiIconBox}>
                  <Users size={18} />
                </div>
              </div>
              <div className={styles.kpiValue}>{totalTAD}</div>
              <div className={styles.kpiSub}>
                Personil TAD yang ditempatkan di seluruh mitra aktif
              </div>
            </div>
            <div className={styles.kpiFootPositive}>
              <TrendingUp size={14} />
              <span>Alokasi Resource PO</span>
            </div>
          </div>

          <div className={styles.kpiCard}>
            <div>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>TOTAL NILAI PROYEK</span>
                <div className={styles.kpiIconBox}>
                  <Coins size={18} />
                </div>
              </div>
              <div className={styles.kpiValue}>{formatRupiah(totalNilaiProyek)}</div>
              <div className={styles.kpiSub}>
                Akumulasi pendapatan kotor dari seluruh kontrak kerja
              </div>
            </div>
            <div className={styles.kpiFootPositive}>
              <TrendingUp size={14} />
              <span>Margin: {formatRupiah(totalMargin)}</span>
            </div>
          </div>

          <div className={styles.kpiCard}>
            <div>
              <div className={styles.kpiTop}>
                <span className={styles.kpiLabel}>SEGERA BERAKHIR</span>
                <div className={styles.kpiIconBox}>
                  <Clock size={18} />
                </div>
              </div>
              <div className={styles.kpiValue}>{jumlahSegeraBerakhir}</div>
              <div className={styles.kpiSub}>
                Kontrak yang masa berlakunya habis dalam 60 hari ke depan
              </div>
            </div>
            <div className={styles.kpiFootWarning}>
              <AlertCircle size={14} />
              <span>{jumlahSegeraBerakhir > 0 ? 'Perlu Tinjauan Perpanjangan' : 'Semua Kontrak Aman'}</span>
            </div>
          </div>
        </div>

        {/* Content Card */}
        <section className={styles.cardSection}>
          <div className={styles.toolbar}>
            <div className={styles.toolbarLeft}>
              <div className={styles.searchBox}>
                <Search size={16} color="#64748b" />
                <input
                  type="text"
                  placeholder="Cari nomor PO, nama pekerjaan, atau mitra..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className={styles.searchInput}
                />
              </div>

              <select
                value={filterKategori}
                onChange={(e) => setFilterKategori(e.target.value)}
                className={styles.filterSelect}
              >
                <option value="ALL">Semua Commerce (I, II, III)</option>
                <option value="COMMERCE_1">Commerce I (Banking & Finance)</option>
                <option value="COMMERCE_2">Commerce II (Telco & IT)</option>
                <option value="COMMERCE_3">Commerce III (Mining, Oil & Gas)</option>
              </select>
            </div>

            <button type="button" onClick={openAddModal} className={styles.primaryBtn}>
              <Plus size={16} />
              <span>Tambah Kontrak Kerja</span>
            </button>
          </div>

          {loading ? (
            <div className={styles.emptyState}>Memuat data kontrak kerja dari database...</div>
          ) : filteredKontrak.length === 0 ? (
            <div className={styles.emptyState}>
              Belum ada data Kontrak Kerja. Klik tombol <strong>+ Tambah Kontrak Kerja</strong> di kanan atas untuk membuat kontrak baru atau menarik data dari Sales.
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>NO.</th>
                    <th>Nomor PO</th>
                    <th>Nama PO / Pekerjaan</th>
                    <th>Mitra & Sumber Data</th>
                    <th>Kategori & Jenis</th>
                    <th>Periode Kontrak</th>
                    <th>Jml TAD</th>
                    <th>Nilai Proyek</th>
                    <th>Biaya COGS</th>
                    <th>Margin</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredKontrak.map((k, idx) => (
                    <tr key={k.id}>
                      <td>{idx + 1}</td>
                      <td style={{ fontWeight: 700, color: '#0284c7' }}>{k.nomorPO}</td>
                      <td className={styles.textLeft} style={{ fontWeight: 600 }}>
                        {k.namaPO}
                      </td>
                      <td className={styles.textLeft}>
                        <div style={{ fontWeight: 600 }}>{k.mitra?.namaMitra || '-'}</div>
                        {k.salesPipeline ? (
                          <span className={styles.badgeSales}>
                            Sales: {k.salesPipeline.judulPeluang}
                          </span>
                        ) : (
                          <span className={styles.badgeManual}>Input Manual</span>
                        )}
                      </td>
                      <td>
                        <span className={styles.badge}>
                          {k.kategoriCommerce.replace('_', ' ')}
                        </span>
                        <div style={{ fontSize: '11.5px', color: '#64748b', marginTop: '4px' }}>
                          {k.jenisKontrak}
                        </div>
                      </td>
                      <td>
                        <div>{formatTanggal(k.tglMulai)}</div>
                        <div style={{ fontSize: '11.5px', color: '#64748b' }}>
                          s/d {formatTanggal(k.tglSelesai)}
                        </div>
                        {isSegeraBerakhir(k.tglSelesai) && (
                          <span className={styles.badgeWarning}>Segera Berakhir</span>
                        )}
                      </td>
                      <td style={{ fontWeight: 600 }}>{k.jumlahTAD} org</td>
                      <td className={styles.textRight} style={{ fontWeight: 600 }}>
                        {formatRupiah(k.nilaiProyek)}
                      </td>
                      <td className={styles.textRight} style={{ color: '#64748b' }}>
                        {formatRupiah(k.biayaCOGS)}
                      </td>
                      <td
                        className={styles.textRight}
                        style={{ fontWeight: 700, color: '#059669' }}
                      >
                        {formatRupiah(k.margin)}
                      </td>
                      <td>
                        <div className={styles.actionGroup}>
                          <button
                            type="button"
                            onClick={() => openEditModal(k)}
                            className={styles.editBtn}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteKontrak(k.id, k.nomorPO)}
                            className={styles.deleteBtn}
                          >
                            <Trash2 size={13} /> Hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      {/* MODAL FORM TAMBAH / EDIT KONTRAK KERJA */}
      {showModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {editingId ? 'Edit Kontrak Kerja (PO)' : 'Tambah Kontrak Kerja Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className={styles.closeBtn}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveKontrak}>
              {!editingId && (
                <div className={styles.salesPullBox}>
                  <label className={styles.salesPullLabel}>
                    Tarik Data Otomatis dari Modul Sales (Tahap DATA PO)
                  </label>
                  <select
                    value={formData.salesPipelineId}
                    onChange={handleTarikDataSales}
                    className={styles.formSelect}
                  >
                    <option value="">-- Pilih --</option>
                    {salesSiapKontrak.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.judulPeluang} — {s.mitra?.namaMitra || 'Tanpa Mitra'} (
                        {formatRupiah(s.estimasiNilai)})
                      </option>
                    ))}
                  </select>
                  <div className={styles.salesPullHint}>
                    Memilih data di atas akan otomatis mengisi Nama PO, Mitra, Kategori, dan Nilai Proyek.
                  </div>
                </div>
              )}

              <div className={styles.formGrid}>
                <div>
                  <label className={styles.formLabel}>Nomor PO *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: PO/BPL/2026/001"
                    value={formData.nomorPO}
                    onChange={(e) => setFormData({ ...formData, nomorPO: e.target.value })}
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Nama PO / Pekerjaan *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Programmer, Tenaga Kerja Digital"
                    value={formData.namaPO}
                    onChange={(e) => setFormData({ ...formData, namaPO: e.target.value })}
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Mitra / Perusahaan Klien *</label>
                  <select
                    required
                    value={formData.mitraId}
                    onChange={(e) => setFormData({ ...formData, mitraId: e.target.value })}
                    className={styles.formSelect}
                  >
                    <option value="">-- Pilih --</option>
                    {daftarMitra.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.namaMitra}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={styles.formLabel}>Kategori Commerce *</label>
                  <select
                    required
                    value={formData.kategoriCommerce}
                    onChange={(e) =>
                      setFormData({ ...formData, kategoriCommerce: e.target.value })
                    }
                    className={styles.formSelect}
                  >
                    <option value="">-- Pilih --</option>
                    <option value="COMMERCE_1">{labelKategori.COMMERCE_1}</option>
                    <option value="COMMERCE_2">{labelKategori.COMMERCE_2}</option>
                    <option value="COMMERCE_3">{labelKategori.COMMERCE_3}</option>
                  </select>
                </div>

                <div>
                  <label className={styles.formLabel}>Jenis Kontrak *</label>
                  <select
                    required
                    value={formData.jenisKontrak}
                    onChange={(e) =>
                      setFormData({ ...formData, jenisKontrak: e.target.value })
                    }
                    className={styles.formSelect}
                  >
                    <option value="">-- Pilih --</option>
                    <option value="Proyek Baru">Proyek Baru</option>
                    <option value="Perpanjangan Kontrak">Perpanjangan Kontrak</option>
                    <option value="Pembaruan Sistem">Pembaruan Sistem</option>
                  </select>
                </div>

                <div>
                  <label className={styles.formLabel}>Jumlah TAD (Personil)</label>
                  <input
                    type="number"
                    min="0"
                    value={formData.jumlahTAD}
                    onChange={(e) => setFormData({ ...formData, jumlahTAD: e.target.value })}
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Tanggal Mulai Kontrak *</label>
                  <input
                    type="date"
                    required
                    value={formData.tglMulai}
                    onChange={(e) => setFormData({ ...formData, tglMulai: e.target.value })}
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Tanggal Selesai Kontrak *</label>
                  <input
                    type="date"
                    required
                    value={formData.tglSelesai}
                    onChange={(e) => setFormData({ ...formData, tglSelesai: e.target.value })}
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Nilai Proyek / Revenue (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Contoh: 500000000"
                    value={formData.nilaiProyek}
                    onChange={(e) =>
                      setFormData({ ...formData, nilaiProyek: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Biaya COGS (Rp)</label>
                  <input
                    type="number"
                    min="0"
                    placeholder="Contoh: 350000000"
                    value={formData.biayaCOGS}
                    onChange={(e) => setFormData({ ...formData, biayaCOGS: e.target.value })}
                    className={styles.formInput}
                  />
                </div>
              </div>

              <div className={styles.marginPreviewBox}>
                <span className={styles.marginPreviewLabel}>
                  Estimasi Margin Bersih (Nilai Proyek - COGS):
                </span>
                <span className={styles.marginPreviewValue}>
                  {formatRupiah(estimasiMarginForm)}
                </span>
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className={styles.cancelBtn}
                >
                  Batal
                </button>
                <button type="submit" disabled={submitting} className={styles.primaryBtn}>
                  {submitting
                    ? 'Menyimpan...'
                    : editingId
                    ? 'Simpan Perubahan'
                    : 'Simpan Kontrak Kerja'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommerceKontrak;