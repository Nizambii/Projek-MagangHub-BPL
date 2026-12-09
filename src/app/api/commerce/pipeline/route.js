import { NextResponse } from 'next/server';
import * as prismaModule from '@/lib/prisma';
import { PrismaClient } from '@prisma/client';

const prisma =
  prismaModule.prisma ||
  prismaModule.default ||
  globalThis.prisma ||
  new PrismaClient();

export async function GET() {
  try {
    const data = await prisma.salesPipeline.findMany({
      include: { mitra: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('GET /api/commerce/pipeline error:', error);
    return NextResponse.json(
      { message: 'Gagal memuat data Pra PO', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();

    const totalCount = await prisma.salesPipeline.count();
    const generatedNomor =
      body.nomorDokumen ||
      `PRA-PO/${new Date().getFullYear()}/${String(totalCount + 1).padStart(3, '0')}`;

    const penawaranString =
      typeof body.penawaranJson === 'string'
        ? body.penawaranJson
        : body.penawaranJson
        ? JSON.stringify(body.penawaranJson)
        : null;

    const created = await prisma.salesPipeline.create({
      data: {
        nomorDokumen: generatedNomor,
        judulPeluang: body.judulPeluang || 'Peluang Proyek Baru',
        tahapan: body.tahapan || 'INFO_PELUANG',
        statusFunnel: body.statusFunnel || 'ON_PROGRESS',
        funnelType: body.funnelType || null,
        kategoriCommerce: body.kategoriCommerce || 'COMMERCE_1',
        layanan: body.layanan || null,
        industri: body.industri || null,
        namaSales: body.namaSales || null,
        sumberInfo: body.sumberInfo || null,
        estimasiPeriode: body.estimasiPeriode || null,
        potensi: body.potensi || 'Tinggi',
        progresPersen: Number(body.progresPersen) || 25,
        tglMulai: body.tglMulai ? new Date(body.tglMulai) : null,
        tglSelesai: body.tglSelesai ? new Date(body.tglSelesai) : null,
        estimasiNilai: Number(body.estimasiNilai) || 0,
        penawaranJson: penawaranString,
        deskripsiProgres: body.deskripsiProgres || null,
        mitraId: body.mitraId ? Number(body.mitraId) : null,
      },
      include: { mitra: true },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/commerce/pipeline error:', error);
    return NextResponse.json(
      { message: error.message || 'Gagal menyimpan data Pra PO' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ message: 'ID Pra PO wajib disertakan' }, { status: 400 });
    }

    const penawaranString =
      typeof body.penawaranJson === 'string'
        ? body.penawaranJson
        : body.penawaranJson
        ? JSON.stringify(body.penawaranJson)
        : null;

    const updated = await prisma.salesPipeline.update({
      where: { id: Number(body.id) },
      data: {
        judulPeluang: body.judulPeluang,
        tahapan: body.tahapan,
        statusFunnel: body.statusFunnel,
        funnelType: body.funnelType || null,
        kategoriCommerce: body.kategoriCommerce,
        layanan: body.layanan || null,
        industri: body.industri || null,
        namaSales: body.namaSales || null,
        sumberInfo: body.sumberInfo || null,
        estimasiPeriode: body.estimasiPeriode || null,
        potensi: body.potensi || null,
        progresPersen: Number(body.progresPersen) || 25,
        tglMulai: body.tglMulai ? new Date(body.tglMulai) : null,
        tglSelesai: body.tglSelesai ? new Date(body.tglSelesai) : null,
        estimasiNilai: Number(body.estimasiNilai) || 0,
        penawaranJson: penawaranString,
        deskripsiProgres: body.deskripsiProgres || null,
        mitraId: body.mitraId ? Number(body.mitraId) : null,
      },
      include: { mitra: true },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT /api/commerce/pipeline error:', error);
    return NextResponse.json(
      { message: error.message || 'Gagal memperbarui data Pra PO' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ message: 'ID tidak ditemukan' }, { status: 400 });
    }

    await prisma.salesPipeline.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/commerce/pipeline error:', error);
    return NextResponse.json(
      { message: error.message || 'Gagal menghapus data Pra PO' },
      { status: 500 }
    );
  }
}