// ============================================================================
// FILE: src/app/api/commerce/kontrak-kerja/route.js
// DESKRIPSI: API utama untuk mengambil data Kontrak Kerja, menarik data referensi
//            dari SalesPipeline & Mitra, serta menyimpan Kontrak Kerja baru.
// ============================================================================

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // <-- Menggunakan Named Import { prisma }

// --- [FUNGSI 1: GET_KONTRAK_DAN_REFERENSI] ---
// Kegunaan: Mengambil seluruh daftar kontrak kerja beserta relasi Mitra & SalesPipeline,
//            sekaligus menyediakan daftar data Sales (DATA_PO) yang belum jadi kontrak
//            serta daftar Mitra aktif untuk pilihan dropdown di form.
// Dipanggil saat: Halaman Kontrak Kerja pertama kali dibuka atau setelah simpan/hapus data.
export async function GET() {
  try {
    // 1. Ambil semua data kontrak kerja yang sudah tersimpan
    const daftarKontrak = await prisma.kontrakKerja.findMany({
      include: {
        mitra: {
          select: { id: true, namaMitra: true, divisi: true },
        },
        salesPipeline: {
          select: { id: true, judulPeluang: true, tahapan: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // 2. Ambil data dari SalesPipeline yang sudah tahap DATA_PO & BELUM punya kontrakKerja
    //    (Agar otomatis muncul sebagai pilihan "Tarik dari Data Sales")
    const salesSiapKontrak = await prisma.salesPipeline.findMany({
      where: {
        tahapan: "DATA_PO",
        kontrakKerja: null, // Filter anti-duplikasi: hanya yang belum dikonversi
      },
      include: {
        mitra: {
          select: { id: true, namaMitra: true },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    // 3. Ambil daftar Mitra aktif untuk dropdown pilihan Mitra (jika input manual)
    const daftarMitra = await prisma.mitra.findMany({
      where: { statusAktif: true },
      select: { id: true, namaMitra: true, kategoriCommerce: true },
      orderBy: { namaMitra: "asc" },
    });

    return NextResponse.json(
      {
        success: true,
        data: daftarKontrak,
        salesSiapKontrak,
        daftarMitra,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[ERROR GET /api/kontrak-kerja]:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memuat data kontrak kerja", error: error.message },
      { status: 500 }
    );
  }
}

// --- [FUNGSI 2: CREATE_KONTRAK_KERJA] ---
// Kegunaan: Membuat dan menyimpan record Kontrak Kerja baru ke database, sekaligus
//            menghitung otomatis nilai Margin (nilaiProyek - biayaCOGS).
// Dipanggil saat: User menekan tombol "Simpan Kontrak Kerja" pada form input.
export async function POST(request) {
  try {
    const body = await request.json();

    // Validasi input wajib
    if (!body.nomorPO || !body.namaPO || !body.mitraId || !body.tglMulai || !body.tglSelesai) {
      return NextResponse.json(
        { success: false, message: "Nomor PO, Nama PO, Mitra, dan Tanggal Kontrak wajib diisi!" },
        { status: 400 }
      );
    }

    // Cek apakah Nomor PO sudah pernah terdaftar agar tidak error unique constraint
    const poExist = await prisma.kontrakKerja.findUnique({
      where: { nomorPO: body.nomorPO.trim() },
    });

    if (poExist) {
      return NextResponse.json(
        { success: false, message: `Nomor PO "${body.nomorPO}" sudah terdaftar di sistem!` },
        { status: 400 }
      );
    }

    // Kalkulasi otomatis nilai finansial dan margin bersih
    const nilaiProyek = parseFloat(body.nilaiProyek) || 0;
    const biayaCOGS = parseFloat(body.biayaCOGS) || 0;
    const marginOtomatis = nilaiProyek - biayaCOGS;

    // Simpan ke tabel KontrakKerja
    const kontrakBaru = await prisma.kontrakKerja.create({
      data: {
        nomorPO: body.nomorPO.trim(),
        namaPO: body.namaPO.trim(),
        jenisKontrak: body.jenisKontrak || "Proyek Baru",
        kategoriCommerce: body.kategoriCommerce || "COMMERCE_1",
        tglMulai: new Date(body.tglMulai),
        tglSelesai: new Date(body.tglSelesai),
        jumlahTAD: parseInt(body.jumlahTAD, 10) || 0,
        nilaiProyek: nilaiProyek,
        biayaCOGS: biayaCOGS,
        margin: marginOtomatis,
        mitraId: parseInt(body.mitraId, 10),
        // Hubungkan ke SalesPipeline jika kontrak ini ditarik dari data Sales
        salesPipelineId: body.salesPipelineId ? parseInt(body.salesPipelineId, 10) : null,
      },
      include: {
        mitra: true,
        salesPipeline: true,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Kontrak kerja berhasil dibuat!",
        data: kontrakBaru,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[ERROR POST /api/kontrak-kerja]:", error);
    return NextResponse.json(
      { success: false, message: "Terjadi kesalahan saat menyimpan kontrak", error: error.message },
      { status: 500 }
    );
  }
}