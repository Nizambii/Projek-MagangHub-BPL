import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const data = await prisma.salesKendala.findMany({
      include: { mitra: true },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const body = await request.json();
    const created = await prisma.salesKendala.create({
      data: {
        nomorPO: body.nomorPO || '-',
        judulKondisi: body.judulKondisi,
        deskripsiKondisi: body.deskripsiKondisi || '',
        kategoriCommerce: body.kategoriCommerce || 'COMMERCE_1',
        permasalahan: body.permasalahan || '',
        lampiranCount: Number(body.lampiranCount) || 1,
        potensi: body.potensi || 'Sedang',
        progresPersen: Number(body.progresPersen) || 50,
        keputusan: body.keputusan || 'BELUM_ADA_SOLUSI',
        status: 'KENDALA',
        mitraId: body.mitraId ? Number(body.mitraId) : null,
      },
      include: { mitra: true },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const updated = await prisma.salesKendala.update({
      where: { id: Number(body.id) },
      data: {
        nomorPO: body.nomorPO || '-',
        judulKondisi: body.judulKondisi,
        deskripsiKondisi: body.deskripsiKondisi || '',
        kategoriCommerce: body.kategoriCommerce || 'COMMERCE_1',
        permasalahan: body.permasalahan || '',
        potensi: body.potensi || 'Sedang',
        progresPersen: Number(body.progresPersen) || 50,
        keputusan: body.keputusan || 'BELUM_ADA_SOLUSI',
        mitraId: body.mitraId ? Number(body.mitraId) : null,
      },
      include: { mitra: true },
    });
    return NextResponse.json(updated);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = Number(searchParams.get('id'));
    await prisma.salesKendala.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}