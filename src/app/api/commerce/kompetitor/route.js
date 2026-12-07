import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const data = await prisma.kompetitor.findMany({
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
    const created = await prisma.kompetitor.create({
      data: {
        namaMitra: body.namaMitra,
        brand: body.brand,
        kota: body.kota || '',
        layanan: body.layanan || '',
        website: body.website || '',
        catatan: body.catatan || '',
      },
    });
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function PUT(request) {
  try {
    const body = await request.json();
    const updated = await prisma.kompetitor.update({
      where: { id: Number(body.id) },
      data: {
        namaMitra: body.namaMitra,
        brand: body.brand,
        kota: body.kota || '',
        layanan: body.layanan || '',
        website: body.website || '',
        catatan: body.catatan || '',
      },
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
    await prisma.kompetitor.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}