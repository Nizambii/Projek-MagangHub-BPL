'use client';

import React, { useEffect, useState } from 'react';
import styles from '../pages/CommerceSales.module.css';

const API_WILAYAH_BASE = 'https://www.emsifa.com/api-wilayah-indonesia/api';

const EMPTY_FORM = {
  jenisPerusahaan: '',
  namaMitra: '',
  skalaUsaha: '',
  alamat: '',
  provinsi: '',
  kota: '',
  kecamatan: '',
  kelurahan: '',
  email: '',
  noNpwp: '',
  pic: '',
  nomorHandphone: '',
  jabatan: '',
  tipeMitra: 'MITRA',
  statusMitra: 'AKTIF',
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

const normalisasiNama = (nama = '') =>
  nama.toLowerCase().replace(/\./g, '').replace(/\s+/g, ' ').trim();

const toDateInput = () => new Date().toISOString().split('T')[0];

export default function ModalMitra({
  isOpen,
  onClose,
  editingMitra = null,
  mitraList = [],
  defaultKategoriCommerce = 'COMMERCE_1',
  defaultTglMulai = '',
  defaultTglSelesai = '',
  onSaved,
}) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [duplicateError, setDuplicateError] = useState('');
  const [saving, setSaving] = useState(false);

  const [provinsiList, setProvinsiList] = useState([]);
  const [kotaList, setKotaList] = useState([]);
  const [kecamatanList, setKecamatanList] = useState([]);
  const [kelurahanList, setKelurahanList] = useState([]);
  const [loadingWilayah, setLoadingWilayah] = useState({
    provinsi: false,
    kota: false,
    kecamatan: false,
    kelurahan: false,
  });

  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    const loadWilayahAwal = async () => {
      setLoadingWilayah((p) => ({ ...p, provinsi: true }));
      try {
        const res = await fetch(`${API_WILAYAH_BASE}/provinces.json`);
        const provData = await res.json();
        if (!active) return;
        setProvinsiList(Array.isArray(provData) ? provData : []);

        if (editingMitra) {
          const { jenis, nama } = pisahJenisDanNama(editingMitra.namaMitra || '');
          const provName = editingMitra.provinsi || editingMitra.divisi || '';
          const kotaName = editingMitra.kota || '';
          const kecName = editingMitra.kecamatan || '';
          const kelName = editingMitra.kelurahan || '';

          setForm({
            jenisPerusahaan: jenis,
            namaMitra: nama,
            skalaUsaha: ['Besar', 'Menengah', 'Kecil'].includes(editingMitra.industri)
              ? editingMitra.industri
              : '',
            alamat: editingMitra.alamat || '',
            provinsi: provName,
            kota: kotaName,
            kecamatan: kecName,
            kelurahan: kelName,
            email: editingMitra.picEmail || '',
            noNpwp: editingMitra.noNpwp || '',
            pic: editingMitra.picNama || '',
            nomorHandphone: editingMitra.picPhone || '',
            jabatan: editingMitra.picJabatan || '',
            tipeMitra: editingMitra.tipeMitra || 'MITRA',
            statusMitra: editingMitra.statusMitra || 'AKTIF',
          });

          const foundProv = provData.find(
            (p) => p.name.toLowerCase() === provName.toLowerCase()
          );
          if (foundProv) {
            const resKota = await fetch(`${API_WILAYAH_BASE}/regencies/${foundProv.id}.json`);
            const kData = await resKota.json();
            if (!active) return;
            setKotaList(Array.isArray(kData) ? kData : []);

            const foundKota = kData.find(
              (k) => k.name.toLowerCase() === kotaName.toLowerCase()
            );
            if (foundKota) {
              const resKec = await fetch(`${API_WILAYAH_BASE}/districts/${foundKota.id}.json`);
              const kecData = await resKec.json();
              if (!active) return;
              setKecamatanList(Array.isArray(kecData) ? kecData : []);

              const foundKec = kecData.find(
                (kc) => kc.name.toLowerCase() === kecName.toLowerCase()
              );
              if (foundKec) {
                const resKel = await fetch(`${API_WILAYAH_BASE}/villages/${foundKec.id}.json`);
                const kelData = await resKel.json();
                if (!active) return;
                setKelurahanList(Array.isArray(kelData) ? kelData : []);
              }
            }
          }
        } else {
          setForm(EMPTY_FORM);
          setKotaList([]);
          setKecamatanList([]);
          setKelurahanList([]);
        }
      } catch (err) {
        console.error('Gagal memuat data wilayah:', err);
      } finally {
        if (active) setLoadingWilayah((p) => ({ ...p, provinsi: false }));
      }
    };

    setDuplicateError('');
    loadWilayahAwal();
    return () => {
      active = false;
    };
  }, [isOpen, editingMitra]);

  if (!isOpen) return null;

  const cekDuplikat = (jenis, namaInput) => {
    const clean = namaInput.trim();
    if (!clean) return '';
    const prefix = jenis || 'PT';
    const fullTarget = normalisasiNama(`${prefix} ${clean}`);
    const shortTarget = normalisasiNama(clean);

    const dup = mitraList.find((m) => {
      if (editingMitra && String(m.id) === String(editingMitra.id)) return false;
      const mFull = normalisasiNama(m.namaMitra || '');
      const mShort = normalisasiNama(pisahJenisDanNama(m.namaMitra || '').nama);
      return mFull === fullTarget || mShort === shortTarget;
    });

    return dup ? `Perusahaan "${dup.namaMitra}" sudah terdaftar!` : '';
  };

  const handleProvinsiChange = async (provName) => {
    setForm((prev) => ({
      ...prev,
      provinsi: provName,
      kota: '',
      kecamatan: '',
      kelurahan: '',
    }));
    setKotaList([]);
    setKecamatanList([]);
    setKelurahanList([]);

    const provObj = provinsiList.find((p) => p.name === provName);
    if (!provObj) return;

    setLoadingWilayah((p) => ({ ...p, kota: true }));
    try {
      const res = await fetch(`${API_WILAYAH_BASE}/regencies/${provObj.id}.json`);
      const data = await res.json();
      setKotaList(Array.isArray(data) ? data : []);
    } finally {
      setLoadingWilayah((p) => ({ ...p, kota: false }));
    }
  };

  const handleKotaChange = async (kotaName) => {
    setForm((prev) => ({
      ...prev,
      kota: kotaName,
      kecamatan: '',
      kelurahan: '',
    }));
    setKecamatanList([]);
    setKelurahanList([]);

    const kotaObj = kotaList.find((k) => k.name === kotaName);
    if (!kotaObj) return;

    setLoadingWilayah((p) => ({ ...p, kecamatan: true }));
    try {
      const res = await fetch(`${API_WILAYAH_BASE}/districts/${kotaObj.id}.json`);
      const data = await res.json();
      setKecamatanList(Array.isArray(data) ? data : []);
    } finally {
      setLoadingWilayah((p) => ({ ...p, kecamatan: false }));
    }
  };

  const handleKecamatanChange = async (kecName) => {
    setForm((prev) => ({
      ...prev,
      kecamatan: kecName,
      kelurahan: '',
    }));
    setKelurahanList([]);

    const kecObj = kecamatanList.find((kc) => kc.name === kecName);
    if (!kecObj) return;

    setLoadingWilayah((p) => ({ ...p, kelurahan: true }));
    try {
      const res = await fetch(`${API_WILAYAH_BASE}/villages/${kecObj.id}.json`);
      const data = await res.json();
      setKelurahanList(Array.isArray(data) ? data : []);
    } finally {
      setLoadingWilayah((p) => ({ ...p, kelurahan: false }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errDup = cekDuplikat(form.jenisPerusahaan, form.namaMitra);
    if (errDup) {
      setDuplicateError(errDup);
      return;
    }

    setSaving(true);
    try {
      const isEdit = Boolean(editingMitra?.id);
      const prefix = form.jenisPerusahaan || 'PT';
      const namaLengkap = `${prefix} ${form.namaMitra.trim()}`.trim();
      const inisialBaru = buatInisial(namaLengkap);

      const payload = {
        ...(isEdit ? { id: editingMitra.id } : {}),
        namaMitra: namaLengkap,
        inisial: inisialBaru,
        tanggalJoin: toDateInput(),
        divisi: form.provinsi || 'DKI Jakarta',
        provinsi: form.provinsi || '',
        kota: form.kota || '',
        kecamatan: form.kecamatan || '',
        kelurahan: form.kelurahan || '',
        alamat: form.alamat || '',
        noNpwp: form.noNpwp || '',
        picNama: form.pic || '',
        picJabatan: form.jabatan || '',
        picPhone: form.nomorHandphone || '',
        picEmail: form.email || '',
        industri: form.skalaUsaha || 'Besar',
        kategoriCommerce: defaultKategoriCommerce || 'COMMERCE_1',
        tipeMitra: form.tipeMitra || 'MITRA',
        statusMitra: form.statusMitra || 'AKTIF',
        tglMulaiKontrak: defaultTglMulai || toDateInput(),
        tglSelesaiKontrak: defaultTglSelesai || toDateInput(),
      };

      const res = await fetch('/api/commerce/mitra', {
        method: isEdit ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        const saved = await res.json();
        onSaved({ ...payload, ...saved }, isEdit);
        onClose();
      } else {
        const errJson = await res.json().catch(() => ({}));
        alert(`Gagal menyimpan data mitra: ${errJson.message || res.statusText}`);
      }
    } finally {
      setSaving(false);
    }
  };

  // Pisahkan Kota dan Kabupaten sesuai provinsi yang dipilih
  const daftarKotaSaja = kotaList.filter((item) =>
    item.name.toUpperCase().startsWith('KOTA ')
  );
  const daftarKabupatenSaja = kotaList.filter((item) =>
    item.name.toUpperCase().startsWith('KABUPATEN ')
  );

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalCardLarge}>
        <div style={{ marginBottom: '20px' }}>
          <h3 className={styles.modalTitle} style={{ fontSize: '20px' }}>
            {editingMitra ? 'Edit Data Mitra' : 'Tambah Mitra Baru'}
          </h3>
          <p style={{ fontSize: '13px', color: '#64748b', marginTop: '4px' }}>
            {editingMitra
              ? 'Perbarui informasi mitra dan detail wilayah administrasi'
              : 'Masukkan informasi mitra baru beserta alamat lengkap'}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          <div className={styles.formGrid3}>
            <div>
              <label className={styles.formLabel}>
                Jenis Perusahaan <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <select
                required
                value={form.jenisPerusahaan}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm({ ...form, jenisPerusahaan: val });
                  setDuplicateError(cekDuplikat(val, form.namaMitra));
                }}
                className={`${styles.formSelect} ${!form.jenisPerusahaan ? styles.selectPlaceholder : ''}`}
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
                value={form.namaMitra}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm({ ...form, namaMitra: val });
                  setDuplicateError(cekDuplikat(form.jenisPerusahaan, val));
                }}
                className={styles.formInput}
                style={duplicateError ? { borderColor: '#ef4444' } : undefined}
              />
              {duplicateError && (
                <div style={{ color: '#ef4444', fontSize: '12px', fontWeight: 600, marginTop: '4px' }}>
                  {duplicateError}
                </div>
              )}
            </div>

            <div>
              <label className={styles.formLabel}>
                Skala Usaha <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <select
                required
                value={form.skalaUsaha}
                onChange={(e) => setForm({ ...form, skalaUsaha: e.target.value })}
                className={`${styles.formSelect} ${!form.skalaUsaha ? styles.selectPlaceholder : ''}`}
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
                placeholder="Jl. / Gedung / No. / RT-RW"
                value={form.alamat}
                onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                className={styles.formInput}
              />
            </div>

            <div>
              <label className={styles.formLabel}>
                Provinsi <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <select
                required
                disabled={loadingWilayah.provinsi}
                value={form.provinsi}
                onChange={(e) => handleProvinsiChange(e.target.value)}
                className={`${styles.formSelect} ${!form.provinsi ? styles.selectPlaceholder : ''}`}
              >
                <option value="" disabled>
                  {loadingWilayah.provinsi ? 'Memuat Provinsi...' : 'Pilih Provinsi'}
                </option>
                {provinsiList.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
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
                disabled={!form.provinsi || loadingWilayah.kota}
                value={form.kota}
                onChange={(e) => handleKotaChange(e.target.value)}
                className={`${styles.formSelect} ${!form.kota ? styles.selectPlaceholder : ''}`}
              >
                <option value="" disabled>
                  {loadingWilayah.kota
                    ? 'Memuat Kota/Kabupaten...'
                    : form.provinsi
                    ? 'Pilih Kota / Kabupaten'
                    : 'Pilih Provinsi Terlebih Dahulu'}
                </option>

                {daftarKotaSaja.length > 0 && (
                  <optgroup label="── KOTA ──">
                    {daftarKotaSaja.map((k) => (
                      <option key={k.id} value={k.name}>
                        {k.name}
                      </option>
                    ))}
                  </optgroup>
                )}

                {daftarKabupatenSaja.length > 0 && (
                  <optgroup label="── KABUPATEN ──">
                    {daftarKabupatenSaja.map((k) => (
                      <option key={k.id} value={k.name}>
                        {k.name}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </div>

            <div>
              <label className={styles.formLabel}>
                Kecamatan <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <select
                required
                disabled={!form.kota || loadingWilayah.kecamatan}
                value={form.kecamatan}
                onChange={(e) => handleKecamatanChange(e.target.value)}
                className={`${styles.formSelect} ${!form.kecamatan ? styles.selectPlaceholder : ''}`}
              >
                <option value="" disabled>
                  {loadingWilayah.kecamatan
                    ? 'Memuat Kecamatan...'
                    : form.kota
                    ? 'Pilih Kecamatan'
                    : 'Pilih Kota/Kabupaten Terlebih Dahulu'}
                </option>
                {kecamatanList.map((kc) => (
                  <option key={kc.id} value={kc.name}>
                    {kc.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={styles.formLabel}>
                Kelurahan / Desa <span style={{ color: '#ef4444' }}>*</span>
              </label>
              <select
                required
                disabled={!form.kecamatan || loadingWilayah.kelurahan}
                value={form.kelurahan}
                onChange={(e) => setForm({ ...form, kelurahan: e.target.value })}
                className={`${styles.formSelect} ${!form.kelurahan ? styles.selectPlaceholder : ''}`}
              >
                <option value="" disabled>
                  {loadingWilayah.kelurahan
                    ? 'Memuat Kelurahan/Desa...'
                    : form.kecamatan
                    ? 'Pilih Kelurahan / Desa'
                    : 'Pilih Kecamatan Terlebih Dahulu'}
                </option>
                {kelurahanList.map((kl) => (
                  <option key={kl.id} value={kl.name}>
                    {kl.name}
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
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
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
                value={form.noNpwp}
                onChange={(e) => setForm({ ...form, noNpwp: e.target.value })}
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
                value={form.pic}
                onChange={(e) => setForm({ ...form, pic: e.target.value })}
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
                value={form.nomorHandphone}
                onChange={(e) => setForm({ ...form, nomorHandphone: e.target.value })}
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
                value={form.jabatan}
                onChange={(e) => setForm({ ...form, jabatan: e.target.value })}
                className={styles.formInput}
              />
            </div>
          </div>

          <div className={styles.modalFooterSplit}>
            <button type="button" onClick={onClose} className={styles.btnOutlineDanger}>
              Batal
            </button>
            <button
              type="submit"
              disabled={saving || Boolean(duplicateError)}
              className={styles.btnPrimaryFull}
            >
              {saving ? 'Menyimpan...' : editingMitra ? 'Simpan Perubahan' : 'Simpan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}