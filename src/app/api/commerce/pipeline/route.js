import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const data = await prisma.salesPipeline.findMany({
      include: { mitra: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('GET Pipeline Error:', error);
    return NextResponse.json({ error: 'Gagal memuat data Pra PO' }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const count = await prisma.salesPipeline.count();
    const autoDoc =
      body.nomorDokumen ||
      `PRA-PO/${new Date().getFullYear()}/${String(count + 1).padStart(3, '0')}`;

    const created = await prisma.salesPipeline.create({
      data: {
        nomorDokumen: autoDoc,
        judulPeluang: body.judulPeluang,
        tahapan: body.tahapan || 'INFO_PELUANG',
        statusFunnel: body.statusFunnel || 'ON_PROGRESS',
        kategoriCommerce: body.kategoriCommerce || 'COMMERCE_1',
        layanan: body.layanan || '',
        industri: body.industri || '',
        namaSales: body.namaSales || '',
        sumberInfo: body.sumberInfo || '',
        estimasiPeriode: body.estimasiPeriode || '',
        potensi: body.potensi || 'Tinggi',
        progresPersen: Number(body.progresPersen) || 25,
        tglMulai: body.tglMulai ? new Date(body.tglMulai) : null,
        tglSelesai: body.tglSelesai ? new Date(body.tglSelesai) : null,
        estimasiNilai: Number(body.estimasiNilai) || 0,
        penawaranJson: body.penawaranJson ? JSON.stringify(body.penawaranJson) : null,
        deskripsiProgres: body.deskripsiProgres || '',
        mitraId: body.mitraId ? Number(body.mitraId) : null,
      },
      include: { mitra: true },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST Pipeline Error:', error);
    return NextResponse.json({ error: 'Gagal menambah data Pra PO' }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const updated = await prisma.salesPipeline.update({
      where: { id: Number(body.id) },
      data: {
        judulPeluang: body.judulPeluang,
        tahapan: body.tahapan,
        statusFunnel: body.statusFunnel || 'ON_PROGRESS',
        kategoriCommerce: body.kategoriCommerce,
        layanan: body.layanan || '',
        industri: body.industri || '',
        namaSales: body.namaSales || '',
        potensi: body.potensi || 'Tinggi',
        progresPersen: Number(body.progresPersen) || 25,
        tglMulai: body.tglMulai ? new Date(body.tglMulai) : null,
        tglSelesai: body.tglSelesai ? new Date(body.tglSelesai) : null,
        estimasiNilai: Number(body.estimasiNilai) || 0,
        penawaranJson: body.penawaranJson ? JSON.stringify(body.penawaranJson) : undefined,
        deskripsiProgres: body.deskripsiProgres || '',
        mitraId: body.mitraId ? Number(body.mitraId) : null,
      },
      include: { mitra: true },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT Pipeline Error:', error);
    return NextResponse.json({ error: 'Gagal memperbarui data Pra PO' }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    await prisma.salesPipeline.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE Pipeline Error:', error);
    return NextResponse.json({ error: 'Gagal menghapus data Pra PO' }, { status: 500 });
  }
}