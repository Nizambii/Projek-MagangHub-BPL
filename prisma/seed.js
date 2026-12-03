// ============================================================================
// FILE: prisma/seed.js
// DESKRIPSI: Inisialisasi akun login Admin default tanpa menghapus data bisnis
// ============================================================================

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcryptjs");

const prisma = new PrismaClient();

// --- [FUNGSI UTAMA: SEED_ADMIN_USER] ---
// Kegunaan: Membuat atau memperbarui akun admin@bpl.co.id dengan password baru
async function main() {
  const hashedPassword = await bcrypt.hash("admin123654", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@bpl.co.id" },
    update: {
      password: hashedPassword,
    },
    create: {
      name: "Admin BPL",
      email: "admin@bpl.co.id",
      password: hashedPassword,
      role: "ADMIN",
    },
  });

  console.log("Akun login berhasil diperbarui:", admin.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });