import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';

const globalForPrisma = global;
const prisma = globalForPrisma.prisma || new PrismaClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

// Ambil semua data Sales Pipeline beserta nama Mitranya
export async function GET() {
  try {
    const data = await prisma.salesPipeline.findMany({
      include: { mitra: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('GET Pipeline Error:', error);
    return NextResponse.json({ error: 'Gagal memuat data pipeline' }, { status: 500 });
  }
}

// Tambah Peluang Sales Baru
export async function POST(request) {
  try {
    const body = await request.json();
    const created = await prisma.salesPipeline.create({
      data: {
        judulPeluang: body.judulPeluang,
        tahapan: body.tahapan,
        kategoriCommerce: body.kategoriCommerce || 'COMMERCE_1',
        estimasiNilai: Number(body.estimasiNilai) || 0,
        mitraId: body.mitraId ? Number(body.mitraId) : null,
      },
      include: { mitra: true },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST Pipeline Error:', error);
    return NextResponse.json({ error: 'Gagal menambah data pipeline' }, { status: 500 });
  }
}

// Edit Peluang Sales
export async function PUT(request) {
  try {
    const body = await request.json();
    const updated = await prisma.salesPipeline.update({
      where: { id: Number(body.id) },
      data: {
        judulPeluang: body.judulPeluang,
        tahapan: body.tahapan,
        kategoriCommerce: body.kategoriCommerce,
        estimasiNilai: Number(body.estimasiNilai) || 0,
        mitraId: body.mitraId ? Number(body.mitraId) : null,
      },
      include: { mitra: true },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT Pipeline Error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui data pipeline' }, { status: 500 });
  }
}

// Hapus Peluang Sales
export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    await prisma.salesPipeline.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE Pipeline Error:', error);
    return NextResponse.json({ error: 'Gagal menghapus data pipeline' }, { status: 500 });
  }
}