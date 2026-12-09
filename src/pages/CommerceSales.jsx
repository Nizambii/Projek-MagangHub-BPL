'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import styles from './CommerceSales.module.css';
import WILAYAH_INDONESIA from '../data/wilayahIndonesia.json';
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
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

const DAFTAR_PROVINSI = Object.keys(WILAYAH_INDONESIA);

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

const hitungDurasiHari = (mulai, selesai) => {
  if (!mulai || !selesai) return '0 Hari';
  const start = new Date(mulai);
  const end = new Date(selesai);
  const diff = Math.max(Math.round((end - start) / (1000 * 60 * 60 * 24)), 0);
  return `${diff} Hari`;
};

const buatInisial = (nama = '') => {
  const clean = nama.replace(/^(PT\.?|CV\.?|UD\.?|BUMN|BUMD|Koperasi|Yayasan)\s+/i, '').trim();
  if (!clean) return '';
  return clean
    .split(/\s+/)
    .map((w) => w[0]?.toUpperCase())
    .join('')
    .slice(0, 5);
};

const pisahJenisDanNama = (namaLengkap = '') => {
  const match = namaLengkap.match(/^(PT|CV|BUMN|Koperasi)\.?\s+(.+)$/i);
  if (match) {
    return { jenis: match[1].toUpperCase(), nama: match[2].trim() };
  }
  return { jenis: '', nama: namaLengkap };
};

const normalisasiNamaPerusahaan = (nama = '') =>
  nama
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/\s+/g, ' ')
    .trim();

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

const EMPTY_MITRA_MODAL = {
  jenisPerusahaan: '',
  namaMitra: '',
  skalaUsaha: '',
  alamat: '',
  provinsi: '',
  kota: '',
  email: '',
  noNpwp: '',
  pic: '',
  nomorHandphone: '',
  jabatan: '',
  tipeMitra: 'MITRA',
  statusMitra: 'AKTIF',
};

const createEmptyTadRow = (wilayah = '', jumlah = 0, durasi = 0) => ({
  posisi: '',
  tipeHarga: 'UMP',
  wilayah,
  keterangan: '',
  jumlah: Number(jumlah) || 0,
  satuan: 'Orang',
  durasi: Number(durasi) || 0,
  hargaSatuan: 0,
});

const createEmptyBarangRow = (wilayah = '', jumlah = 0, durasi = 1) => ({
  jenisBarang: '',
  wilayah,
  keterangan: '',
  jumlah: Number(jumlah) || 0,
  satuan: 'Unit',
  durasi: Number(durasi) || 1,
  hargaSatuan: 0,
});

const CommerceSales = () => {
  const router = useRouter();
  const [activeFeature, setActiveFeature] = useState('prapo');
  const [menuOpen, setMenuOpen] = useState(false);

  // Filter & Search States
  const [search, setSearch] = useState('');
  const [filterCommerce, setFilterCommerce] = useState('ALL');

  // Data States
  const [pipelineList, setPipelineList] = useState([]);
  const [projectList, setProjectList] = useState([]);
  const [mitraList, setMitraList] = useState([]);
  const [kompetitorList, setKompetitorList] = useState([]);
  const [kendalaList, setKendalaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingPraPo, setSavingPraPo] = useState(false);

  // --- STATE FORM MULTI-STEP PRA PO & PENAWARAN ---
  const [showPraPoForm, setShowPraPoForm] = useState(false);
  const [praPoStep, setPraPoStep] = useState(1);
  const [showConfirmStep2, setShowConfirmStep2] = useState(false);
  const [editingPraPoId, setEditingPraPoId] = useState(null);

  // --- STATE POPUP KONFIRMASI KELUAR FORM ---
  const [pendingLeaveAction, setPendingLeaveAction] = useState(null);

  const [praPoForm, setPraPoForm] = useState({
    nomorDokumen: '',
    tglMulai: toDateInput(),
    tglSelesai: toDateInput(),
    kategoriCommerce: '',
    funnelType: '',
    ikutiDataMitra: false,
    mitraId: '',
    inisial: '',
    picNama: '',
    picJabatan: '',
    picPhone: '',
    picEmail: '',
    alamat: '',
    provinsi: '',
    kota: '',
    judulPeluang: '',
    insentifInfo: '',
    layanan: '',
    tipePerhitungan: '',
    jumlahKebutuhan: 0,
    namaSales: '',
    sumberInfo: '',
    estimasiPeriode: 0,
    potensi: '',
    kunciUtama: '',
    keterangan: '',
    estimasiRevenueManual: '',
    statusFunnel: 'ON_PROGRESS',
    deskripsiProgres: '',
    progresPersen: 25,
  });

  // --- MODAL TAMBAH / EDIT MITRA BARU ---
  const [showQuickMitraModal, setShowQuickMitraModal] = useState(false);
  const [editingMitraId, setEditingMitraId] = useState(null);
  const [quickMitraForm, setQuickMitraForm] = useState(EMPTY_MITRA_MODAL);
  const [mitraDuplicateError, setMitraDuplicateError] = useState('');

  // Step 2: Penawaran States
  const [tadRows, setTadRows] = useState([createEmptyTadRow()]);
  const [barangRows, setBarangRows] = useState([createEmptyBarangRow()]);
  const [includePPN, setIncludePPN] = useState(true);
  const [includePPh23, setIncludePPh23] = useState(true);
  const [diskonNominal, setDiskonNominal] = useState(0);
  const [catatanPenawaran, setCatatanPenawaran] = useState('');

  // --- MODAL STATES UNTUK KOMPETITOR & KENDALA ---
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

  // --- PERINGATAN BROWSER SAAT REFRESH / TUTUP TAB KETIKA FORM AKTIF ---
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (showPraPoForm) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [showPraPoForm]);

  // --- HELPER INTERCEPT NAVIGASI SAAT FORM PRA-PO TERBUKA ---
  const requestNavigateOrAction = (actionFn) => {
    if (showPraPoForm) {
      setPendingLeaveAction(() => actionFn);
    } else {
      actionFn();
    }
  };

  const confirmLeaveForm = () => {
    const fn = pendingLeaveAction;
    setPendingLeaveAction(null);
    setShowPraPoForm(false);
    setPraPoStep(1);
    if (typeof fn === 'function') fn();
  };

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
      setProjectList(Array.isArray(dProj?.data) ? dProj.data : Array.isArray(dProj) ? dProj : []);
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

  // --- SINKRONISASI DATA STEP 1 KE STEP 2 PENAWARAN ---
  const sinkronkanStep1KePenawaran = () => {
    const wilayahStep1 = praPoForm.kota || praPoForm.provinsi || '';
    const jumlahStep1 = Number(praPoForm.jumlahKebutuhan) || 0;
    const durasiStep1 = Number(praPoForm.estimasiPeriode) || 0;

    setTadRows((prev) => {
      if (!prev || prev.length === 0) {
        return [createEmptyTadRow(wilayahStep1, jumlahStep1, durasiStep1)];
      }
      return prev.map((row, idx) =>
        idx === 0
          ? {
              ...row,
              wilayah: wilayahStep1 || row.wilayah,
              jumlah: jumlahStep1,
              durasi: durasiStep1,
            }
          : row
      );
    });

    setBarangRows((prev) => {
      if (!prev || prev.length === 0) {
        return [createEmptyBarangRow(wilayahStep1, jumlahStep1, 1)];
      }
      return prev.map((row, idx) =>
        idx === 0
          ? {
              ...row,
              wilayah: wilayahStep1 || row.wilayah,
              jumlah: row.jumlah > 0 ? row.jumlah : jumlahStep1,
            }
          : row
      );
    });
  };

  // --- SINKRONISASI PILIHAN MITRA & CHECKBOX "IKUTI DATA MITRA" ---
  const handleSelectMitraInPraPo = (selectedId, ikutiFlag = praPoForm.ikutiDataMitra) => {
    const m = mitraList.find((item) => String(item.id) === String(selectedId));
    if (!m) {
      setPraPoForm((prev) => ({
        ...prev,
        mitraId: '',
        inisial: '',
        alamat: '',
        provinsi: '',
        kota: '',
      }));
      return;
    }

    setPraPoForm((prev) => ({
      ...prev,
      mitraId: String(m.id),
      inisial: m.inisial || buatInisial(m.namaMitra),
      alamat: m.alamat || `${m.divisi || ''}, ${m.kota || ''}`.replace(/^,\s*/, ''),
      provinsi: m.provinsi || m.divisi || '',
      kota: m.kota || '',
      ...(ikutiFlag
        ? {
            picNama: m.picNama || '',
            picJabatan: m.picJabatan || '',
            picPhone: m.picPhone || '',
            picEmail: m.picEmail || '',
          }
        : {}),
    }));
  };

  const handleToggleIkutiDataMitra = (checked) => {
    setPraPoForm((prev) => ({ ...prev, ikutiDataMitra: checked }));
    if (checked && praPoForm.mitraId) {
      handleSelectMitraInPraPo(praPoForm.mitraId, true);
    }
  };

  // --- CEK DUPLIKAT NAMA PERUSAHAAN ---
  const cekPerusahaanSudahTerdaftar = (jenis, namaInput, excludeId = null) => {
    const cleanInput = namaInput.trim();
    if (!cleanInput) return null;

    const prefix = jenis || 'PT';
    const kandidatLengkap = normalisasiNamaPerusahaan(`${prefix} ${cleanInput}`);
    const kandidatTanpaPrefix = normalisasiNamaPerusahaan(cleanInput);

    return mitraList.find((m) => {
      if (excludeId && String(m.id) === String(excludeId)) return false;
      const existingFull = normalisasiNamaPerusahaan(m.namaMitra || '');
      const existingNoPrefix = normalisasiNamaPerusahaan(
        pisahJenisDanNama(m.namaMitra || '').nama
      );
      return (
        existingFull === kandidatLengkap ||
        existingNoPrefix === kandidatTanpaPrefix
      );
    });
  };

  // --- BUKA MODAL TAMBAH MITRA BARU ---
  const openAddMitraModal = () => {
    setEditingMitraId(null);
    setMitraDuplicateError('');
    setQuickMitraForm(EMPTY_MITRA_MODAL);
    setShowQuickMitraModal(true);
  };

  // --- BUKA MODAL EDIT MITRA (TERISI LENGKAP DARI DATABASE) ---
  const openEditMitraModal = (mitraObj) => {
    if (!mitraObj) return;
    const { jenis, nama } = pisahJenisDanNama(mitraObj.namaMitra || '');
    const isSameInForm = String(mitraObj.id) === String(praPoForm.mitraId);

    setEditingMitraId(mitraObj.id);
    setMitraDuplicateError('');
    setQuickMitraForm({
      jenisPerusahaan: jenis,
      namaMitra: nama,
      skalaUsaha: ['Besar', 'Menengah', 'Kecil'].includes(mitraObj.industri) ? mitraObj.industri : '',
      alamat: mitraObj.alamat || '',
      provinsi: mitraObj.provinsi || mitraObj.divisi || '',
      kota: mitraObj.kota || '',
      email: mitraObj.picEmail || (isSameInForm ? praPoForm.picEmail : ''),
      noNpwp: mitraObj.noNpwp || '',
      pic: mitraObj.picNama || (isSameInForm ? praPoForm.picNama : ''),
      nomorHandphone: mitraObj.picPhone || (isSameInForm ? praPoForm.picPhone : ''),
      jabatan: mitraObj.picJabatan || (isSameInForm ? praPoForm.picJabatan : ''),
      tipeMitra: mitraObj.tipeMitra || 'MITRA',
      statusMitra: mitraObj.statusMitra || 'AKTIF',
    });
    setShowQuickMitraModal(true);
  };

  // --- HAPUS MITRA ---
  const handleDeleteMitra = async (mitraObj) => {
    if (!mitraObj) return;
    if (!confirm(`Yakin ingin menghapus mitra "${mitraObj.namaMitra}"?`)) return;

    const res = await fetch(`/api/commerce/mitra?id=${mitraObj.id}`, {
      method: 'DELETE',
    });

    if (res.ok) {
      setMitraList((prev) => prev.filter((m) => String(m.id) !== String(mitraObj.id)));
      if (String(praPoForm.mitraId) === String(mitraObj.id)) {
        setPraPoForm((prev) => ({
          ...prev,
          mitraId: '',
          inisial: '',
          alamat: '',
          provinsi: '',
          kota: '',
          picNama: '',
          picJabatan: '',
          picPhone: '',
          picEmail: '',
        }));
      }
    } else {
      alert('Gagal menghapus mitra. Pastikan mitra tidak sedang terikat kontrak/PO aktif.');
    }
  };

  // --- SIMPAN TAMBAH / EDIT MITRA KE DATABASE (LENGKAP SEMUA FIELD) ---
  const handleSaveQuickMitra = async (e) => {
    e.preventDefault();
    const isEdit = Boolean(editingMitraId);

    const duplikat = cekPerusahaanSudahTerdaftar(
      quickMitraForm.jenisPerusahaan,
      quickMitraForm.namaMitra,
      editingMitraId
    );

    if (duplikat) {
      const pesan = `Perusahaan "${duplikat.namaMitra}" sudah terdaftar! Tidak dapat menambahkan data ganda.`;
      setMitraDuplicateError(pesan);
      alert(pesan);
      return;
    }

    const prefixJenis = quickMitraForm.jenisPerusahaan || 'PT';
    const namaLengkap = `${prefixJenis} ${quickMitraForm.namaMitra.trim()}`.trim();
    const inisialBaru = buatInisial(namaLengkap);

    const payload = {
      ...(isEdit ? { id: editingMitraId } : {}),
      namaMitra: namaLengkap,
      inisial: inisialBaru,
      tanggalJoin: toDateInput(),
      divisi: quickMitraForm.provinsi || 'DKI Jakarta',
      provinsi: quickMitraForm.provinsi || 'DKI Jakarta',
      kota: quickMitraForm.kota || 'Kota Jakarta Selatan',
      alamat: quickMitraForm.alamat || '',
      noNpwp: quickMitraForm.noNpwp || '',
      picNama: quickMitraForm.pic || '',
      picJabatan: quickMitraForm.jabatan || '',
      picPhone: quickMitraForm.nomorHandphone || '',
      picEmail: quickMitraForm.email || '',
      industri: quickMitraForm.skalaUsaha || 'Besar',
      kategoriCommerce: praPoForm.kategoriCommerce || 'COMMERCE_1',
      tipeMitra: quickMitraForm.tipeMitra || 'MITRA',
      statusMitra: quickMitraForm.statusMitra || 'AKTIF',
      tglMulaiKontrak: praPoForm.tglMulai || toDateInput(),
      tglSelesaiKontrak: praPoForm.tglSelesai || toDateInput(),
    };

    const res = await fetch('/api/commerce/mitra', {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      const savedMitra = await res.json();
      const fullMitraObj = {
        ...payload,
        ...savedMitra,
      };

      setMitraList((prev) =>
        isEdit
          ? prev.map((m) => (String(m.id) === String(savedMitra.id) ? fullMitraObj : m))
          : [fullMitraObj, ...prev]
      );

      if (showPraPoForm) {
        setPraPoForm((prev) => ({
          ...prev,
          mitraId: String(savedMitra.id),
          inisial: inisialBaru,
          alamat: fullMitraObj.alamat || '',
          provinsi: fullMitraObj.provinsi || '',
          kota: fullMitraObj.kota || '',
          picNama: fullMitraObj.picNama || '',
          picJabatan: fullMitraObj.picJabatan || '',
          picPhone: fullMitraObj.picPhone || '',
          picEmail: fullMitraObj.picEmail || '',
        }));
      }

      setShowQuickMitraModal(false);
      setEditingMitraId(null);
      setMitraDuplicateError('');
    } else {
      const errJson = await res.json().catch(() => ({}));
      alert(`Gagal menyimpan data mitra: ${errJson.message || res.statusText}`);
    }
  };

  // --- KALKULASI STEP 2 PENAWARAN ---
  const totalTADNominal = tadRows.reduce(
    (sum, r) => sum + (Number(r.jumlah) || 0) * (Number(r.durasi) || 0) * (Number(r.hargaSatuan) || 0),
    0
  );
  const totalBarangNominal = barangRows.reduce(
    (sum, r) => sum + (Number(r.jumlah) || 0) * (Number(r.durasi) || 1) * (Number(r.hargaSatuan) || 0),
    0
  );
  const estimasiRevenueCalc = totalTADNominal + totalBarangNominal;
  const setelahDiskon = Math.max(estimasiRevenueCalc - (Number(diskonNominal) || 0), 0);
  const nilaiPPN = includePPN ? setelahDiskon * 0.11 : 0;
  const nilaiPPh23 = includePPh23 ? setelahDiskon * 0.02 : 0;
  const totalNominalPenawaran = setelahDiskon + nilaiPPN - nilaiPPh23;

  // --- HANDLER PRA PO ---
  const openAddPraPo = () => {
    setEditingPraPoId(null);
    setPraPoStep(1);
    setPraPoForm({
      nomorDokumen: '',
      tglMulai: toDateInput(),
      tglSelesai: toDateInput(),
      kategoriCommerce: '',
      funnelType: '',
      ikutiDataMitra: false,
      mitraId: '',
      inisial: '',
      picNama: '',
      picJabatan: '',
      picPhone: '',
      picEmail: '',
      alamat: '',
      provinsi: '',
      kota: '',
      judulPeluang: '',
      insentifInfo: '',
      layanan: '',
      tipePerhitungan: '',
      jumlahKebutuhan: 0,
      namaSales: '',
      sumberInfo: '',
      estimasiPeriode: 0,
      potensi: '',
      kunciUtama: '',
      keterangan: '',
      estimasiRevenueManual: '',
      statusFunnel: 'ON_PROGRESS',
      deskripsiProgres: '',
      progresPersen: 25,
    });
    setTadRows([createEmptyTadRow()]);
    setBarangRows([createEmptyBarangRow()]);
    setIncludePPN(true);
    setIncludePPh23(true);
    setDiskonNominal(0);
    setCatatanPenawaran('');
    setShowPraPoForm(true);
  };

  const openEditPraPo = (p) => {
    setEditingPraPoId(p.id);
    setPraPoStep(1);

    let parsedPenawaran = null;
    if (p.penawaranJson) {
      try {
        parsedPenawaran =
          typeof p.penawaranJson === 'string'
            ? JSON.parse(p.penawaranJson)
            : p.penawaranJson;
      } catch (err) {
        console.warn('Gagal parse penawaranJson:', err);
      }
    }

    const mitraObj = mitraList.find((m) => String(m.id) === String(p.mitraId)) || p.mitra;
    const wilayahDefault = mitraObj?.kota || mitraObj?.provinsi || '';
    const durasiDefault = parseInt(p.estimasiPeriode, 10) || 0;
    const jumlahDefault =
      parsedPenawaran?.jumlahKebutuhan ?? parsedPenawaran?.tadRows?.[0]?.jumlah ?? 0;

    setPraPoForm((prev) => ({
      ...prev,
      nomorDokumen: p.nomorDokumen || '',
      tglMulai: toDateInput(p.tglMulai),
      tglSelesai: toDateInput(p.tglSelesai),
      kategoriCommerce: p.kategoriCommerce || 'COMMERCE_1',
      funnelType: p.funnelType || parsedPenawaran?.funnelType || '',
      mitraId: p.mitraId ? String(p.mitraId) : '',
      inisial: mitraObj?.inisial || buatInisial(mitraObj?.namaMitra || ''),
      picNama: parsedPenawaran?.picNama || mitraObj?.picNama || '',
      picJabatan: parsedPenawaran?.picJabatan || mitraObj?.picJabatan || '',
      picPhone: parsedPenawaran?.picPhone || mitraObj?.picPhone || '',
      picEmail: parsedPenawaran?.picEmail || mitraObj?.picEmail || '',
      alamat: mitraObj?.alamat || mitraObj?.divisi || '',
      provinsi: mitraObj?.provinsi || mitraObj?.divisi || '',
      kota: mitraObj?.kota || '',
      judulPeluang: p.judulPeluang || '',
      insentifInfo: parsedPenawaran?.insentifInfo || '',
      layanan: p.layanan || '',
      tipePerhitungan: parsedPenawaran?.tipePerhitungan || '',
      jumlahKebutuhan: jumlahDefault,
      namaSales: p.namaSales || '',
      sumberInfo: p.sumberInfo || '',
      estimasiPeriode: durasiDefault,
      potensi: p.potensi || 'Tinggi',
      kunciUtama: parsedPenawaran?.kunciUtama || '',
      keterangan: parsedPenawaran?.keterangan || '',
      estimasiRevenueManual: p.estimasiNilai || '',
      progresPersen: p.progresPersen || 35,
      statusFunnel: p.statusFunnel || 'ON_PROGRESS',
      deskripsiProgres: p.deskripsiProgres || '',
    }));

    if (parsedPenawaran?.tadRows?.length) {
      setTadRows(parsedPenawaran.tadRows);
    } else {
      setTadRows([createEmptyTadRow(wilayahDefault, jumlahDefault, durasiDefault)]);
    }

    if (parsedPenawaran?.barangRows?.length) {
      setBarangRows(parsedPenawaran.barangRows);
    } else {
      setBarangRows([createEmptyBarangRow(wilayahDefault, 0, 1)]);
    }

    setIncludePPN(parsedPenawaran?.includePPN ?? true);
    setIncludePPh23(parsedPenawaran?.includePPh23 ?? true);
    setDiskonNominal(parsedPenawaran?.diskonNominal ?? 0);
    setCatatanPenawaran(parsedPenawaran?.catatanPenawaran ?? '');

    setShowPraPoForm(true);
  };

  const handleSavePraPo = async (tahapanTarget = 'INFO_PELUANG') => {
    setSavingPraPo(true);
    try {
      const defaultCommerce = praPoForm.kategoriCommerce || 'COMMERCE_1';
      const defaultLayanan = praPoForm.layanan || 'Tenaga Alih Daya (TAD)';
      const defaultSales = praPoForm.namaSales || 'Administrator';
      const defaultSumber = praPoForm.sumberInfo || 'Direct / Referensi';
      const defaultPotensi = praPoForm.potensi || 'Tinggi';
      const defaultPeriode = `${Number(praPoForm.estimasiPeriode) || 12} Bulan`;
      const parsedMitraId = praPoForm.mitraId ? Number(praPoForm.mitraId) : null;
      const selectedMitra = mitraList.find((m) => Number(m.id) === parsedMitraId);

      const nominalFinal =
        tahapanTarget === 'PENAWARAN' && totalNominalPenawaran > 0
          ? totalNominalPenawaran
          : Number(praPoForm.estimasiRevenueManual) || 0;

      const method = editingPraPoId ? 'PUT' : 'POST';
      const payload = {
        ...(editingPraPoId ? { id: Number(editingPraPoId) } : {}),
        nomorDokumen: praPoForm.nomorDokumen || undefined,
        judulPeluang: praPoForm.judulPeluang?.trim() || 'Peluang Proyek Baru',
        tahapan: tahapanTarget,
        statusFunnel: praPoForm.statusFunnel || 'ON_PROGRESS',
        funnelType: praPoForm.funnelType || null,
        kategoriCommerce: defaultCommerce,
        layanan: defaultLayanan,
        industri: selectedMitra?.industri || 'Enterprise',
        namaSales: defaultSales,
        sumberInfo: defaultSumber,
        estimasiPeriode: defaultPeriode,
        potensi: defaultPotensi,
        progresPersen: tahapanTarget === 'PENAWARAN' ? 60 : Number(praPoForm.progresPersen) || 25,
        tglMulai: praPoForm.tglMulai || toDateInput(),
        tglSelesai: praPoForm.tglSelesai || toDateInput(),
        estimasiNilai: nominalFinal,
        deskripsiProgres: praPoForm.deskripsiProgres || praPoForm.keterangan || '',
        mitraId: parsedMitraId,
        penawaranJson: JSON.stringify({
          funnelType: praPoForm.funnelType || '',
          insentifInfo: praPoForm.insentifInfo || '',
          tipePerhitungan: praPoForm.tipePerhitungan || '',
          jumlahKebutuhan: Number(praPoForm.jumlahKebutuhan) || 0,
          kunciUtama: praPoForm.kunciUtama || '',
          keterangan: praPoForm.keterangan || '',
          picNama: praPoForm.picNama || '',
          picJabatan: praPoForm.picJabatan || '',
          picPhone: praPoForm.picPhone || '',
          picEmail: praPoForm.picEmail || '',
          tadRows,
          barangRows,
          includePPN,
          includePPh23,
          diskonNominal,
          catatanPenawaran,
        }),
      };

      const res = await fetch('/api/commerce/pipeline', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const errData = await res.json().catch(() => ({}));

      if (res.ok) {
        setShowPraPoForm(false);
        loadAllData();
      } else {
        alert(`Gagal menyimpan data Pra PO: ${errData.message || errData.error || res.statusText}`);
      }
    } catch (err) {
      console.error('Error simpan Pra PO:', err);
      alert('Gagal menyimpan data Pra PO. Periksa koneksi server/database.');
    } finally {
      setSavingPraPo(false);
    }
  };

  const handleDeletePraPo = async (id, judul) => {
    if (!confirm(`Yakin ingin menghapus Pra PO "${judul}"?`)) return;
    const res = await fetch(`/api/commerce/pipeline?id=${id}`, { method: 'DELETE' });
    if (res.ok) loadAllData();
  };

  // --- HANDLER KOMPETITOR & KENDALA ---
  const handleSaveKompetitor = async (e) => {
    e.preventDefault();
    try {
      const method = editingKompetitorId ? 'PUT' : 'POST';
      const payload = {
        ...(editingKompetitorId ? { id: Number(editingKompetitorId) } : {}),
        namaMitra: kompetitorForm.namaMitra.trim(),
        brand: kompetitorForm.brand.trim(),
        kota: kompetitorForm.kota?.trim() || '',
        layanan: kompetitorForm.layanan?.trim() || '',
        website: kompetitorForm.website?.trim() || '',
        catatan: kompetitorForm.catatan?.trim() || '',
      };

      const res = await fetch('/api/commerce/kompetitor', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowKompetitorModal(false);
        setEditingKompetitorId(null);
        loadAllData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Gagal menyimpan data kompetitor: ${errData.message || errData.error || res.statusText}`);
      }
    } catch (err) {
      console.error('Error simpan kompetitor:', err);
      alert('Gagal menyimpan data kompetitor. Periksa koneksi server/database.');
    }
  };

  const handleDeleteKompetitor = async (id, nama) => {
    if (!confirm(`Hapus kompetitor "${nama}"?`)) return;
    const res = await fetch(`/api/commerce/kompetitor?id=${id}`, { method: 'DELETE' });
    if (res.ok) loadAllData();
  };

  const handleSaveKendala = async (e) => {
    e.preventDefault();
    try {
      const method = editingKendalaId ? 'PUT' : 'POST';
      const payload = {
        ...(editingKendalaId ? { id: Number(editingKendalaId) } : {}),
        nomorPO: kendalaForm.nomorPO || '',
        judulKondisi: kendalaForm.judulKondisi,
        deskripsiKondisi: kendalaForm.deskripsiKondisi || '',
        kategoriCommerce: kendalaForm.kategoriCommerce || 'COMMERCE_1',
        permasalahan: kendalaForm.permasalahan,
        potensi: kendalaForm.potensi || 'Sedang',
        progresPersen: Number(kendalaForm.progresPersen) || 50,
        keputusan: kendalaForm.keputusan || 'BELUM_ADA_SOLUSI',
        mitraId: kendalaForm.mitraId ? Number(kendalaForm.mitraId) : null,
      };

      const res = await fetch('/api/commerce/kendala', {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setShowKendalaModal(false);
        setEditingKendalaId(null);
        loadAllData();
      } else {
        const errData = await res.json().catch(() => ({}));
        alert(`Gagal menyimpan laporan kendala: ${errData.message || errData.error || res.statusText}`);
      }
    } catch (err) {
      console.error('Error simpan kendala:', err);
      alert('Gagal menyimpan laporan kendala. Periksa koneksi server/database.');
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
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const selectedMitraObj = mitraList.find((m) => String(m.id) === String(praPoForm.mitraId));
  const hasSelectedMitra = Boolean(praPoForm.mitraId && String(praPoForm.mitraId).trim() !== '');
  const daftarKotaByProvinsi = quickMitraForm.provinsi
    ? WILAYAH_INDONESIA[quickMitraForm.provinsi] || []
    : [];

  return (
    <div className={styles.pageWrapper}>
      {/* Top Corporate Blue Navbar */}
      <header className={styles.topBlueBar}>
        <button
          type="button"
          onClick={() => requestNavigateOrAction(() => router.push('/dashboard'))}
          className={styles.brandGroup}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            background: 'transparent',
            border: 'none',
            padding: 0,
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          <img
            src="/single-logo-bpl.jpeg"
            alt="Logo BPL"
            style={{
              height: '44px',
              width: '44px',
              borderRadius: '50%',
              objectFit: 'cover',
              backgroundColor: '#ffffff',
              display: 'block',
              flexShrink: 0,
            }}
          />
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
            <span
              style={{
                color: '#ffffff',
                fontSize: '18px',
                fontWeight: 700,
                letterSpacing: '0.2px',
              }}
            >
              BPL Integrated System
            </span>
            <span
              style={{
                color: 'rgba(255, 255, 255, 0.88)',
                fontSize: '10.5px',
                fontWeight: 500,
                letterSpacing: '2.4px',
                marginTop: '3px',
                textTransform: 'uppercase',
              }}
            >
              BAHTERA PESAT LINTASBUANA
            </span>
          </div>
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
            onClick={() => requestNavigateOrAction(() => router.push('/dashboard'))}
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
            onClick={() => requestNavigateOrAction(() => router.push('/commerce/dashboard'))}
            className={styles.subNavBtn}
          >
            Dashboard
          </button>
          <button
            type="button"
            onClick={() =>
              requestNavigateOrAction(() => {
                setActiveFeature('prapo');
                setShowPraPoForm(false);
              })
            }
            className={`${styles.subNavBtn} ${styles.subNavBtnActive}`}
          >
            Sales
          </button>
          <button
            type="button"
            onClick={() => requestNavigateOrAction(() => router.push('/commerce/kontrak'))}
            className={styles.subNavBtn}
          >
            Kontrak Kerja
          </button>
        </nav>
      </div>

      {/* Main Content */}
      <main className={styles.container} style={{ paddingBottom: '92px' }}>
        {/* =================================================================
            FITUR 1A: TABEL DATA PRA PO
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
                          ((p.judulPeluang || '').toLowerCase().includes(search.toLowerCase()) ||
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
                          <td>{p.layanan || 'Tenaga Alih Daya (TAD)'}</td>
                          <td>{p.industri || p.mitra?.industri || '-'}</td>
                          <td>{p.namaSales || 'Administrator'}</td>
                          <td>{(p.kategoriCommerce || '').replace('_', ' ')}</td>
                          <td>{formatTanggal(p.createdAt)}</td>
                          <td>{p.potensi || 'Tinggi'}</td>
                          <td>
                            <div className={styles.progressWrap}>
                              <div className={styles.progressTrack}>
                                <div
                                  className={styles.progressFill}
                                  style={{ width: `${p.progresPersen || 25}%` }}
                                />
                              </div>
                              <span style={{ fontSize: '12px', fontWeight: 600 }}>
                                {p.progresPersen || 25}%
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

        {/* =================================================================
            FITUR 1B: FORM INFO PELUANG & PENAWARAN
           ================================================================= */}
        {activeFeature === 'prapo' && showPraPoForm && (
          <div className={styles.stepFormContainer}>
            {/* Header Info Peluang */}
            <div className={styles.stepHeaderBar}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <button
                  type="button"
                  onClick={() =>
                    praPoStep === 2
                      ? setPraPoStep(1)
                      : requestNavigateOrAction(() => setShowPraPoForm(false))
                  }
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    color: '#0f172a',
                    display: 'flex',
                    alignItems: 'center',
                  }}
                >
                  <ArrowLeft size={20} />
                </button>
                <div>
                  <h2 className={styles.modalTitle}>
                    {praPoStep === 1 ? 'Info Peluang' : 'Penawaran'}
                  </h2>
                  <div style={{ fontSize: '12.5px', color: '#0084ff', marginTop: '2px' }}>
                    {praPoStep === 1
                      ? editingPraPoId
                        ? 'Edit Data Info Peluang Mitra'
                        : 'Tambah Data Info Peluang Mitra Baru'
                      : `Unit Bisnis: ${labelKategori[praPoForm.kategoriCommerce || 'COMMERCE_1']}`}
                  </div>
                </div>
              </div>

              <div className={styles.stepPills}>
                <button
                  type="button"
                  onClick={() => setPraPoStep(1)}
                  style={{ border: 'none', cursor: 'pointer' }}
                  className={praPoStep === 1 ? styles.stepBadgeActive : styles.stepBadgeInactive}
                >
                  1. Info Peluang
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sinkronkanStep1KePenawaran();
                    setPraPoStep(2);
                  }}
                  style={{ border: 'none', cursor: 'pointer' }}
                  className={praPoStep === 2 ? styles.stepBadgeActive : styles.stepBadgeInactive}
                >
                  2. Penawaran
                </button>
              </div>
            </div>

            {praPoStep === 1 ? (
              <>
                {/* Baris 1 & 2: Nomor Dokumen, Rentang Tanggal, Durasi, Commerce, Funnel */}
                <div className={styles.formGrid3} style={{ marginBottom: '22px' }}>
                  <div>
                    <label className={styles.formLabel}>Nomor Dokumen Pra PO</label>
                    <input
                      type="text"
                      readOnly
                      value={praPoForm.nomorDokumen || 'Otomatis Tersedia'}
                      className={styles.readOnlyField}
                    />
                  </div>

                  <div>
                    <label className={styles.formLabel}>Rentang Tanggal (Mulai sd Selesai)</label>
                    <div className={styles.dateRangeRow}>
                      <input
                        type="date"
                        value={praPoForm.tglMulai}
                        onChange={(e) => setPraPoForm({ ...praPoForm, tglMulai: e.target.value })}
                        className={styles.formInput}
                      />
                      <input
                        type="date"
                        value={praPoForm.tglSelesai}
                        onChange={(e) => setPraPoForm({ ...praPoForm, tglSelesai: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={styles.formLabel}>Durasi</label>
                    <input
                      type="text"
                      readOnly
                      value={hitungDurasiHari(praPoForm.tglMulai, praPoForm.tglSelesai)}
                      className={styles.readOnlyField}
                    />
                  </div>

                  <div>
                    <label className={styles.formLabel}>
                      Commerce <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <select
                      value={praPoForm.kategoriCommerce}
                      onChange={(e) => setPraPoForm({ ...praPoForm, kategoriCommerce: e.target.value })}
                      className={`${styles.formSelect} ${!praPoForm.kategoriCommerce ? styles.selectPlaceholder : ''}`}
                    >
                      <option value="" disabled>Pilih Commerce</option>
                      <option value="COMMERCE_1">Commerce I (Banking, Finance & Insurance)</option>
                      <option value="COMMERCE_2">Commerce II (Telco, IT Network & Media)</option>
                      <option value="COMMERCE_3">Commerce III (Mining, Oil & Gas)</option>
                    </select>
                  </div>

                  <div>
                    <label className={styles.formLabel}>Funnel</label>
                    <select
                      value={praPoForm.funnelType}
                      onChange={(e) => setPraPoForm({ ...praPoForm, funnelType: e.target.value })}
                      className={`${styles.formSelect} ${!praPoForm.funnelType ? styles.selectPlaceholder : ''}`}
                    >
                      <option value="" disabled>Pilih Funnel</option>
                      <option value="Normal">Normal</option>
                      <option value="Fast Track">Fast Track</option>
                      <option value="Repeat Order">Repeat Order</option>
                    </select>
                  </div>
                </div>

                {/* Section: Calon Mitra */}
                <div style={{ marginBottom: '24px' }}>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: '12px',
                    }}
                  >
                    <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                      Calon Mitra
                    </div>
                    <label
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        fontSize: '12.5px',
                        fontWeight: 600,
                        color: '#0084ff',
                        cursor: 'pointer',
                      }}
                    >
                      <span>Ikuti Data Mitra</span>
                      <input
                        type="checkbox"
                        checked={praPoForm.ikutiDataMitra}
                        onChange={(e) => handleToggleIkutiDataMitra(e.target.checked)}
                        style={{ width: '16px', height: '16px', accentColor: '#0084ff' }}
                      />
                    </label>
                  </div>

                  <div className={styles.formGrid3}>
                    <div>
                      <label className={styles.formLabel}>
                        Nama Mitra <span style={{ color: '#ef4444' }}>*</span>
                        {!hasSelectedMitra && (
                          <span style={{ color: '#ef4444', fontSize: '11.5px', fontWeight: 500, marginLeft: '4px' }}>
                            (Pilih Mitra yang ada atau tambah mitra baru)
                          </span>
                        )}
                      </label>
                      <div className={styles.mitraComboRow}>
                        <select
                          value={praPoForm.mitraId}
                          onChange={(e) => handleSelectMitraInPraPo(e.target.value)}
                          className={`${styles.mitraComboSelect} ${!hasSelectedMitra ? styles.selectPlaceholder : ''}`}
                        >
                          <option value="" disabled>Pilih Mitra</option>
                          {mitraList.map((m) => (
                            <option key={m.id} value={String(m.id)}>
                              {m.namaMitra}
                            </option>
                          ))}
                        </select>

                        {selectedMitraObj && (
                          <>
                            <button
                              type="button"
                              onClick={() => openEditMitraModal(selectedMitraObj)}
                              className={styles.mitraEditBtn}
                              title="Edit informasi mitra yang dipilih"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteMitra(selectedMitraObj)}
                              className={styles.mitraDeleteBtn}
                              title="Hapus mitra yang dipilih"
                            >
                              Hapus
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={openAddMitraModal}
                          className={styles.mitraComboBtn}
                        >
                          Tambah
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className={styles.formLabel}>Inisial</label>
                      <input
                        type="text"
                        readOnly
                        value={praPoForm.inisial || 'Otomatis Tersedia'}
                        className={styles.readOnlyField}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>PIC</label>
                      <input
                        type="text"
                        placeholder="Masukkan Nama PIC"
                        value={praPoForm.picNama}
                        onChange={(e) => setPraPoForm({ ...praPoForm, picNama: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Jabatan</label>
                      <input
                        type="text"
                        placeholder="Masukkan Jabatan"
                        value={praPoForm.picJabatan}
                        onChange={(e) => setPraPoForm({ ...praPoForm, picJabatan: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Nomor Handphone</label>
                      <input
                        type="text"
                        placeholder="Masukkan Nomor Handphone"
                        value={praPoForm.picPhone}
                        onChange={(e) => setPraPoForm({ ...praPoForm, picPhone: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Email</label>
                      <input
                        type="email"
                        placeholder="Masukkan Email"
                        value={praPoForm.picEmail}
                        onChange={(e) => setPraPoForm({ ...praPoForm, picEmail: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Alamat</label>
                      <input
                        type="text"
                        readOnly
                        value={praPoForm.alamat || 'Otomatis Tersedia'}
                        className={styles.readOnlyField}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Provinsi</label>
                      <input
                        type="text"
                        readOnly
                        value={praPoForm.provinsi || 'Otomatis Tersedia'}
                        className={styles.readOnlyField}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Kota</label>
                      <input
                        type="text"
                        readOnly
                        value={praPoForm.kota || 'Otomatis Tersedia'}
                        className={styles.readOnlyField}
                      />
                    </div>
                  </div>
                </div>

                {/* Section: Objective */}
                <div style={{ marginBottom: '24px' }}>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
                    Objective
                  </div>
                  <div className={styles.formGrid3}>
                    <div>
                      <label className={styles.formLabel}>
                        Nama Proyek <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Masukkan Nama Proyek"
                        value={praPoForm.judulPeluang}
                        onChange={(e) => setPraPoForm({ ...praPoForm, judulPeluang: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>Inisiatif Info</label>
                      <input
                        type="text"
                        placeholder="Masukkan Inisiatif Info"
                        value={praPoForm.insentifInfo}
                        onChange={(e) => setPraPoForm({ ...praPoForm, insentifInfo: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>

                    <div>
                      <label className={styles.formLabel}>
                        Layanan <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <select
                        value={praPoForm.layanan}
                        onChange={(e) => setPraPoForm({ ...praPoForm, layanan: e.target.value })}
                        className={`${styles.formSelect} ${!praPoForm.layanan ? styles.selectPlaceholder : ''}`}
                      >
                        <option value="" disabled>Pilih Layanan</option>
                        <option value="Tenaga Alih Daya (TAD)">Tenaga Alih Daya (TAD)</option>
                        <option value="Managed Service IT">Managed Service IT</option>
                        <option value="Pengadaan Barang & Jasa">Pengadaan Barang & Jasa</option>
                        <option value="Security & Facility Service">Security & Facility Service</option>
                      </select>
                    </div>

                    <div>
                      <label className={styles.formLabel}>
                        Tipe Perhitungan Harga <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <select
                        value={praPoForm.tipePerhitungan}
                        onChange={(e) => setPraPoForm({ ...praPoForm, tipePerhitungan: e.target.value })}
                        className={`${styles.formSelect} ${!praPoForm.tipePerhitungan ? styles.selectPlaceholder : ''}`}
                      >
                        <option value="" disabled>Pilih Tipe Perhitungan Harga</option>
                        <option value="Cost Plus / Management Fee">Cost Plus / Management Fee</option>
                        <option value="Lumpsum / Fixed Price">Lumpsum / Fixed Price</option>
                        <option value="Unit Rate / Per Orang">Unit Rate / Per Orang</option>
                      </select>
                    </div>

                    <div>
                      <label className={styles.formLabel}>Jumlah</label>
                      <div className={styles.inputWithSuffix}>
                        <input
                          type="number"
                          min="0"
                          value={praPoForm.jumlahKebutuhan}
                          onChange={(e) =>
                            setPraPoForm({ ...praPoForm, jumlahKebutuhan: Number(e.target.value) })
                          }
                        />
                        <span className={styles.suffixLabel}>Orang</span>
                      </div>
                    </div>

                    <div>
                      <label className={styles.formLabel}>
                        Sales <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <select
                        value={praPoForm.namaSales}
                        onChange={(e) => setPraPoForm({ ...praPoForm, namaSales: e.target.value })}
                        className={`${styles.formSelect} ${!praPoForm.namaSales ? styles.selectPlaceholder : ''}`}
                      >
                        <option value="" disabled>Pilih Sales</option>
                        <option value="Administrator">Administrator</option>
                        <option value="Account Executive Commerce I">Account Executive Commerce I</option>
                        <option value="Account Executive Commerce II">Account Executive Commerce II</option>
                        <option value="Account Executive Commerce III">Account Executive Commerce III</option>
                      </select>
                    </div>

                    <div>
                      <label className={styles.formLabel}>Sumber Info</label>
                      <select
                        value={praPoForm.sumberInfo}
                        onChange={(e) => setPraPoForm({ ...praPoForm, sumberInfo: e.target.value })}
                        className={`${styles.formSelect} ${!praPoForm.sumberInfo ? styles.selectPlaceholder : ''}`}
                      >
                        <option value="" disabled>Pilih Sumber Info</option>
                        <option value="Direct / Referensi">Direct / Referensi</option>
                        <option value="Tender / LPSE">Tender / LPSE</option>
                        <option value="Canvassing / Cold Call">Canvassing / Cold Call</option>
                        <option value="Existing Client">Existing Client</option>
                      </select>
                    </div>

                    <div>
                      <label className={styles.formLabel}>
                        Estimasi Periode <span style={{ color: '#ef4444' }}>*</span>
                      </label>
                      <div className={styles.inputWithSuffix}>
                        <input
                          type="number"
                          min="0"
                          value={praPoForm.estimasiPeriode}
                          onChange={(e) =>
                            setPraPoForm({ ...praPoForm, estimasiPeriode: Number(e.target.value) })
                          }
                        />
                        <span className={styles.suffixLabel}>Bulan</span>
                      </div>
                    </div>

                    <div>
                      <label className={styles.formLabel}>Potensi</label>
                      <select
                        value={praPoForm.potensi}
                        onChange={(e) => setPraPoForm({ ...praPoForm, potensi: e.target.value })}
                        className={`${styles.formSelect} ${!praPoForm.potensi ? styles.selectPlaceholder : ''}`}
                      >
                        <option value="" disabled>Pilih Potensi</option>
                        <option value="Tinggi">Tinggi</option>
                        <option value="Sedang">Sedang</option>
                        <option value="Rendah">Rendah</option>
                      </select>
                    </div>

                    <div>
                      <label className={styles.formLabel}>Kunci Utama</label>
                      <select
                        value={praPoForm.kunciUtama}
                        onChange={(e) => setPraPoForm({ ...praPoForm, kunciUtama: e.target.value })}
                        className={`${styles.formSelect} ${!praPoForm.kunciUtama ? styles.selectPlaceholder : ''}`}
                      >
                        <option value="" disabled>Pilih Kunci Utama</option>
                        <option value="Harga Kompetitif">Harga Kompetitif</option>
                        <option value="Kecepatan Pemenuhan TAD">Kecepatan Pemenuhan TAD</option>
                        <option value="Relasi Manajemen">Relasi Manajemen</option>
                        <option value="Kepatuhan SLA">Kepatuhan SLA</option>
                      </select>
                    </div>

                    <div>
                      <label className={styles.formLabel}>Keterangan</label>
                      <input
                        type="text"
                        placeholder="Masukkan Keterangan"
                        value={praPoForm.keterangan}
                        onChange={(e) => setPraPoForm({ ...praPoForm, keterangan: e.target.value })}
                        className={styles.formInput}
                      />
                    </div>
                  </div>
                </div>

                {/* Section: Ringkasan Estimasi Pra-PO */}
                <div style={{ marginBottom: '22px' }}>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginBottom: '10px' }}>
                    Ringkasan Estimasi Pra-PO
                  </div>
                  <label className={styles.formLabel}>Estimasi Revenue</label>
                  <div className={styles.inputWithSuffix}>
                    <span className={styles.prefixLabel}>Rp</span>
                    <input
                      type="number"
                      min="0"
                      placeholder="0"
                      value={praPoForm.estimasiRevenueManual}
                      onChange={(e) =>
                        setPraPoForm({ ...praPoForm, estimasiRevenueManual: e.target.value })
                      }
                    />
                  </div>
                </div>

                {/* Section: Status Funnel */}
                <div style={{ marginBottom: '22px' }}>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                    Status Funnel
                  </div>
                  <label className={styles.formLabel}>Status</label>
                  <div className={styles.statusPillGroup}>
                    {[
                      { key: 'ON_PROGRESS', label: 'On Progress' },
                      { key: 'PENDING', label: 'Pending' },
                      { key: 'BATAL', label: 'Batal' },
                      { key: 'KENDALA', label: 'Kendala' },
                    ].map((st) => (
                      <button
                        key={st.key}
                        type="button"
                        onClick={() => setPraPoForm({ ...praPoForm, statusFunnel: st.key })}
                        className={`${styles.funnelStatusBtn} ${
                          praPoForm.statusFunnel === st.key ? styles.funnelStatusBtnActive : ''
                        }`}
                      >
                        {st.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Section: Deskripsi Progres Pra PO */}
                <div style={{ marginBottom: '18px' }}>
                  <div style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a', marginBottom: '8px' }}>
                    Deskripsi Progres Pra PO
                  </div>
                  <textarea
                    rows={3}
                    placeholder="Masukkan deskripsi progres atau catatan tindak lanjut..."
                    value={praPoForm.deskripsiProgres}
                    onChange={(e) => setPraPoForm({ ...praPoForm, deskripsiProgres: e.target.value })}
                    className={styles.formInput}
                  />
                </div>

                <div className={styles.modalFooter}>
                  <button
                    type="button"
                    disabled={savingPraPo}
                    onClick={() => handleSavePraPo('INFO_PELUANG')}
                    className={styles.cancelBtn}
                  >
                    {savingPraPo ? 'Menyimpan...' : 'Simpan'}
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
              /* STEP 2: FORM PENAWARAN */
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
                          createEmptyTadRow(
                            praPoForm.kota || praPoForm.provinsi || '',
                            0,
                            Number(praPoForm.estimasiPeriode) || 0
                          ),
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
                                placeholder="Contoh: IT Support"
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
                                placeholder="Wilayah Penempatan"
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
                                min="0"
                                value={row.jumlah}
                                onChange={(e) => {
                                  const next = [...tadRows];
                                  next[idx].jumlah = Number(e.target.value);
                                  setTadRows(next);
                                }}
                                className={styles.formInput}
                                style={{ width: '75px' }}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                min="0"
                                value={row.durasi}
                                onChange={(e) => {
                                  const next = [...tadRows];
                                  next[idx].durasi = Number(e.target.value);
                                  setTadRows(next);
                                }}
                                className={styles.formInput}
                                style={{ width: '75px' }}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                min="0"
                                placeholder="0"
                                value={row.hargaSatuan}
                                onChange={(e) => {
                                  const next = [...tadRows];
                                  next[idx].hargaSatuan = Number(e.target.value);
                                  setTadRows(next);
                                }}
                                className={styles.formInput}
                              />
                            </td>
                            <td style={{ fontWeight: 700 }}>
                              {formatRupiah((Number(row.jumlah) || 0) * (Number(row.durasi) || 0) * (Number(row.hargaSatuan) || 0))}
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
                          createEmptyBarangRow(praPoForm.kota || praPoForm.provinsi || '', 0, 1),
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
                                placeholder="Contoh: Seragam / Laptop"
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
                                placeholder="Wilayah"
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
                                min="0"
                                value={row.jumlah}
                                onChange={(e) => {
                                  const next = [...barangRows];
                                  next[idx].jumlah = Number(e.target.value);
                                  setBarangRows(next);
                                }}
                                className={styles.formInput}
                                style={{ width: '75px' }}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                min="0"
                                value={row.durasi}
                                onChange={(e) => {
                                  const next = [...barangRows];
                                  next[idx].durasi = Number(e.target.value);
                                  setBarangRows(next);
                                }}
                                className={styles.formInput}
                                style={{ width: '75px' }}
                              />
                            </td>
                            <td>
                              <input
                                type="number"
                                min="0"
                                placeholder="0"
                                value={row.hargaSatuan}
                                onChange={(e) => {
                                  const next = [...barangRows];
                                  next[idx].hargaSatuan = Number(e.target.value);
                                  setBarangRows(next);
                                }}
                                className={styles.formInput}
                              />
                            </td>
                            <td style={{ fontWeight: 700 }}>
                              {formatRupiah((Number(row.jumlah) || 0) * (Number(row.durasi) || 1) * (Number(row.hargaSatuan) || 0))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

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
                    <div className={styles.summaryMiniVal}>{formatRupiah(estimasiRevenueCalc)}</div>
                  </div>
                  <div className={styles.summaryMiniCard}>
                    <div className={styles.summaryMiniLabel}>Nominal Penawaran (Min - Max)</div>
                    <div className={styles.summaryMiniVal}>{formatRupiah(estimasiRevenueCalc)}</div>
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
                    disabled={savingPraPo}
                    onClick={() => handleSavePraPo('PENAWARAN')}
                    className={styles.primaryBtn}
                  >
                    {savingPraPo ? 'Menyimpan...' : 'Simpan Penawaran'}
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
                          ((k.namaPO || '').toLowerCase().includes(search.toLowerCase()) ||
                            (k.nomorPO || '').toLowerCase().includes(search.toLowerCase()) ||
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
                            <td>{(k.kategoriCommerce || '').replace('_', ' ')}</td>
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
                    onClick={openAddMitraModal}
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
                          (m.namaMitra || '').toLowerCase().includes(search.toLowerCase()) ||
                          (m.kota || '').toLowerCase().includes(search.toLowerCase())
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
                                onClick={() => openEditMitraModal(m)}
                                className={styles.editBtn}
                                title="Edit Data Mitra"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteMitra(m)}
                                className={styles.deleteBtn}
                                title="Hapus Data Mitra"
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
                            (k.namaMitra || '').toLowerCase().includes(search.toLowerCase()) ||
                            (k.brand || '').toLowerCase().includes(search.toLowerCase()) ||
                            (k.kota || '').toLowerCase().includes(search.toLowerCase())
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
                                    setKompetitorForm({
                                      namaMitra: k.namaMitra || '',
                                      brand: k.brand || '',
                                      kota: k.kota || '',
                                      layanan: k.layanan || '',
                                      website: k.website || '',
                                      catatan: k.catatan || '',
                                    });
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
                      mitraId: mitraList[0]?.id ? String(mitraList[0].id) : '',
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
                            <td>{(item.kategoriCommerce || '').replace('_', ' ')}</td>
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

      {/* FLOATING MENU KANAN BAWAH: FITUR SALES (5) */}
      <div className={styles.floatingMenuWrapper}>
        {menuOpen && (
          <div className={styles.floatingDropdown}>
            {FEATURE_ITEMS.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  requestNavigateOrAction(() => {
                    setActiveFeature(item.key);
                    setShowPraPoForm(false);
                    setSearch('');
                    setFilterCommerce('ALL');
                  });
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

      {/* =====================================================================
          MODAL PERINGATAN SAAT KELUAR DARI FORM TAMBAH/EDIT PRA-PO
         ===================================================================== */}
      {pendingLeaveAction && (
        <div className={styles.modalOverlay} style={{ zIndex: 9999 }}>
          <div className={styles.modalCard} style={{ maxWidth: '430px', textAlign: 'center' }}>
            <div
              style={{
                width: '48px',
                height: '48px',
                borderRadius: '50%',
                backgroundColor: '#fef3c7',
                color: '#d97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                margin: '0 auto 14px',
              }}
            >
              <AlertTriangle size={24} />
            </div>
            <h3 className={styles.modalTitle} style={{ marginBottom: '8px' }}>
              Keluar dari Halaman Pengisian?
            </h3>
            <p style={{ fontSize: '13.5px', color: '#64748b', lineHeight: 1.5, marginBottom: '22px' }}>
              Data yang sedang Anda input belum disimpan. Jika Anda keluar sekarang, perubahan tersebut akan hilang.
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '12px' }}>
              <button
                type="button"
                onClick={() => setPendingLeaveAction(null)}
                className={styles.cancelBtn}
              >
                Tetap di Halaman
              </button>
              <button
                type="button"
                onClick={confirmLeaveForm}
                style={{
                  backgroundColor: '#ef4444',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '9px 18px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================================================
          MODAL TAMBAH / EDIT MITRA (38 PROVINSI + KOTA DEPENDENT DROPDOWN)
         ===================================================================== */}
      {showQuickMitraModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCardLarge}>
            <div style={{ marginBottom: '20px' }}>
              <h3 className={styles.modalTitle} style={{ fontSize: '20px' }}>
                {editingMitraId ? 'Edit Data Mitra' : 'Tambah Mitra Baru'}
              </h3>
              <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
                {editingMitraId
                  ? 'Perbarui informasi mitra jika terdapat kesalahan pengisian'
                  : 'Masukkan informasi mitra baru'}
              </p>
            </div>

            <form onSubmit={handleSaveQuickMitra}>
              <div className={styles.formGrid3}>
                <div>
                  <label className={styles.formLabel}>
                    Jenis Perusahaan <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    required
                    value={quickMitraForm.jenisPerusahaan}
                    onChange={(e) => {
                      const nextJenis = e.target.value;
                      setQuickMitraForm({ ...quickMitraForm, jenisPerusahaan: nextJenis });
                      const dup = cekPerusahaanSudahTerdaftar(
                        nextJenis,
                        quickMitraForm.namaMitra,
                        editingMitraId
                      );
                      setMitraDuplicateError(
                        dup ? `Perusahaan "${dup.namaMitra}" sudah terdaftar!` : ''
                      );
                    }}
                    className={`${styles.formSelect} ${!quickMitraForm.jenisPerusahaan ? styles.selectPlaceholder : ''}`}
                  >
                    <option value="" disabled>Pilih Jenis Perusahaan</option>
                    <option value="PT">PT (Perseroan Terbatas)</option>
                    <option value="CV">CV (Commanditaire Vennootschap)</option>
                    <option value="BUMN">BUMN / BUMD</option>
                    <option value="Koperasi">Koperasi / Yayasan</option>
                  </select>
                </div>

                <div>
                  <label className={styles.formLabel}>
                    Nama Mitra <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masukkan Nama Mitra"
                    value={quickMitraForm.namaMitra}
                    onChange={(e) => {
                      const nextNama = e.target.value;
                      setQuickMitraForm({ ...quickMitraForm, namaMitra: nextNama });
                      const dup = cekPerusahaanSudahTerdaftar(
                        quickMitraForm.jenisPerusahaan,
                        nextNama,
                        editingMitraId
                      );
                      setMitraDuplicateError(
                        dup ? `Perusahaan "${dup.namaMitra}" sudah terdaftar!` : ''
                      );
                    }}
                    className={styles.formInput}
                    style={mitraDuplicateError ? { borderColor: '#ef4444' } : undefined}
                  />
                  {mitraDuplicateError && (
                    <div
                      style={{
                        color: '#ef4444',
                        fontSize: '12px',
                        fontWeight: 600,
                        marginTop: '5px',
                      }}
                    >
                      {mitraDuplicateError}
                    </div>
                  )}
                </div>

                <div>
                  <label className={styles.formLabel}>
                    Skala Usaha <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    required
                    value={quickMitraForm.skalaUsaha}
                    onChange={(e) =>
                      setQuickMitraForm({ ...quickMitraForm, skalaUsaha: e.target.value })
                    }
                    className={`${styles.formSelect} ${!quickMitraForm.skalaUsaha ? styles.selectPlaceholder : ''}`}
                  >
                    <option value="" disabled>Pilih Skala Usaha</option>
                    <option value="Besar">Besar</option>
                    <option value="Menengah">Menengah</option>
                    <option value="Kecil">Kecil</option>
                  </select>
                </div>

                <div>
                  <label className={styles.formLabel}>
                    Alamat <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masukkan Alamat Lengkap"
                    value={quickMitraForm.alamat}
                    onChange={(e) =>
                      setQuickMitraForm({ ...quickMitraForm, alamat: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>
                    Provinsi <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    required
                    value={quickMitraForm.provinsi}
                    onChange={(e) =>
                      setQuickMitraForm({
                        ...quickMitraForm,
                        provinsi: e.target.value,
                        kota: '',
                      })
                    }
                    className={`${styles.formSelect} ${!quickMitraForm.provinsi ? styles.selectPlaceholder : ''}`}
                  >
                    <option value="" disabled>Pilih Provinsi</option>
                    {DAFTAR_PROVINSI.map((prov) => (
                      <option key={prov} value={prov}>
                        {prov}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={styles.formLabel}>
                    Kota / Kabupaten <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <select
                    required
                    disabled={!quickMitraForm.provinsi}
                    value={quickMitraForm.kota}
                    onChange={(e) =>
                      setQuickMitraForm({ ...quickMitraForm, kota: e.target.value })
                    }
                    className={`${styles.formSelect} ${!quickMitraForm.kota ? styles.selectPlaceholder : ''}`}
                  >
                    <option value="" disabled>
                      {quickMitraForm.provinsi
                        ? 'Pilih Kota / Kabupaten'
                        : 'Pilih Provinsi Terlebih Dahulu'}
                    </option>
                    {daftarKotaByProvinsi.map((kotaItem) => (
                      <option key={kotaItem} value={kotaItem}>
                        {kotaItem}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className={styles.formLabel}>
                    Email <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="Masukkan Email"
                    value={quickMitraForm.email}
                    onChange={(e) =>
                      setQuickMitraForm({ ...quickMitraForm, email: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>
                    No NPWP <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masukkan No. NPWP"
                    value={quickMitraForm.noNpwp}
                    onChange={(e) =>
                      setQuickMitraForm({ ...quickMitraForm, noNpwp: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>
                    PIC <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masukkan Nama PIC"
                    value={quickMitraForm.pic}
                    onChange={(e) =>
                      setQuickMitraForm({ ...quickMitraForm, pic: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>
                    Nomor Handphone <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masukkan No. Telepon"
                    value={quickMitraForm.nomorHandphone}
                    onChange={(e) =>
                      setQuickMitraForm({ ...quickMitraForm, nomorHandphone: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>

                <div>
                  <label className={styles.formLabel}>
                    Jabatan <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Masukkan Jabatan"
                    value={quickMitraForm.jabatan}
                    onChange={(e) =>
                      setQuickMitraForm({ ...quickMitraForm, jabatan: e.target.value })
                    }
                    className={styles.formInput}
                  />
                </div>
              </div>

              <div className={styles.modalFooterSplit}>
                <button
                  type="button"
                  onClick={() => {
                    setShowQuickMitraModal(false);
                    setEditingMitraId(null);
                    setMitraDuplicateError('');
                  }}
                  className={styles.btnOutlineDanger}
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={Boolean(mitraDuplicateError)}
                  className={styles.btnPrimaryFull}
                  style={
                    mitraDuplicateError
                      ? { backgroundColor: '#94a3b8', cursor: 'not-allowed' }
                      : undefined
                  }
                >
                  {editingMitraId ? 'Simpan Perubahan' : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL KONFIRMASI LANJUT KE STEP 2 PENAWARAN */}
      {showConfirmStep2 && (
        <div className={styles.modalOverlay}>
          <div className={styles.modalCard} style={{ maxWidth: '440px', textAlign: 'center' }}>
            <h3 className={styles.modalTitle} style={{ marginBottom: '10px' }}>
              Lanjutkan ke Tahap Penawaran?
            </h3>
            <p style={{ fontSize: '13.5px', color: '#64748b', marginBottom: '22px' }}>
              Data Info Peluang (Jumlah TAD: <strong>{praPoForm.jumlahKebutuhan || 0} Orang</strong>, Durasi: <strong>{praPoForm.estimasiPeriode || 0} Bulan</strong>) akan diteruskan ke formulir Penawaran.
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
                  sinkronkanStep1KePenawaran();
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
                      <option key={m.id} value={String(m.id)}>{m.namaMitra}</option>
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