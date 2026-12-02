// ============================================================================
// FILE: src/app/api/commerce/kontrak-kerja/[id]/route.js
// DESKRIPSI: API untuk mengedit (PUT) dan menghapus (DELETE) satu Kontrak Kerja
//            berdasarkan parameter ID di URL.
// ============================================================================

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // <-- Menggunakan Named Import { prisma }

// --- [FUNGSI 1: UPDATE_KONTRAK_KERJA] ---
// Kegunaan: Memperbarui detail data kontrak kerja yang sudah ada dan menghitung ulang margin.
// Dipanggil saat: User menyimpan perubahan pada modal/form Edit Kontrak Kerja.
export async function PUT(request, { params }) {
  try {
    const id = parseInt(params.id, 10);
    const body = await request.json();

    if (isNaN(id)) {
      return NextResponse.json({ success: false, message: "ID kontrak tidak valid" }, { status: 400 });
    }

    const nilaiProyek = parseFloat(body.nilaiProyek) || 0;
    const biayaCOGS = parseFloat(body.biayaCOGS) || 0;
    const marginOtomatis = nilaiProyek - biayaCOGS;

    const kontrakUpdated = await prisma.kontrakKerja.update({
      where: { id },
      data: {
        nomorPO: body.nomorPO.trim(),
        namaPO: body.namaPO.trim(),
        jenisKontrak: body.jenisKontrak,
        kategoriCommerce: body.kategoriCommerce,
        tglMulai: new Date(body.tglMulai),
        tglSelesai: new Date(body.tglSelesai),
        jumlahTAD: parseInt(body.jumlahTAD, 10) || 0,
        nilaiProyek: nilaiProyek,
        biayaCOGS: biayaCOGS,
        margin: marginOtomatis,
        mitraId: parseInt(body.mitraId, 10),
      },
      include: {
        mitra: true,
        salesPipeline: true,
      },
    });

    return NextResponse.json(
      { success: true, message: "Data kontrak berhasil diperbarui", data: kontrakUpdated },
      { status: 200 }
    );
  } catch (error) {
    console.error("[ERROR PUT /api/kontrak-kerja/[id]]:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memperbarui data kontrak", error: error.message },
      { status: 500 }
    );
  }
}

// --- [FUNGSI 2: DELETE_KONTRAK_KERJA] ---
// Kegunaan: Menghapus data kontrak kerja dari database.
// Catatan: Jika kontrak ini berasal dari SalesPipeline, relasinya otomatis terlepas (SetNull)
//          sehingga data Sales tersebut bisa ditarik ulang jika diperlukan.
// Dipanggil saat: User menekan tombol "Hapus" pada baris tabel Kontrak Kerja.
export async function DELETE(request, { params }) {
  try {
    const id = parseInt(params.id, 10);

    if (isNaN(id)) {
      return NextResponse.json({ success: false, message: "ID kontrak tidak valid" }, { status: 400 });
    }

    await prisma.kontrakKerja.delete({
      where: { id },
    });

    return NextResponse.json(
      { success: true, message: "Kontrak kerja berhasil dihapus" },
      { status: 200 }
    );
  } catch (error) {
    console.error("[ERROR DELETE /api/kontrak-kerja/[id]]:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menghapus kontrak kerja", error: error.message },
      { status: 500 }
    );
  }
}