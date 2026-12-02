const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

async function main() {
  // 1. Pastikan Akun Login Admin Tetap Ada
  const hashedPassword = await bcrypt.hash("admin123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@bpl.co.id" },
    update: {},
    create: {
      name: "Admin BPL",
      email: "admin@bpl.co.id",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  // 2. Kosongkan seluruh data sampel modul Commerce
  await prisma.profitabilitasBulanan.deleteMany();
  await prisma.kontrakKerja.deleteMany();
  await prisma.salesPipeline.deleteMany();
  await prisma.mitra.deleteMany();

  console.log("Akun login aman:", admin.email);
  console.log("Seluruh data Modul Commerce berhasil dikosongkan!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });