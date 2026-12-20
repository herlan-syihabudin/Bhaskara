
import Image from "next/image";
import Link from "next/link";

const journey = [
  {
    number: "01",
    period: "2016",
    title: "Electrical & Lighting Supply",
    subtitle: "Business Foundation",
    description:
      "PT Bhaskara Buana Mulya memulai kegiatan usahanya melalui penyediaan lampu dan kebutuhan penerangan untuk mendukung kebutuhan pelanggan.",
  },
  {
    number: "02",
    period: "Business Development",
    title: "Electrical Installation",
    subtitle: "Expanding Services",
    description:
      "Seiring berkembangnya kebutuhan pelanggan, BBM memperluas kegiatan usaha ke pekerjaan pemasangan lampu dan berbagai pekerjaan elektrikal lainnya.",
  },
  {
    number: "03",
    period: "Business Expansion",
    title: "Civil Construction",
    subtitle: "Expanding Capabilities",
    description:
      "Meningkatnya kebutuhan pekerjaan konstruksi mendorong perusahaan memperluas lingkup usaha ke bidang sipil serta melengkapi perizinan usaha yang relevan.",
  },
  {
    number: "04",
    period: "Current Direction",
    title: "General Contractor & Engineering",
    subtitle: "Construction & Engineering",
    description:
      "BBM mengembangkan kegiatan usahanya dengan fokus pada konstruksi dan engineering, mendukung kebutuhan proyek industri dan komersial melalui koordinasi berbagai disiplin pekerjaan.",
  },
];

const principles = [
  {
    number: "01",
    title: "Health, Safety & Environment",
    description:
      "Memperhatikan keselamatan dan lingkungan kerja melalui koordinasi, pengawasan lapangan, serta penerapan prosedur keselamatan sesuai kebutuhan dan ketentuan proyek.",
  },
  {
    number: "02",
    title: "Engineering Coordination",
    description:
      "Memperhatikan keterkaitan aspek teknis, gambar kerja, spesifikasi, kebutuhan material, dan koordinasi antarbidang dalam pelaksanaan pekerjaan.",
  },
  {
    number: "03",
    title: "Quality & Workmanship",
    description:
      "Mengutamakan kesesuaian hasil pekerjaan dengan spesifikasi, persyaratan teknis, dan standar mutu yang ditetapkan dalam lingkup proyek.",
  },
  {
    number: "04",
    title: "Project Accountability",
    description:
      "Menjaga komunikasi, koordinasi, dan pemantauan pekerjaan agar setiap tahapan pelaksanaan dapat dikelola secara terarah dan bertanggung jawab.",
  },
];

const corporateDocuments = [
  "Akta Pendirian dan perubahan perusahaan",
  "Nomor Induk Berusaha (NIB)",
  "Nomor Pokok Wajib Pajak (NPWP)",
  "Dokumen perizinan usaha yang relevan",
  "Sertifikasi badan usaha, apabila berlaku",
];

const approach = [
  {
    number: "01",
    title: "Understand",
    description:
      "Memahami kebutuhan, persyaratan teknis, dan karakteristik setiap proyek.",
  },
  {
    number: "02",
    title: "Coordinate",
    description:
      "Mengoordinasikan berbagai pihak, kebutuhan sumber daya, dan lingkup pekerjaan.",
  },
  {
    number: "03",
    title: "Deliver",
    description:
      "Mendukung pelaksanaan pekerjaan sesuai persyaratan dan kesepakatan proyek.",
  },
];

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-white text-slate-900">

      {/* HERO */}
      <section className="relative isolate overflow-hidden bg-[#101c2b] text-white">

        <div className="absolute inset-0 -z-20">
          <Image
            src="/projects/factory-bekasi/industrial-3.jpg"
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-30"
          />
        </div>

        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#101c2b] via-[#101c2b]/95 to-[#101c2b]/55" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#101c2b] via-transparent to-[#101c2b]/20" />

        {/* HERO CONTENT */}
        <div className="container-bbm relative pb-14 pt-10 sm:pb-16 sm:pt-12 lg:pb-20 lg:pt-14">

          <div className="grid gap-12 lg:grid-cols-12 lg:items-end lg:gap-10">

            <div className="lg:col-span-8">

              <div className="flex items-center gap-4">
                <span className="h-px w-10 bg-emerald-400" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                  About Bhaskara
                </p>
              </div>

              <h1 className="mt-6 max-w-5xl text-5xl font-semibold leading-[1.04] tracking-[-0.045em] sm:mt-7 sm:text-6xl lg:text-7xl xl:text-[88px]">
                Built on
                <span className="block text-white/80">
                  Experience.
                </span>
                <span className="block">
                  Driven by
                  <span className="text-emerald-400"> Capability.</span>
                </span>
              </h1>

              <p className="mt-7 max-w-2xl text-base leading-8 text-slate-300 sm:mt-8 sm:text-lg sm:leading-9">
                PT Bhaskara Buana Mulya is an Indonesian General
                Contractor & Engineering company supporting
                industrial and commercial development through
                coordinated construction, engineering, and
                project execution.
              </p>

              <p className="mt-4 max-w-2xl text-sm leading-8 text-slate-400">
                Berbasis di Bekasi, Jawa Barat, BBM berkembang
                melalui perjalanan usaha sejak 2016, dari
                penyediaan kebutuhan penerangan hingga
                pengembangan kegiatan konstruksi dan engineering
                untuk memenuhi kebutuhan proyek pelanggan.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">

                <Link
                  href="/capabilities"
                  className="inline-flex items-center gap-4 bg-emerald-500 px-7 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-slate-950 transition-all duration-300 hover:bg-emerald-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  Explore Capabilities
                  <span aria-hidden="true">↗</span>
                </Link>

                <a
                  href="/documents/bbm-company-profile.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-3 border border-white/30 px-7 py-4 text-xs font-semibold uppercase tracking-[0.12em] text-white transition-all duration-300 hover:border-white hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
                >
                  Company Profile
                  <span aria-hidden="true">↗</span>
                </a>

              </div>

            </div>

            <div className="border-t border-white/20 pt-7 lg:col-span-4 lg:border-l lg:border-t-0 lg:pb-2 lg:pl-8">

              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                Corporate Overview
              </p>

              <p className="mt-5 text-2xl font-medium leading-snug tracking-tight text-white sm:text-3xl">
                Building capability through experience and execution.
              </p>

              <p className="mt-5 text-sm leading-7 text-slate-400">
                A business journey shaped by customer requirements,
                technical development, and expanding construction
                capabilities.
              </p>

              <div className="mt-8 flex items-center gap-3 text-xs font-medium text-white/70">
                <span className="h-2 w-2 rounded-full bg-emerald-400" />
                Bekasi, West Java, Indonesia
              </div>

            </div>

          </div>

          {/* COMPANY FACTS */}
          <div className="mt-16 grid border-y border-white/20 sm:mt-20 sm:grid-cols-3">

            <div className="py-7 sm:pr-8 sm:py-9">
              <p className="text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                2016
              </p>
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Year Established
              </p>
            </div>

            <div className="border-t border-white/20 py-7 sm:border-l sm:border-t-0 sm:px-8 sm:py-9">
              <p className="text-3xl font-semibold tracking-tight text-white sm:text-4xl">
                Bekasi
              </p>
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Corporate Headquarters
              </p>
            </div>

            <div className="border-t border-white/20 py-7 sm:border-l sm:border-t-0 sm:pl-8 sm:py-9">
              <p className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                General Contractor
              </p>
              <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                Engineering & Construction
              </p>
            </div>

          </div>

          <div className="mt-7 flex items-center justify-between">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/50">
              PT Bhaskara Buana Mulya
            </p>
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/50">
              Corporate Profile / 01
            </p>
          </div>

        </div>
      </section>

      {/* CORPORATE HEADQUARTERS */}
      <section className="container-bbm py-16 sm:py-20 lg:py-24">

        <div className="grid gap-8 lg:grid-cols-12 lg:items-end">

          <div className="lg:col-span-5">

            <div className="flex items-center gap-3">
              <span className="h-px w-8 bg-emerald-600" />
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-600">
                Our Headquarters
              </p>
            </div>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              Rooted in Bekasi.
              <span className="block text-slate-400">
                Moving Forward.
              </span>
            </h2>

          </div>

          <p className="max-w-xl text-sm leading-8 text-slate-600 lg:col-span-6 lg:col-start-7">
            Beroperasi dari Bekasi, Jawa Barat, PT Bhaskara
            Buana Mulya mengembangkan kegiatan usaha untuk
            mendukung kebutuhan konstruksi dan engineering
            bagi pelanggan industri maupun komersial.
          </p>

        </div>

        <div className="group relative mt-10 aspect-[4/3] overflow-hidden bg-slate-200 sm:mt-14 sm:aspect-[16/7]">

          <Image
            src="/images/bbm-office-building.jpg"
            alt="Gedung kantor PT Bhaskara Buana Mulya di Bekasi"
            fill
            sizes="(max-width: 768px) 100vw, 1200px"
            className="object-cover transition-transform duration-1000 group-hover:scale-[1.025]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

          <div className="absolute bottom-6 left-6 right-6 flex flex-col justify-between gap-5 sm:bottom-10 sm:left-10 sm:right-10 sm:flex-row sm:items-end">

            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                Corporate Headquarters
              </p>
              <p className="mt-3 text-xl font-semibold tracking-tight text-white sm:text-3xl">
                PT Bhaskara Buana Mulya
              </p>
              <p className="mt-2 text-xs text-white/75">
                Bekasi, West Java, Indonesia
              </p>
            </div>

            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/70">
              Established 2016
            </p>

          </div>

        </div>

      </section>

      {/* WHO WE ARE */}
      <section className="border-y border-slate-300 bg-slate-50">

        <div className="container-bbm py-20 sm:py-24 lg:py-32">

          <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">

            <div className="lg:col-span-5">

              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-600" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-600">
                  Who We Are
                </p>
              </div>

              <h2 className="mt-6 text-4xl font-semibold leading-[1.12] tracking-[-0.035em] text-slate-950 sm:text-5xl">
                A Company Built Through Experience.
              </h2>

              <p className="mt-7 max-w-sm text-sm leading-8 text-slate-500">
                Growing through business development,
                customer requirements, and expanding
                construction capabilities.
              </p>

              <div className="mt-10 h-px w-20 bg-emerald-600" />

            </div>

            <div className="lg:col-span-6 lg:col-start-7">

              <p className="text-xl leading-9 tracking-tight text-slate-800 sm:text-2xl sm:leading-10">
                PT Bhaskara Buana Mulya merupakan perusahaan
                General Contractor & Engineering yang
                berkembang melalui pengalaman usaha dan
                kebutuhan pelaksanaan proyek.
              </p>

              <p className="mt-7 text-sm leading-8 text-slate-600">
                Sejak memulai kegiatan usaha pada 2016,
                perusahaan telah melalui proses pengembangan
                dari penyediaan kebutuhan penerangan,
                pekerjaan instalasi elektrikal, hingga
                perluasan lingkup kegiatan ke bidang
                konstruksi sipil.
              </p>

              <p className="mt-6 text-sm leading-8 text-slate-600">
                Perkembangan tersebut membentuk arah
                perusahaan saat ini dalam mendukung kebutuhan
                konstruksi dan engineering untuk fasilitas
                industri maupun komersial. BBM mengedepankan
                koordinasi pekerjaan, pemahaman teknis, serta
                pengelolaan pelaksanaan sesuai lingkup dan
                kebutuhan setiap proyek.
              </p>

              <div className="mt-10 flex flex-wrap gap-x-8 gap-y-5">

                <Link
                  href="/capabilities"
                  className="group inline-flex items-center gap-3 border-b border-emerald-600 pb-2 text-xs font-semibold text-slate-900 transition-colors hover:text-emerald-600"
                >
                  Explore Our Capabilities
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">↗</span>
                </Link>

                <Link
                  href="/industries"
                  className="group inline-flex items-center gap-3 border-b border-slate-300 pb-2 text-xs font-semibold text-slate-900 transition-colors hover:border-emerald-600 hover:text-emerald-600"
                >
                  Industries We Serve
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">↗</span>
                </Link>

              </div>

            </div>

          </div>

          {/* SUPPORTING VISUAL */}
          <div className="mt-16 grid gap-0 lg:mt-24 lg:grid-cols-12">

            <div className="relative aspect-[5/4] overflow-hidden bg-slate-200 sm:aspect-[16/9] lg:col-span-7 lg:aspect-auto lg:min-h-[420px]">

              <Image
                src="/projects/factory-bekasi/industrial-3.jpg"
                alt="Lingkungan proyek konstruksi industri"
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover transition-transform duration-700 hover:scale-[1.02]"
              />

            </div>

            <div className="flex flex-col justify-between bg-[#142538] p-8 text-white sm:p-10 lg:col-span-5 lg:p-12">

              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-400" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                  Our Development
                </p>
              </div>

              <div className="mt-12">

                <p className="text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                  Growing with
                  <span className="block text-slate-400">
                    evolving project needs.
                  </span>
                </p>

                <p className="mt-6 text-sm leading-8 text-slate-300">
                  Perjalanan perusahaan mencerminkan
                  pengembangan kegiatan usaha untuk
                  menyesuaikan diri dengan kebutuhan
                  pelanggan dan karakteristik pekerjaan
                  konstruksi yang terus berkembang.
                </p>

              </div>

              <div className="mt-12 border-t border-white/20 pt-5">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/50">
                  Experience / Development / Execution
                </p>
              </div>

            </div>

          </div>

        </div>

      </section>

      {/* OUR JOURNEY */}
      <section className="bg-white">

        <div className="container-bbm py-20 sm:py-24 lg:py-32">

          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

            <div className="lg:col-span-5">

              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-600" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-600">
                  Our Journey
                </p>
              </div>

              <h2 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-[-0.035em] text-slate-950 sm:text-5xl">
                From Electrical Supply to Construction & Engineering.
              </h2>

              <p className="mt-7 text-sm leading-8 text-slate-600">
                Perjalanan BBM dimulai dari penyediaan
                kebutuhan penerangan dan berkembang
                mengikuti kebutuhan pelanggan terhadap
                layanan instalasi serta pekerjaan
                konstruksi yang lebih luas.
              </p>

              <p className="mt-5 text-sm leading-8 text-slate-600">
                Setiap tahap menjadi bagian dari proses
                pengembangan usaha dan kapabilitas
                perusahaan dalam mendukung kebutuhan
                proyek industri dan komersial.
              </p>

              <div className="mt-12 border-l-2 border-emerald-600 pl-6">

                <p className="text-5xl font-semibold tracking-tight text-slate-950">
                  2016
                </p>

                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                  The Beginning of Our Journey
                </p>

              </div>

            </div>

            {/* TIMELINE */}
            <div className="lg:col-span-6 lg:col-start-7">

              <div className="relative">

                <div className="absolute bottom-8 left-[19px] top-8 w-px bg-slate-200" />

                {journey.map((item, index) => (

                  <div
                    key={item.number}
                    className={`relative grid grid-cols-[40px_1fr] gap-5 sm:gap-7 ${
                      index === journey.length - 1 ? "" : "pb-12"
                    }`}
                  >

                    <div className="relative z-10 flex h-10 w-10 items-center justify-center rounded-full border border-slate-300 bg-white transition-colors duration-300 hover:border-emerald-600">
                      <span className="h-2 w-2 rounded-full bg-emerald-600" />
                    </div>

                    <div className="border-t border-slate-200 pt-1">

                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-emerald-600">
                          Phase {item.number}
                        </span>

                        <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                          {item.period}
                        </span>

                      </div>

                      <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                        {item.subtitle}
                      </p>

                      <h3 className="mt-2 text-xl font-semibold leading-snug tracking-tight text-slate-950 sm:text-2xl">
                        {item.title}
                      </h3>

                      <p className="mt-4 text-sm leading-8 text-slate-600">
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
      <section className="overflow-hidden bg-[#101c2b] text-white">

        <div className="container-bbm py-20 sm:py-24 lg:py-32">

          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

            <div className="lg:col-span-5">

              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-400" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                  Our Business Approach
                </p>
              </div>

              <h2 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-[-0.035em] text-white sm:text-5xl">
                Understanding Projects Beyond Construction.
              </h2>

            </div>

            <div className="lg:col-span-6 lg:col-start-7">

              <p className="text-xl leading-9 tracking-tight text-slate-200 sm:text-2xl">
                Setiap proyek memiliki kebutuhan,
                karakteristik, dan tantangan yang berbeda.
                Memahami kebutuhan tersebut menjadi bagian
                penting dalam menentukan pendekatan
                pelaksanaan pekerjaan.
              </p>

              <p className="mt-7 text-sm leading-8 text-slate-400">
                BBM memperhatikan keterkaitan antara kebutuhan
                klien, lingkup pekerjaan, persyaratan teknis,
                pengadaan sumber daya, serta koordinasi
                pelaksanaan di lapangan.
              </p>

              <p className="mt-5 text-sm leading-8 text-slate-400">
                Sebagai Main Contractor, pendekatan pengelolaan
                proyek disesuaikan dengan kompleksitas,
                persyaratan kontrak, dan kebutuhan masing-masing
                pekerjaan. Koordinasi dengan tenaga kerja,
                vendor, dan subcontractor menjadi bagian
                dari pengelolaan pelaksanaan sesuai lingkup
                proyek.
              </p>

            </div>

          </div>

          {/* APPROACH PANELS */}
          <div className="mt-16 grid gap-px border border-white/20 bg-white/20 sm:mt-20 sm:grid-cols-3">

            {approach.map((item) => (

              <div
                key={item.number}
                className="group flex min-h-[250px] flex-col justify-between bg-[#142538] p-7 transition-colors duration-300 hover:bg-[#1a3147] sm:p-9"
              >

                <div className="flex items-center justify-between">

                  <span className="text-xs font-semibold tabular-nums text-emerald-300">
                    {item.number}
                  </span>

                  <span className="text-2xl text-white/25 transition-all duration-300 group-hover:translate-x-1 group-hover:text-emerald-300">
                    ↗
                  </span>

                </div>

                <div className="mt-12">

                  <h3 className="text-2xl font-semibold tracking-tight text-white">
                    {item.title}
                  </h3>

                  <p className="mt-4 text-sm leading-7 text-slate-400">
                    {item.description}
                  </p>

                </div>

              </div>

            ))}

          </div>

          <div className="mt-9 flex flex-wrap gap-x-8 gap-y-5">

            <Link
              href="/capabilities"
              className="group inline-flex items-center gap-3 border-b border-emerald-400 pb-2 text-xs font-semibold text-white transition-colors hover:text-emerald-300"
            >
              Explore Our Capabilities
              <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">↗</span>
            </Link>

            <Link
              href="/industries"
              className="group inline-flex items-center gap-3 border-b border-white/30 pb-2 text-xs font-semibold text-white transition-colors hover:border-emerald-400 hover:text-emerald-300"
            >
              Explore Industries
              <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">↗</span>
            </Link>

          </div>

        </div>

      </section>

      {/* WORKING PRINCIPLES */}
      <section className="bg-slate-50">

        <div className="container-bbm py-20 sm:py-24 lg:py-32">

          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-7">

              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-600" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-600">
                  Our Working Principles
                </p>
              </div>

              <h2 className="mt-6 max-w-2xl text-4xl font-semibold leading-[1.1] tracking-[-0.035em] text-slate-950 sm:text-5xl">
                Principles That Guide Our Work.
              </h2>

            </div>

            <p className="text-sm leading-8 text-slate-600 lg:col-span-4 lg:col-start-9">
              Prinsip yang menjadi perhatian BBM dalam
              mengelola hubungan kerja, koordinasi teknis,
              dan pelaksanaan setiap lingkup pekerjaan.
            </p>

          </div>

          <div className="mt-14 grid gap-x-12 md:grid-cols-2 lg:mt-20">

            {principles.map((item) => (

              <div
                key={item.number}
                className="group border-t border-slate-300 py-8 sm:py-10"
              >

                <div className="flex items-center justify-between">

                  <span className="text-sm font-semibold tabular-nums text-emerald-600">
                    {item.number}
                  </span>

                  <span className="h-px w-12 bg-slate-300 transition-all duration-300 group-hover:w-20 group-hover:bg-emerald-600" />

                </div>

                <h3 className="mt-7 text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
                  {item.title}
                </h3>

                <p className="mt-4 max-w-lg text-sm leading-8 text-slate-600">
                  {item.description}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>

      {/* CORPORATE INFORMATION */}
      <section className="bg-white">

        <div className="container-bbm py-20 sm:py-24 lg:py-32">

          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

            <div className="lg:col-span-4">

              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-600" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-600">
                  Corporate Information
                </p>
              </div>

              <h2 className="mt-6 text-4xl font-semibold leading-[1.1] tracking-[-0.035em] text-slate-950 sm:text-5xl">
                Corporate Identity & Legal Information.
              </h2>

            </div>

            <div className="lg:col-span-7 lg:col-start-6">

              <p className="text-base leading-8 text-slate-700">
                PT Bhaskara Buana Mulya merupakan badan usaha
                berbentuk Perseroan Terbatas yang didirikan
                dan menjalankan kegiatan usaha di Indonesia
                berdasarkan ketentuan peraturan yang berlaku.
              </p>

              <p className="mt-6 text-sm leading-8 text-slate-600">
                Informasi legalitas dan dokumen administrasi
                perusahaan dapat disampaikan untuk mendukung
                proses kualifikasi vendor, evaluasi administrasi,
                tender, maupun pembahasan kerja sama sesuai
                kebutuhan dan ketentuan yang berlaku.
              </p>

              <div className="mt-10 border-y border-slate-300">

                {corporateDocuments.map((item, index) => (

                  <div
                    key={item}
                    className="group flex items-center gap-5 border-b border-slate-300 py-5 last:border-b-0"
                  >

                    <span className="text-[11px] font-semibold tabular-nums text-emerald-600">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <p className="flex-1 text-sm text-slate-700 transition-colors group-hover:text-slate-950">
                      {item}
                    </p>

                    <span className="text-slate-300 transition-colors group-hover:text-emerald-600">
                      ↗
                    </span>

                  </div>

                ))}

              </div>

              <p className="mt-6 text-xs leading-7 text-slate-500">
                Ketersediaan dokumen mengikuti status legalitas
                dan perizinan perusahaan. Dokumen pendukung
                dapat diberikan melalui proses verifikasi resmi
                sesuai kebutuhan kerja sama.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* CLOSING CTA */}
      <section className="relative isolate overflow-hidden bg-[#101c2b] text-white">

        <div className="absolute -right-32 -top-40 -z-10 h-[500px] w-[500px] rounded-full border border-white/10" />
        <div className="absolute -right-16 -top-24 -z-10 h-[360px] w-[360px] rounded-full border border-white/10" />
        <div className="absolute -bottom-48 left-1/3 -z-10 h-[420px] w-[420px] rounded-full border border-emerald-400/20" />

        <div className="container-bbm relative py-20 sm:py-24 lg:py-32">

          <div className="grid gap-12 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-8">

              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-400" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-emerald-300">
                  Working Together
                </p>
              </div>

              <h2 className="mt-7 max-w-4xl text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-white sm:text-5xl lg:text-7xl">
                Let&apos;s Build the
                <span className="block text-white/60">
                  Next Project
                </span>
                <span className="block text-emerald-400">
                  Together.
                </span>
              </h2>

              <p className="mt-7 max-w-2xl text-sm leading-8 text-slate-300 sm:text-base">
                Hubungi PT Bhaskara Buana Mulya untuk
                mendiskusikan kebutuhan konstruksi,
                engineering, dan pengembangan fasilitas
                industri maupun komersial.
              </p>

            </div>

            <div className="lg:col-span-4 lg:flex lg:justify-end">

              <Link
                href="/contact"
                className="group inline-flex w-full items-center justify-between border border-white/40 px-7 py-5 text-xs font-semibold uppercase tracking-[0.14em] text-white transition-all duration-300 hover:border-emerald-400 hover:bg-emerald-400 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:w-auto sm:min-w-[230px]"
              >
                Discuss Your Project

                <span className="ml-8 text-lg transition-transform duration-300 group-hover:translate-x-1" aria-hidden="true">
                  →
                </span>

              </Link>

            </div>

          </div>

          <div className="mt-16 border-t border-white/15 pt-6 sm:mt-20">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/50">
                PT Bhaskara Buana Mulya
              </p>
              <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-white/50">
                Construction / Engineering / Project Execution
              </p>
            </div>
          </div>

        </div>

      </section>

    </main>
  );
}
