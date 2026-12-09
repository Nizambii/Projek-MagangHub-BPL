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
    const data = await prisma.kompetitor.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    console.error('GET /api/commerce/kompetitor error:', error);
    return NextResponse.json(
      { message: 'Gagal memuat data kompetitor', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const created = await prisma.kompetitor.create({
      data: {
        namaMitra: body.namaMitra,
        brand: body.brand,
        kota: body.kota || '',
        layanan: body.layanan || '',
        website: body.website || null,
        catatan: body.catatan || null,
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('POST /api/commerce/kompetitor error:', error);
    return NextResponse.json(
      { message: error.message || 'Gagal menyimpan data kompetitor' },
      { status: 500 }
    );
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    if (!body.id) {
      return NextResponse.json({ message: 'ID Kompetitor wajib disertakan' }, { status: 400 });
    }

    const updated = await prisma.kompetitor.update({
      where: { id: Number(body.id) },
      data: {
        namaMitra: body.namaMitra,
        brand: body.brand,
        kota: body.kota || '',
        layanan: body.layanan || '',
        website: body.website || null,
        catatan: body.catatan || null,
      },
    });
    return NextResponse.json(updated);
  } catch (error) {
    console.error('PUT /api/commerce/kompetitor error:', error);
    return NextResponse.json(
      { message: error.message || 'Gagal memperbarui data kompetitor' },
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

    await prisma.kompetitor.delete({
      where: { id: Number(id) },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('DELETE /api/commerce/kompetitor error:', error);
    return NextResponse.json(
      { message: error.message || 'Gagal menghapus data kompetitor' },
      { status: 500 }
    );
  }
}