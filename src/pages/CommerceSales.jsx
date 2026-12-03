// ============================================================================
// FILE: src/pages/CommerceSales.jsx
// DESKRIPSI: Komponen halaman Sales & Data Mitra pada Modul Commerce.
//            Seluruh dropdown pada modal Mitra & Sales Pipeline menggunakan
//            default "-- Pilih --" dan input teks menggunakan placeholder bersih.
// ============================================================================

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
} from 'lucide-react';

// --- [HELPER 1: FORMAT_TANGGAL] ---
// Kegunaan: Mengubah format ISO Date database menjadi format tanggal Indonesia (contoh: 03 Des 2026)
const formatTanggal = (iso) => {
  if (!iso) return '-';
  return new Date(iso).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

// --- [HELPER 2: TO_DATE_INPUT] ---
// Kegunaan: Mengubah format ISO Date menjadi YYYY-MM-DD agar terbaca input type="date"
const toDateInput = (iso) => {
  if (!iso) return new Date().toISOString().split('T')[0];
  return new Date(iso).toISOString().split('T')[0];
};

// --- [HELPER 3: FORMAT_RUPIAH] ---
// Kegunaan: Mengubah angka nominal ke dalam format mata uang Rupiah (Rp)
const formatRupiah = (angka) =>
  new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(angka || 0);

// --- [KONSTANTA LABEL TAHAPAN & KATEGORI] ---
const labelTahapan = {
  INFO_PELUANG: 'Info Peluang',
  PENAWARAN: 'Penawaran',
  NEGOSIASI: 'Negosiasi',
  MENUNGGU_PERSETUJUAN: 'Menunggu Persetujuan',
  DATA_PO: 'Data PO',
};

const labelKategori = {
  COMMERCE_1: 'Commerce I (Banking & Finance)',
  COMMERCE_2: 'Commerce II (Telco & IT)',
  COMMERCE_3: 'Commerce III (Mining, Oil & Gas)',
};

const CommerceSales = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('mitra'); // 'mitra' | 'pipeline'
  const [search, setSearch] = useState('');

  // --- [STATE DATA UTAMA] ---
  const [mitraList, setMitraList] = useState([]);
  const [pipelineList, setPipelineList] = useState([]);
  const [loading, setLoading] = useState(true);

  // --- [STATE MODAL MITRA] ---
  const [showMitraModal, setShowMitraModal] = useState(false);
  const [editingMitraId, setEditingMitraId] = useState(null);
  const [mitraForm, setMitraForm] = useState({
    namaMitra: '',
    tanggalJoin: toDateInput(),
    divisi: '',
    kota: '',
    industri: '',
    kategoriCommerce: '',
    tglMulaiKontrak: toDateInput(),
    tglSelesaiKontrak: toDateInput(),
  });

  // --- [STATE MODAL SALES PIPELINE] ---
  const [showPipelineModal, setShowPipelineModal] = useState(false);
  const [editingPipelineId, setEditingPipelineId] = useState(null);
  const [pipelineForm, setPipelineForm] = useState({
    judulPeluang: '',
    tahapan: '',
    kategoriCommerce: '',
    estimasiNilai: '',
    mitraId: '',
  });

  // --- [FUNGSI 1: LOAD_ALL_DATA] ---
  // Kegunaan: Memuat daftar Mitra dan daftar Sales Pipeline dari backend API secara paralel
  // Dipanggil saat: Halaman pertama kali dibuka dan setelah proses tambah/edit/hapus data
  const loadAllData = async () => {
    setLoading(true);
    try {
      const [resMitra, resPipe] = await Promise.all([
        fetch('/api/commerce/mitra'),
        fetch('/api/commerce/pipeline'),
      ]);
      const dataMitra = await resMitra.json();
      const dataPipe = await resPipe.json();
      setMitraList(Array.isArray(dataMitra) ? dataMitra : []);
      setPipelineList(Array.isArray(dataPipe) ? dataPipe : []);
    } catch (err) {
      console.error('Gagal memuat data sales:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // --- [FUNGSI 2: HANDLER MITRA (OPEN ADD, OPEN EDIT, SAVE, DELETE)] ---
  // Kegunaan: Membuka modal tambah Mitra dalam keadaan kosong (dropdown default "-- Pilih --")
  const openAddMitra = () => {
    setEditingMitraId(null);
    setMitraForm({
      namaMitra: '',
      tanggalJoin: toDateInput(),
      divisi: '',
      kota: '',
      industri: '',
      kategoriCommerce: '',
      tglMulaiKontrak: toDateInput(),
      tglSelesaiKontrak: toDateInput(),
    });
    setShowMitraModal(true);
  };

  // Kegunaan: Membuka modal edit Mitra yang sudah terisi data mitra terpilih
  const openEditMitra = (m) => {
    setEditingMitraId(m.id);
    setMitraForm({
      namaMitra: m.namaMitra,
      tanggalJoin: toDateInput(m.tanggalJoin),
      divisi: m.divisi,
      kota: m.kota,
      industri: m.industri,
      kategoriCommerce: m.kategoriCommerce,
      tglMulaiKontrak: toDateInput(m.tglMulaiKontrak),
      tglSelesaiKontrak: toDateInput(m.tglSelesaiKontrak),
    });
    setShowMitraModal(true);
  };

  // Kegunaan: Menyimpan data Mitra baru (POST) atau perubahan Mitra (PUT) ke API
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
    } else {
      const errData = await res.json().catch(() => ({}));
      alert(`Gagal menyimpan data mitra: ${errData.error || res.statusText}`);
    }
  };

  // Kegunaan: Menghapus data Mitra setelah konfirmasi pengguna
  const handleDeleteMitra = async (id, nama) => {
    if (!confirm(`Yakin ingin menghapus mitra "${nama}"?`)) return;
    const res = await fetch(`/api/commerce/mitra?id=${id}`, { method: 'DELETE' });
    if (res.ok) loadAllData();
  };

  // --- [FUNGSI 3: HANDLER SALES PIPELINE (OPEN ADD, OPEN EDIT, SAVE, DELETE)] ---
  // Kegunaan: Membuka modal tambah Peluang Sales kosong (semua dropdown default "-- Pilih --")
  const openAddPipeline = () => {
    setEditingPipelineId(null);
    setPipelineForm({
      judulPeluang: '',
      tahapan: '',
      kategoriCommerce: '',
      estimasiNilai: '',
      mitraId: '',
    });
    setShowPipelineModal(true);
  };

  // Kegunaan: Membuka modal edit Peluang Sales yang sudah terisi data peluang terpilih
  const openEditPipeline = (p) => {
    setEditingPipelineId(p.id);
    setPipelineForm({
      judulPeluang: p.judulPeluang,
      tahapan: p.tahapan,
      kategoriCommerce: p.kategoriCommerce,
      estimasiNilai: p.estimasiNilai,
      mitraId: p.mitraId ? p.mitraId.toString() : '',
    });
    setShowPipelineModal(true);
  };

  // Kegunaan: Menyimpan data Peluang Sales baru (POST) atau perubahan (PUT) ke API
  const handleSavePipeline = async (e) => {
    e.preventDefault();
    const method = editingPipelineId ? 'PUT' : 'POST';
    const payload = editingPipelineId
      ? { ...pipelineForm, id: editingPipelineId }
      : pipelineForm;

    const res = await fetch('/api/commerce/pipeline', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setShowPipelineModal(false);
      loadAllData();
    } else {
      alert('Gagal menyimpan data sales pipeline.');
    }
  };

  // Kegunaan: Menghapus data Peluang Sales setelah konfirmasi pengguna
  const handleDeletePipeline = async (id, judul) => {
    if (!confirm(`Yakin ingin menghapus peluang "${judul}"?`)) return;
    const res = await fetch(`/api/commerce/pipeline?id=${id}`, { method: 'DELETE' });
    if (res.ok) loadAllData();
  };

  // --- [FILTER PENCARIAN TABEL] ---
  const filteredMitra = mitraList.filter(
    (m) =>
      m.namaMitra.toLowerCase().includes(search.toLowerCase()) ||
      m.divisi.toLowerCase().includes(search.toLowerCase()) ||
      m.kota.toLowerCase().includes(search.toLowerCase())
  );

  const filteredPipeline = pipelineList.filter((p) =>
    p.judulPeluang.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className={styles.pageWrapper}>
      {/* Top Corporate Blue Navbar (Seragam dengan Dashboard & Kontrak Kerja) */}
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
              Pengelolaan Data Mitra, Onboarding Client, dan Tahapan Sales Funnel.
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
        <div className={styles.pageTopRow}>
          <div>
            <h1 className={styles.pageTitle}>Sales & Data Mitra</h1>
            <p className={styles.pageDesc}>
              Tambah, ubah, atau hapus data Mitra serta kelola tahapan peluang penjualan (Sales Funnel).
            </p>
          </div>
        </div>

        {/* Sub-Tab Switch */}
        <div className={styles.tabSwitch}>
          <button
            type="button"
            onClick={() => {
              setActiveTab('mitra');
              setSearch('');
            }}
            className={`${styles.switchBtn} ${
              activeTab === 'mitra' ? styles.switchBtnActive : ''
            }`}
          >
            Daftar Mitra ({mitraList.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('pipeline');
              setSearch('');
            }}
            className={`${styles.switchBtn} ${
              activeTab === 'pipeline' ? styles.switchBtnActive : ''
            }`}
          >
            Tahapan Funnel / Pra-PO ({pipelineList.length})
          </button>
        </div>

        {/* Content Card */}
        <section className={styles.cardSection}>
          <div className={styles.toolbar}>
            <div className={styles.searchBox}>
              <Search size={16} color="#64748b" />
              <input
                type="text"
                placeholder={
                  activeTab === 'mitra'
                    ? 'Cari nama mitra, kota, atau divisi...'
                    : 'Cari judul peluang...'
                }
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={styles.searchInput}
              />
            </div>

            {activeTab === 'mitra' ? (
              <button type="button" onClick={openAddMitra} className={styles.primaryBtn}>
                <Plus size={16} />
                <span>Tambah Mitra Baru</span>
              </button>
            ) : (
              <button type="button" onClick={openAddPipeline} className={styles.primaryBtn}>
                <Plus size={16} />
                <span>Tambah Peluang Sales</span>
              </button>
            )}
          </div>

          {loading ? (
            <div className={styles.emptyState}>Memuat data dari database...</div>
          ) : activeTab === 'mitra' ? (
            /* TABEL DATA MITRA */
            filteredMitra.length === 0 ? (
              <div className={styles.emptyState}>
                Belum ada data Mitra. Klik tombol <strong>+ Tambah Mitra Baru</strong> di kanan atas untuk mulai menginput data.
              </div>
            ) : (
              <div className={styles.tableWrapper}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>NO.</th>
                      <th>Tanggal Join</th>
                      <th>Nama Mitra</th>
                      <th>Kategori</th>
                      <th>Divisi</th>
                      <th>Kota / Sektor</th>
                      <th>Industri</th>
                      <th>Mulai Kontrak</th>
                      <th>Selesai Kontrak</th>
                      <th>Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMitra.map((m, idx) => (
                      <tr key={m.id}>
                        <td>{idx + 1}</td>
                        <td>{formatTanggal(m.tanggalJoin)}</td>
                        <td className={styles.textLeft} style={{ fontWeight: 600 }}>
                          {m.namaMitra}
                        </td>
                        <td>
                          <span className={styles.badge}>
                            {m.kategoriCommerce.replace('_', ' ')}
                          </span>
                        </td>
                        <td>{m.divisi}</td>
                        <td>{m.kota}</td>
                        <td>{m.industri}</td>
                        <td>{formatTanggal(m.tglMulaiKontrak)}</td>
                        <td>{formatTanggal(m.tglSelesaiKontrak)}</td>
                        <td>
                          <div className={styles.actionGroup}>
                            <button
                              type="button"
                              onClick={() => openEditMitra(m)}
                              className={styles.editBtn}
                            >
                              <Pencil size={13} /> Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMitra(m.id, m.namaMitra)}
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
            )
          ) : /* TABEL SALES PIPELINE */
          filteredPipeline.length === 0 ? (
            <div className={styles.emptyState}>
              Belum ada data peluang penjualan. Klik tombol <strong>+ Tambah Peluang Sales</strong> untuk mengisi tahapan funnel.
            </div>
          ) : (
            <div className={styles.tableWrapper}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>NO.</th>
                    <th>Judul Peluang / Proyek</th>
                    <th>Nama Mitra</th>
                    <th>Kategori</th>
                    <th>Tahapan Funnel</th>
                    <th>Estimasi Nilai</th>
                    <th>Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredPipeline.map((p, idx) => (
                    <tr key={p.id}>
                      <td>{idx + 1}</td>
                      <td className={styles.textLeft} style={{ fontWeight: 600 }}>
                        {p.judulPeluang}
                      </td>
                      <td className={styles.textLeft}>{p.mitra?.namaMitra || '-'}</td>
                      <td>{p.kategoriCommerce.replace('_', ' ')}</td>
                      <td>
                        <span className={styles.badge}>
                          {labelTahapan[p.tahapan] || p.tahapan}
                        </span>
                      </td>
                      <td>{formatRupiah(p.estimasiNilai)}</td>
                      <td>
                        <div className={styles.actionGroup}>
                          <button
                            type="button"
                            onClick={() => openEditPipeline(p)}
                            className={styles.editBtn}
                          >
                            <Pencil size={13} /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeletePipeline(p.id, p.judulPeluang)}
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

      {/* MODAL FORM TAMBAH / EDIT MITRA */}
      {showMitraModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {editingMitraId ? 'Edit Data Mitra' : 'Tambah Mitra Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setShowMitraModal(false)}
                className={styles.closeBtn}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveMitra}>
              <div className={styles.formGrid}>
                <div className={styles.formFull}>
                  <label className={styles.formLabel}>Nama Mitra / Perusahaan *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: PT. Maju Jaya Bersama"
                    value={mitraForm.namaMitra}
                    onChange={(e) =>
                      setMitraForm({ ...mitraForm, namaMitra: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Kategori Commerce *</label>
                  <select
                    required
                    value={mitraForm.kategoriCommerce}
                    onChange={(e) =>
                      setMitraForm({ ...mitraForm, kategoriCommerce: e.target.value })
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
                  <label className={styles.formLabel}>Tanggal Join *</label>
                  <input
                    type="date"
                    required
                    value={mitraForm.tanggalJoin}
                    onChange={(e) =>
                      setMitraForm({ ...mitraForm, tanggalJoin: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Divisi / Wilayah *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Jakarta"
                    value={mitraForm.divisi}
                    onChange={(e) =>
                      setMitraForm({ ...mitraForm, divisi: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Kota / Sektor *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Teknologi Informasi"
                    value={mitraForm.kota}
                    onChange={(e) =>
                      setMitraForm({ ...mitraForm, kota: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.formFull}>
                  <label className={styles.formLabel}>Industri / Unit *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Divisi Utama"
                    value={mitraForm.industri}
                    onChange={(e) =>
                      setMitraForm({ ...mitraForm, industri: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Tgl Mulai Kontrak *</label>
                  <input
                    type="date"
                    required
                    value={mitraForm.tglMulaiKontrak}
                    onChange={(e) =>
                      setMitraForm({ ...mitraForm, tglMulaiKontrak: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Tgl Selesai Kontrak *</label>
                  <input
                    type="date"
                    required
                    value={mitraForm.tglSelesaiKontrak}
                    onChange={(e) =>
                      setMitraForm({ ...mitraForm, tglSelesaiKontrak: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setShowMitraModal(false)}
                  className={styles.cancelBtn}
                >
                  Batal
                </button>
                <button type="submit" className={styles.primaryBtn}>
                  {editingMitraId ? 'Simpan Perubahan' : 'Simpan Data Mitra'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL FORM TAMBAH / EDIT SALES PIPELINE */}
      {showPipelineModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard}>
            <div className={styles.modalHeader}>
              <h3 className={styles.modalTitle}>
                {editingPipelineId ? 'Edit Peluang Sales' : 'Tambah Peluang Sales Baru'}
              </h3>
              <button
                type="button"
                onClick={() => setShowPipelineModal(false)}
                className={styles.closeBtn}
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSavePipeline}>
              <div className={styles.formGrid}>
                <div className={styles.formFull}>
                  <label className={styles.formLabel}>Judul Peluang / Proyek *</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Pengadaan Tenaga IT Support"
                    value={pipelineForm.judulPeluang}
                    onChange={(e) =>
                      setPipelineForm({ ...pipelineForm, judulPeluang: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>Pilih Mitra (Opsional)</label>
                  <select
                    value={pipelineForm.mitraId}
                    onChange={(e) =>
                      setPipelineForm({ ...pipelineForm, mitraId: e.target.value })
                    }
                    className={styles.formSelect}
                  >
                    <option value="">-- Pilih --</option>
                    {mitraList.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.namaMitra}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={styles.formLabel}>Tahapan Funnel *</label>
                  <select
                    required
                    value={pipelineForm.tahapan}
                    onChange={(e) =>
                      setPipelineForm({ ...pipelineForm, tahapan: e.target.value })
                    }
                    className={styles.formSelect}
                  >
                    <option value="">-- Pilih --</option>
                    <option value="INFO_PELUANG">Info Peluang</option>
                    <option value="PENAWARAN">Penawaran</option>
                    <option value="NEGOSIASI">Negosiasi</option>
                    <option value="MENUNGGU_PERSETUJUAN">Menunggu Persetujuan</option>
                    <option value="DATA_PO">Data PO</option>
                  </select>
                </div>

                <div>
                  <label className={styles.formLabel}>Kategori Commerce *</label>
                  <select
                    required
                    value={pipelineForm.kategoriCommerce}
                    onChange={(e) =>
                      setPipelineForm({
                        ...pipelineForm,
                        kategoriCommerce: e.target.value,
                      })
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
                  <label className={styles.formLabel}>Estimasi Nilai (Rp)</label>
                  <input
                    type="number"
                    placeholder="Contoh: 500000000"
                    value={pipelineForm.estimasiNilai}
                    onChange={(e) =>
                      setPipelineForm({ ...pipelineForm, estimasiNilai: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>
              </div>

              <div className={styles.modalFooter}>
                <button
                  type="button"
                  onClick={() => setShowPipelineModal(false)}
                  className={styles.cancelBtn}
                >
                  Batal
                </button>
                <button type="submit" className={styles.primaryBtn}>
                  {editingPipelineId ? 'Simpan Perubahan' : 'Simpan Peluang'}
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