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
    const data = await prisma.mitra.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('GET /api/commerce/mitra error:', error);
    return NextResponse.json(
      { message: 'Gagal memuat data mitra', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const totalCount = await prisma.mitra.count();
    const nomorMitra =
      body.nomorMitra ||
      `MTR-${new Date().getFullYear()}-${String(totalCount + 1).padStart(3, '0')}`;

    const created = await prisma.mitra.create({
      data: {
        nomorMitra,
        namaMitra: body.namaMitra,
        inisial: body.inisial || null,
        tanggalJoin: body.tanggalJoin ? new Date(body.tanggalJoin) : new Date(),
        divisi: body.provinsi || body.divisi || 'DKI Jakarta',
        kota: body.kota || '',
        provinsi: body.provinsi || body.divisi || null,
        alamat: body.alamat || null,
        noNpwp: body.noNpwp || null,
        industri: body.industri || 'Besar',
        kategoriCommerce: body.kategoriCommerce || 'COMMERCE_1',
        tipeMitra: body.tipeMitra || 'MITRA',
        kelengkapanData: true,
        statusMitra: body.statusMitra || 'AKTIF',
        picNama: body.picNama || null,
        picJabatan: body.picJabatan || null,
        picPhone: body.picPhone || null,
        picEmail: body.picEmail || null,
        tglMulaiKontrak: body.tglMulaiKontrak ? new Date(body.tglMulaiKontrak) : new Date(),
        tglSelesaiKontrak: body.tglSelesaiKontrak ? new Date(body.tglSelesaiKontrak) : new Date(),
        statusAktif: (body.statusMitra || 'AKTIF') === 'AKTIF',
      },
    });

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/commerce/mitra error:', error);
    return NextResponse.json(
      { message: error.message || 'Gagal menyimpan data mitra' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ message: 'ID Mitra wajib disertakan' }, { status: 400 });
    }

    const updated = await prisma.mitra.update({
      where: { id: Number(body.id) },
      data: {
        namaMitra: body.namaMitra,
        inisial: body.inisial || null,
        divisi: body.provinsi || body.divisi || 'DKI Jakarta',
        kota: body.kota || '',
        provinsi: body.provinsi || body.divisi || null,
        alamat: body.alamat || null,
        noNpwp: body.noNpwp || null,
        industri: body.industri || 'Besar',
        kategoriCommerce: body.kategoriCommerce || 'COMMERCE_1',
        tipeMitra: body.tipeMitra || 'MITRA',
        statusMitra: body.statusMitra || 'AKTIF',
        picNama: body.picNama || null,
        picJabatan: body.picJabatan || null,
        picPhone: body.picPhone || null,
        picEmail: body.picEmail || null,
        statusAktif: (body.statusMitra || 'AKTIF') === 'AKTIF',
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT /api/commerce/mitra error:', error);
    return NextResponse.json(
      { message: error.message || 'Gagal memperbarui data mitra' },
      { status: 500 }
    );
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return NextResponse.json({ message: 'ID Mitra wajib disertakan' }, { status: 400 });
    }

    await prisma.mitra.delete({
      where: { id: Number(id) },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/commerce/mitra error:', error);
    return NextResponse.json(
      { message: error.message || 'Gagal menghapus data mitra' },
      { status: 500 }
    );
  }
}