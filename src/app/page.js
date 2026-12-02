"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import styles from "./page.module.css";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Gagal masuk ke akun.");
        setLoading(false);
        return;
      }

      router.push("/dashboard");
    } catch (err) {
      setError("Tidak dapat terhubung ke server.");
      setLoading(false);
    }
  };

  return (
    <main className={styles.container}>
      {/* Bagian Kiri: Ilustrasi & Teks */}
      <section className={styles.leftPanel}>
        <Image
          src="/login-bg.jpeg"
          alt="Tim Bahtera Pesat Lintasbuana"
          fill
          priority
          className={styles.bgImage}
        />
        <div className={styles.gradientOverlay} />

        <div className={styles.leftContent}>
          <div className={styles.indicators}>
            <span className={`${styles.dot} ${styles.dotActive}`} />
            <span className={styles.dot} />
            <span className={styles.dot} />
          </div>

          <h1 className={styles.heroTitle}>
            Sistem Manajemen Terpadu <br />
            Bahtera Pesat Lintasbuana
          </h1>
          <p className={styles.heroSubtitle}>
            Kelola seluruh Modul Operasional, SDM, dan Finansial dalam satu
            platform terpusat yang dirancang untuk meningkatkan produktivitas
            dan efisiensi bisnis
          </p>
        </div>
      </section>

      {/* Bagian Kanan: Form Login */}
      <section className={styles.rightPanel}>
        <div className={styles.formWrapper}>
          {/* Logo Perusahaan */}
          <div className={styles.logoContainer}>
            <Image
              src="/logo-bpl.png"
              alt="Logo Bahtera Pesat Lintasbuana"
              width={180}
              height={52}
              style={{ objectFit: "contain" }}
              priority
            />
          </div>

          {/* Header Form */}
          <div className={styles.formHeader}>
            <h2 className={styles.title}>Masuk ke Akun Kamu</h2>
            <p className={styles.subtitle}>
              Selamat datang kembali! Silakan masukkan detail Kamu.
            </p>
          </div>

          {/* Alert Pesan Error */}
          {error && (
            <div
              style={{
                backgroundColor: "#fee2e2",
                color: "#b91c1c",
                padding: "12px 16px",
                borderRadius: "8px",
                fontSize: "13px",
                marginBottom: "18px",
                border: "1px solid #fecaca",
              }}
            >
              {error}
            </div>
          )}

          {/* Form Input */}
          <form onSubmit={handleSubmit} className={styles.form}>
            <div className={styles.inputGroup}>
              <label htmlFor="email" className={styles.label}>
                Email
              </label>
              <input
                id="email"
                type="email"
                placeholder="Masukkan Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={styles.input}
                required
              />
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="password" className={styles.label}>
                Kata Sandi
              </label>
              <div className={styles.passwordWrapper}>
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Masukkan Kata Sandi"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={styles.inputPassword}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className={styles.eyeButton}
                  aria-label="Tampilkan atau sembunyikan kata sandi"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Ingat Saya & Lupa Kata Sandi */}
            <div className={styles.optionsRow}>
              <label className={styles.checkboxLabel}>
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className={styles.checkbox}
                />
                <span>Ingat Saya!</span>
              </label>

              <a href="#" className={styles.forgotLink}>
                Lupa Kata Sandi?
              </a>
            </div>

            {/* Tombol Masuk */}
            <button
              type="submit"
              disabled={loading}
              className={styles.submitButton}
            >
              {loading ? "Memproses..." : "Masuk"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}