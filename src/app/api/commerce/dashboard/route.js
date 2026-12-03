// ============================================================================
// FILE: src/app/api/commerce/dashboard/route.js
// DESKRIPSI: API analitik untuk halaman Commerce Dashboard.
//            Menghitung KPI utama beserta metrik rasio & persentase nyata
//            dari database (TAD, Mitra, Pendapatan, Margin, dan Status Kontrak).
// ============================================================================

import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// --- [FUNGSI UTAMA: GET_COMMERCE_DASHBOARD] ---
// Kegunaan: Mengambil dan mengagregasi seluruh data KPI, Funnel, Top 5 Mitra,
//            Ringkasan Kategori, dan Tabel Monitoring untuk Commerce Dashboard.
// Dipanggil saat: Halaman /commerce/dashboard dibuka atau filter kategori diubah.
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const kategori = searchParams.get('kategori') || 'ALL';

    const whereKategori =
      kategori !== 'ALL' ? { kategoriCommerce: kategori } : {};

    // 1. Ambil data Mitra
    const mitraList = await prisma.mitra.findMany({
      where: whereKategori,
      orderBy: { tanggalJoin: 'desc' },
    });

    // 2. Ambil data Kontrak Kerja beserta nama Mitranya
    const kontrakList = await prisma.kontrakKerja.findMany({
      where: whereKategori,
      include: { mitra: true },
      orderBy: { nilaiProyek: 'desc' },
    });

    // 3. Ambil data Sales Pipeline (Tahapan Funnel)
    const pipelineList = await prisma.salesPipeline.findMany({
      where: whereKategori,
    });

    // 4. Ambil data Laporan Profitabilitas Bulanan
    const profitabilitasList = await prisma.profitabilitasBulanan.findMany({
      where: kategori !== 'ALL' ? { mitra: { kategoriCommerce: kategori } } : {},
      include: { mitra: true },
    });

    // --- [KALKULASI KPI UTAMA & INDIKATOR DINAMIS] ---
    const totalKontrakAktif = kontrakList.length;
    const totalTAD = kontrakList.reduce((sum, item) => sum + item.jumlahTAD, 0);
    const totalSemuaMitra = mitraList.length;
    const totalMitraAktif = mitraList.filter((m) => m.statusAktif).length;
    const totalPendapatan = kontrakList.reduce(
      (sum, item) => sum + item.nilaiProyek,
      0
    );
    const totalMargin = kontrakList.reduce((sum, item) => sum + item.margin, 0);

    // Hitung rasio & persentase nyata dari data saat ini
    const rataRataTADPerKontrak =
      totalKontrakAktif > 0
        ? Number((totalTAD / totalKontrakAktif).toFixed(1))
        : 0;

    const persentaseMitraAktif =
      totalSemuaMitra > 0
        ? Math.round((totalMitraAktif / totalSemuaMitra) * 100)
        : 0;

    const persentaseMargin =
      totalPendapatan > 0
        ? Number(((totalMargin / totalPendapatan) * 100).toFixed(1))
        : 0;

    // Cek kontrak yang akan berakhir dalam 60 hari ke depan
    const now = new Date();
    const sixtyDaysLater = new Date();
    sixtyDaysLater.setDate(now.getDate() + 60);

    const kontrakSegeraBerakhir = kontrakList.filter((k) => {
      const end = new Date(k.tglSelesai);
      return end >= now && end <= sixtyDaysLater;
    });

    // --- [KALKULASI TAHAPAN FUNNEL] ---
    const funnelCounts = {
      INFO_PELUANG: pipelineList.filter((p) => p.tahapan === 'INFO_PELUANG').length,
      PENAWARAN: pipelineList.filter((p) => p.tahapan === 'PENAWARAN').length,
      NEGOSIASI: pipelineList.filter((p) => p.tahapan === 'NEGOSIASI').length,
      MENUNGGU_PERSETUJUAN: pipelineList.filter(
        (p) => p.tahapan === 'MENUNGGU_PERSETUJUAN'
      ).length,
      DATA_PO: pipelineList.filter((p) => p.tahapan === 'DATA_PO').length,
      total: pipelineList.length,
    };

    // --- [TOP 5 PENDAPATAN & MARGIN MITRA] ---
    const top5Pendapatan = [...kontrakList]
      .sort((a, b) => b.nilaiProyek - a.nilaiProyek)
      .slice(0, 5)
      .map((k) => ({
        namaMitra: k.mitra.namaMitra,
        nilai: k.nilaiProyek,
      }));

    const top5Margin = [...kontrakList]
      .sort((a, b) => b.margin - a.margin)
      .slice(0, 5)
      .map((k) => ({
        namaMitra: k.mitra.namaMitra,
        nilai: k.margin,
      }));

    // --- [PENDAPATAN & TAD PER KATEGORI COMMERCE (I, II, III)] ---
    const allKontrak = await prisma.kontrakKerja.findMany();
    const kategoriSummary = {
      COMMERCE_1: {
        pendapatan: allKontrak
          .filter((k) => k.kategoriCommerce === 'COMMERCE_1')
          .reduce((s, k) => s + k.nilaiProyek, 0),
        tad: allKontrak
          .filter((k) => k.kategoriCommerce === 'COMMERCE_1')
          .reduce((s, k) => s + k.jumlahTAD, 0),
      },
      COMMERCE_2: {
        pendapatan: allKontrak
          .filter((k) => k.kategoriCommerce === 'COMMERCE_2')
          .reduce((s, k) => s + k.nilaiProyek, 0),
        tad: allKontrak
          .filter((k) => k.kategoriCommerce === 'COMMERCE_2')
          .reduce((s, k) => s + k.jumlahTAD, 0),
      },
      COMMERCE_3: {
        pendapatan: allKontrak
          .filter((k) => k.kategoriCommerce === 'COMMERCE_3')
          .reduce((s, k) => s + k.nilaiProyek, 0),
        tad: allKontrak
          .filter((k) => k.kategoriCommerce === 'COMMERCE_3')
          .reduce((s, k) => s + k.jumlahTAD, 0),
      },
    };

    return NextResponse.json({
      kpi: {
        totalKontrakAktif,
        totalTAD,
        rataRataTADPerKontrak,
        totalSemuaMitra,
        totalMitraAktif,
        persentaseMitraAktif,
        totalPendapatan,
        totalMargin,
        persentaseMargin,
        kontrakSegeraBerakhirCount: kontrakSegeraBerakhir.length,
      },
      funnel: funnelCounts,
      top5Pendapatan,
      top5Margin,
      kategoriSummary,
      mitraTerbaru: mitraList.slice(0, 5),
      kontrakAkanBerakhir: kontrakSegeraBerakhir.slice(0, 5),
      marginPerProyek: kontrakList.slice(0, 5),
      profitabilitas: profitabilitasList,
    });
  } catch (error) {
    console.error('Error API Commerce Dashboard:', error);
    return NextResponse.json(
      { error: 'Gagal mengambil data dashboard commerce' },
      { status: 500 }
    );
  }
}