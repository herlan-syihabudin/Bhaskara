import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

const baseUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  "https://bhaskara-lqtk.vercel.app"
).replace(/\/$/, "");

export const metadata: Metadata = {
  title: "Tentang Perusahaan | PT Bhaskara Buana Mulya",
  description:
    "Profil, perjalanan usaha sejak 2016, pendekatan kerja, dan kesiapan dokumen legalitas PT Bhaskara Buana Mulya di Bekasi.",
  alternates: {
    canonical: `${baseUrl}/about`,
  },
};

const journey = [
  {
    number: "01",
    period: "2016",
    title: "Electrical & Lighting Supply",
    subtitle: "Fondasi Usaha",
    description:
      "Memulai operasional melalui penyediaan lampu dan perlengkapan penerangan untuk kebutuhan pelanggan industri serta komersial.",
  },
  {
    number: "02",
    period: "Tahap 02",
    title: "Electrical Installation",
    subtitle: "Perluasan Layanan",
    description:
      "Mengembangkan cakupan ke pemasangan instalasi elektrikal dan sistem pendukung fasilitas.",
  },
  {
    number: "03",
    period: "Tahap 03",
    title: "Civil Construction",
    subtitle: "Pengembangan Kapabilitas",
    description:
      "Memperluas bidang ke pekerjaan konstruksi sipil serta penyesuaian perizinan usaha yang relevan.",
  },
  {
    number: "04",
    period: "Saat Ini",
    title: "General Contractor & Engineering",
    subtitle: "Arah Operasional",
    description:
      "Berfokus pada pelaksanaan konstruksi dan koordinasi engineering lintas disiplin untuk proyek industri dan komersial.",
  },
] as const;

const principles = [
  {
    number: "01",
    title: "Health, Safety & Environment",
    description:
      "Pengawasan lapangan dan penerapan prosedur K3 disesuaikan dengan risiko area kerja serta ketentuan proyek.",
  },
  {
    number: "02",
    title: "Engineering Coordination",
    description:
      "Sinkronisasi gambar kerja, spesifikasi teknis, jadwal material, dan antarmuka antar-disiplin sebelum eksekusi.",
  },
  {
    number: "03",
    title: "Quality & Workmanship",
    description:
      "Pemeriksaan hasil pekerjaan mengacu pada standar mutu, spesifikasi kontrak, dan checklist serah terima.",
  },
  {
    number: "04",
    title: "Project Accountability",
    description:
      "Alur komunikasi, pelaporan progres, dan tanggung jawab lapangan yang jelas dari mobilisasi hingga handover.",
  },
] as const;

const corporateDocuments = [
  {
    name: "Akta Pendirian dan perubahan perusahaan",
    note: "Legalitas badan usaha",
  },
  {
    name: "Nomor Induk Berusaha (NIB)",
    note: "OSS RBA",
  },
  {
    name: "Nomor Pokok Wajib Pajak (NPWP)",
    note: "Administrasi perpajakan",
  },
  {
    name: "Dokumen perizinan usaha yang relevan",
    note: "Sesuai klasifikasi",
  },
  {
    name: "Sertifikasi badan usaha, apabila berlaku",
    note: "Verifikasi tender",
  },
] as const;

const approach = [
  {
    number: "01",
    title: "Understand",
    description:
      "Membaca lingkup kontrak, kondisi eksisting, dan batasan teknis sejak tahap klarifikasi awal.",
  },
  {
    number: "02",
    title: "Coordinate",
    description:
      "Menyelaraskan jadwal kerja, pengadaan material, vendor, dan subkontraktor di lapangan.",
  },
  {
    number: "03",
    title: "Deliver",
    description:
      "Menyelesaikan pekerjaan sesuai spesifikasi, inspeksi mutu, dan berita acara serah terima.",
  },
] as const;

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-white text-slate-900">
      {/* HERO */}
      <section
        id="about-hero"
        data-hero-theme="dark"
        aria-labelledby="about-hero-heading"
        className="relative isolate overflow-hidden bg-[#0B1320] text-white"
      >
        <div className="absolute inset-0 -z-20">
          <Image
            src="/projects/factory-bekasi/industrial-3.jpg"
            alt="Aktivitas konstruksi dan koordinasi lapangan fasilitas industri PT Bhaskara Buana Mulya"
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-30"
          />
        </div>

        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0B1320] via-[#0B1320]/95 to-[#0B1320]/60"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B1320] via-transparent to-[#0B1320]/25"
        />

        {/* HERO CONTENT */}
        <div className="container-bbm relative pb-14 pt-28 sm:pb-16 sm:pt-32 lg:pb-20 lg:pt-36">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-4">
                <span className="h-px w-10 bg-emerald-400" />
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                  About Bhaskara
                </p>
              </div>

              <h1
                id="about-hero-heading"
                className="mt-6 max-w-5xl text-5xl font-semibold leading-[1.04] tracking-[-0.04em] sm:mt-7 sm:text-6xl lg:text-7xl xl:text-[84px]"
              >
                <span className="block text-white">Built on Experience.</span>
                <span className="block text-white">
                  Driven by <span className="text-emerald-400">Capability.</span>
                </span>
              </h1>

              <p className="mt-7 max-w-2xl text-base leading-8 text-slate-200 sm:mt-8 sm:text-lg sm:leading-9">
                PT Bhaskara Buana Mulya bergerak di bidang konstruksi dan engineering untuk kebutuhan fasilitas industri dan komersial, termasuk pekerjaan sipil, struktur, instalasi MEP, dan interior.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/services"
                  className="inline-flex min-h-12 items-center gap-3 bg-emerald-500 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-slate-950 transition-all duration-300 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>Lihat Layanan</span>
                  <span aria-hidden="true">↗</span>
                </Link>

                <a
                  href="/documents/bbm-company-profile.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-12 items-center gap-3 border border-white/30 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-all duration-300 hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  <span>Company Profile (PDF)</span>
                  <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>

            <div className="border-t border-white/20 pt-7 lg:col-span-4 lg:border-l lg:border-t-0 lg:pb-2 lg:pl-8">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                Corporate Overview
              </p>

              <p className="mt-5 text-2xl font-medium leading-snug tracking-tight text-white sm:text-3xl">
                Satu jalur koordinasi dari perencanaan hingga serah terima.
              </p>

              <p className="mt-4 text-sm leading-7 text-slate-400">
                Kesiapan teknis dan administrasi disusun untuk kebutuhan
                evaluasi vendor, klarifikasi tender, dan eksekusi proyek.
              </p>

              <div className="mt-7 flex items-center gap-3 font-mono text-xs text-white/75">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                <span>Bekasi, Jawa Barat · Indonesia</span>
              </div>
            </div>
          </div>

          {/* COMPANY FACTS */}
          <div className="mt-16 grid border-y border-white/15 sm:mt-20 sm:grid-cols-3">
            <div className="py-7 sm:py-9 sm:pr-8">
              <p className="font-mono text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                2016
              </p>
              <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Year Established
              </p>
            </div>

            <div className="border-t border-white/15 py-7 sm:border-l sm:border-t-0 sm:px-8 sm:py-9">
              <p className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Bekasi
              </p>
              <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Corporate Headquarters
              </p>
            </div>

            <div className="border-t border-white/15 py-7 sm:border-l sm:border-t-0 sm:py-9 sm:pl-8">
              <p className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                Main Contractor
              </p>
              <p className="mt-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Civil · MEP · Interior
              </p>
            </div>
          </div>

          <div className="mt-7 flex items-center justify-between font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-white/50">
            <p>PT Bhaskara Buana Mulya</p>
            <p>Corporate Profile / 01</p>
          </div>
        </div>
      </section>

      {/* WHO WE ARE & HEADQUARTERS */}
      <section
        id="who-we-are"
        aria-labelledby="who-we-are-heading"
        className="container-bbm py-20 sm:py-24 lg:py-28"
      >
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-emerald-600" />
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
                Who We Are
              </p>
            </div>

            <h2
              id="who-we-are-heading"
              className="mt-6 text-4xl font-semibold leading-[1.1] tracking-[-0.03em] text-slate-950 sm:text-5xl"
            >
              Berbasis di Bekasi, Menangani Proyek Industri dan Komersial.
            </h2>

            <div className="mt-8 h-px w-20 bg-emerald-600" />
          </div>

          <div className="lg:col-span-6 lg:col-start-7">
            <p className="text-xl leading-9 tracking-tight text-slate-900 sm:text-2xl sm:leading-10">
              BBM menjalankan peran sebagai pelaksana utama maupun mitra
              disiplin khusus pada pekerjaan sipil, struktur, MEP, interior,
              dan pengadaan perlengkapan proyek.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Setiap pekerjaan dikelola dengan mempertimbangkan kesiapan
              gambar kerja, akses lokasi, kontinuitas operasional fasilitas,
              serta ketepatan jadwal serah terima.
            </p>

            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-4">
              <Link
                href="/services"
                className="group inline-flex items-center gap-3 border-b border-emerald-600 pb-2 text-xs font-semibold text-slate-900 transition-colors hover:text-emerald-700"
              >
                <span>Rincian Layanan</span>
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  ↗
                </span>
              </Link>

              <Link
                href="/projects"
                className="group inline-flex items-center gap-3 border-b border-slate-300 pb-2 text-xs font-semibold text-slate-900 transition-colors hover:border-emerald-600 hover:text-emerald-700"
              >
                <span>Portofolio Proyek</span>
                <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                  ↗
                </span>
              </Link>
            </div>
          </div>
        </div>

        {/* HEADQUARTERS BANNER */}
        <div className="group relative mt-14 aspect-[4/3] overflow-hidden border border-slate-200 bg-slate-200 sm:aspect-[16/7]">
          <Image
            src="/images/bbm-office-building.jpg"
            alt="Gedung kantor PT Bhaskara Buana Mulya di Bekasi"
            fill
            sizes="(max-width: 768px) 100vw, 1200px"
            className="object-cover transition-transform duration-1000 group-hover:scale-[1.025]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1320]/80 via-[#0B1320]/20 to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 flex flex-col justify-between gap-4 sm:bottom-9 sm:left-9 sm:right-9 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                Our Headquarters
              </p>
              <p className="mt-2 text-xl font-semibold tracking-tight text-white sm:text-3xl">
                PT Bhaskara Buana Mulya
              </p>
              <p className="mt-1 text-xs text-white/80">
                Cimuning, Kec. Mustika Jaya, Kota Bekasi, Jawa Barat
              </p>
            </div>

            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-white/75">
              Est. 2016
            </p>
          </div>
        </div>
      </section>

      {/* OUR JOURNEY (SINGLE SOURCE OF TRUTH) */}
      <section
        id="our-journey"
        aria-labelledby="our-journey-heading"
        className="border-y border-slate-200 bg-slate-50"
      >
        <div className="container-bbm py-20 sm:py-24 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-600" />
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
                  Our Journey
                </p>
              </div>

              <h2
                id="our-journey-heading"
                className="mt-6 text-4xl font-semibold leading-[1.1] tracking-[-0.03em] text-slate-950 sm:text-5xl"
              >
                Dari Supply Elektrikal ke Kontraktor &amp; Engineering.
              </h2>

              <p className="mt-6 text-sm leading-8 text-slate-600">
                BBM memulai usaha dari penyediaan lampu, kemudian berkembang ke pekerjaan instalasi elektrikal dan ac serta konstruksi sipil sesuai kebutuhan pelanggan.
              </p>

              <div className="mt-10 border-l-2 border-emerald-600 pl-6">
                <p className="font-mono text-5xl font-semibold tracking-tight text-slate-950">
                  2016
                </p>
                <p className="mt-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  Awal Berdiri
                </p>
              </div>
            </div>

            {/* TIMELINE */}
            <div className="lg:col-span-6 lg:col-start-7">
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="absolute bottom-8 left-[19px] top-8 w-px bg-slate-300"
                />

                {journey.map((item, index) => (
                  <div
                    key={item.number}
                    className={`relative grid grid-cols-[40px_1fr] gap-5 sm:gap-7 ${
                      index === journey.length - 1 ? "" : "pb-11"
                    }`}
                  >
                    <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white">
                      <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    </div>

                    <div className="border-t border-slate-300 pt-2">
                      <div className="flex flex-wrap items-center justify-between gap-3 font-mono text-[10px] font-semibold uppercase tracking-[0.16em]">
                        <span className="text-emerald-700">
                          Phase {item.number}
                        </span>
                        <span className="text-slate-500">{item.period}</span>
                      </div>

                      <p className="mt-4 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                        {item.subtitle}
                      </p>

                      <h3 className="mt-1.5 text-xl font-semibold leading-snug tracking-tight text-slate-950 sm:text-2xl">
                        {item.title}
                      </h3>

                      <p className="mt-3 text-sm leading-8 text-slate-600">
                        {item.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BUSINESS APPROACH */}
      <section
        id="business-approach"
        aria-labelledby="business-approach-heading"
        className="relative overflow-hidden bg-[#0B1320] text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:64px_64px]"
        />

        <div className="container-bbm relative z-10 py-20 sm:py-24 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-5">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-400" />
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                  Our Business Approach
                </p>
              </div>

              <h2
                id="business-approach-heading"
                className="mt-6 text-4xl font-semibold leading-[1.1] tracking-[-0.03em] text-white sm:text-5xl"
              >
                Pendekatan Kerja Berbasis Kebutuhan Kontrak.
              </h2>
            </div>

            <div className="lg:col-span-6 lg:col-start-7">
              <p className="text-xl leading-9 tracking-tight text-slate-200 sm:text-2xl">
                Setiap proyek memiliki lingkup pekerjaan dan target penyelesaian yang berbeda. Karena itu, pembagian tugas, jadwal, dan koordinasi lapangan disesuaikan dengan kebutuhan proyek.
              </p>

              <p className="mt-6 text-sm leading-8 text-slate-400">
                Sebagai Main Contractor, BBM mengelola alur vendor,
                subkontraktor, inspeksi mutu, dan pelaporan progres agar
                eksekusi tetap terukur di lapangan.
              </p>
            </div>
          </div>

          {/* APPROACH PANELS */}
          <div className="mt-14 grid gap-px border border-white/15 bg-white/15 sm:mt-16 sm:grid-cols-3">
            {approach.map((item) => (
              <div
                key={item.number}
                className="flex min-h-[240px] flex-col justify-between bg-[#101C2B] p-7 sm:p-9"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-semibold tabular-nums text-emerald-300">
                    {item.number}
                  </span>
                  <span aria-hidden="true" className="font-mono text-sm text-white/30">
                    0{Number(item.number)}
                  </span>
                </div>

                <div className="mt-10">
                  <h3 className="text-2xl font-semibold tracking-tight text-white">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WORKING PRINCIPLES */}
      <section
        id="working-principles"
        aria-labelledby="working-principles-heading"
        className="bg-slate-50"
      >
        <div className="container-bbm py-20 sm:py-24 lg:py-32">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-600" />
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
                  Our Working Principles
                </p>
              </div>

              <h2
                id="working-principles-heading"
                className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.1] tracking-[-0.03em] text-slate-950 sm:text-5xl"
              >
                Standar Kontrol di Setiap Tahap.
              </h2>
            </div>

            <p className="text-sm leading-8 text-slate-600 lg:col-span-4 lg:col-start-9">
              Empat pegangan operasional yang menjaga kesesuaian hasil
              pekerjaan terhadap spesifikasi dan keselamatan kerja.
            </p>
          </div>

          <div className="mt-14 grid gap-x-12 md:grid-cols-2 lg:mt-16">
            {principles.map((item) => (
              <div
                key={item.number}
                className="group border-t border-slate-300 py-8 sm:py-10"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-semibold tabular-nums text-emerald-700">
                    {item.number}
                  </span>
                  <span className="h-px w-12 bg-slate-300 transition-all duration-300 group-hover:w-20 group-hover:bg-emerald-600" />
                </div>

                <h3 className="mt-6 text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
                  {item.title}
                </h3>

                <p className="mt-3 max-w-lg text-sm leading-8 text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CORPORATE INFORMATION */}
      <section
        id="corporate-information"
        aria-labelledby="corporate-information-heading"
        className="bg-white"
      >
        <div className="container-bbm py-20 sm:py-24 lg:py-32">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-600" />
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
                  Corporate Information
                </p>
              </div>

              <h2
                id="corporate-information-heading"
                className="mt-6 text-4xl font-semibold leading-[1.1] tracking-[-0.03em] text-slate-950 sm:text-5xl"
              >
                Identitas &amp; Kelengkapan Dokumen.
              </h2>
            </div>

            <div className="lg:col-span-7 lg:col-start-6">
              <p className="text-base leading-8 text-slate-700">
                PT Bhaskara Buana Mulya berbentuk Perseroan Terbatas (PT).
                Berkas administrasi dan legalitas disiapkan untuk proses
                prakualifikasi vendor, evaluasi tender, serta verifikasi resmi.
              </p>

              <div className="mt-8 border-y border-slate-300">
                {corporateDocuments.map((doc, index) => (
                  <div
                    key={doc.name}
                    className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-300 py-4.5 last:border-b-0"
                  >
                    <div className="flex items-center gap-5">
                      <span className="font-mono text-[11px] font-semibold tabular-nums text-emerald-700">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <p className="text-sm font-medium text-slate-800">
                        {doc.name}
                      </p>
                    </div>

                    <span className="font-mono text-[11px] text-slate-500">
                      {doc.note}
                    </span>
                  </div>
                ))}
              </div>

              <p className="mt-6 text-xs leading-7 text-slate-500">
                Penyerahan salinan dokumen mengikuti kebutuhan verifikasi dan
                ketentuan kerja sama yang berlaku.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CLOSING CTA */}
      <section
        id="about-cta"
        aria-labelledby="about-cta-heading"
        className="relative isolate overflow-hidden border-t border-emerald-500/25 bg-[#0B1320] text-white"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:64px_64px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-emerald-400 via-emerald-500/70 to-transparent"
        />

        <div className="container-bbm relative z-10 py-20 sm:py-24 lg:py-28">
          <div className="grid gap-10 border border-white/10 bg-slate-950/60 p-7 sm:p-10 lg:grid-cols-12 lg:items-end lg:p-12">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-400" />
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                  Working Together
                </p>
              </div>

              <h2
                id="about-cta-heading"
                className="mt-6 max-w-4xl text-4xl font-semibold leading-[1.08] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl"
              >
                Mulai Diskusi Teknis
                <span className="block text-emerald-400">
                  untuk Proyek Berikutnya.
                </span>
              </h2>

              <p className="mt-6 max-w-2xl text-sm leading-8 text-slate-300 sm:text-base">
                Hubungi PT Bhaskara Buana Mulya untuk klarifikasi lingkup,
                kebutuhan dokumen prakualifikasi, atau jadwal survei lokasi.
              </p>
            </div>

            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link
                href="/contact"
                className="group inline-flex min-h-14 items-center justify-center gap-3 border border-white bg-white px-7 py-4 text-sm font-semibold text-slate-950 transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400 hover:bg-emerald-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950"
              >
                <span>Konsultasikan Proyek</span>
                <span
                  aria-hidden="true"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
