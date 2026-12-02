import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

const parseSafeDate = (val) => {
  if (!val) return new Date();
  const parsed = new Date(val);
  return isNaN(parsed.getTime()) ? new Date() : parsed;
};

// Ambil semua data Mitra
export async function GET() {
  try {
    const data = await prisma.mitra.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('GET Mitra Error:', error);
    return NextResponse.json(
      { error: error.message || 'Gagal memuat data mitra' },
      { status: 500 }
    );
  }
}

// Tambah Mitra Baru
export async function POST(request) {
  try {
    const body = await request.json();

    if (!body.namaMitra || !body.namaMitra.trim()) {
      return NextResponse.json(
        { error: 'Nama Mitra wajib diisi' },
        { status: 400 }
      );
    }

    const created = await prisma.mitra.create({
      data: {
        namaMitra: body.namaMitra.trim(),
        tanggalJoin: parseSafeDate(body.tanggalJoin),
        divisi: body.divisi?.trim() || '-',
        kota: body.kota?.trim() || '-',
        industri: body.industri?.trim() || '-',
        kategoriCommerce: body.kategoriCommerce || 'COMMERCE_1',
        tglMulaiKontrak: parseSafeDate(body.tglMulaiKontrak),
        tglSelesaiKontrak: parseSafeDate(body.tglSelesaiKontrak),
        statusAktif: true,
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST Mitra Error:', error);
    return NextResponse.json(
      { error: error.message || 'Gagal menambah data mitra' },
      { status: 500 }
    );
  }
}

// Edit Data Mitra
export async function PUT(request) {
  try {
    const body = await request.json();
    const updated = await prisma.mitra.update({
      where: { id: Number(body.id) },
      data: {
        namaMitra: body.namaMitra.trim(),
        tanggalJoin: parseSafeDate(body.tanggalJoin),
        divisi: body.divisi?.trim() || '-',
        kota: body.kota?.trim() || '-',
        industri: body.industri?.trim() || '-',
        kategoriCommerce: body.kategoriCommerce || 'COMMERCE_1',
        tglMulaiKontrak: parseSafeDate(body.tglMulaiKontrak),
        tglSelesaiKontrak: parseSafeDate(body.tglSelesaiKontrak),
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT Mitra Error:', error);
    return NextResponse.json(
      { error: error.message || 'Gagal memperbarui data mitra' },
      { status: 500 }
    );
  }
}

// Hapus Data Mitra
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    await prisma.mitra.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE Mitra Error:', error);
    return NextResponse.json(
      { error: error.message || 'Gagal menghapus data mitra' },
      { status: 500 }
    );
  }
}