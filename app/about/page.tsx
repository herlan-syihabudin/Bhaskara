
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

export default function AboutPage() {
  return (
    <main className="overflow-hidden bg-white text-slate-900">

      {/* HERO */}
      <section className="relative border-b border-slate-300">
        <div className="container-bbm py-24 sm:py-32 lg:py-36">

          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">

            <div className="lg:col-span-8">

              <div className="flex items-center gap-3">
                <span className="h-px w-8 bg-emerald-600" />

                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                  About Bhaskara
                </p>
              </div>

              <h1 className="mt-7 max-w-4xl text-4xl font-semibold leading-[1.1] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Built on Experience.
                <span className="mt-2 block text-slate-500">
                  Growing Through Capability.
                </span>
              </h1>

              <p className="mt-8 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                PT Bhaskara Buana Mulya is an Indonesian General
                Contractor & Engineering company supporting
                industrial and commercial development through
                coordinated construction, engineering, and
                project execution.
              </p>

              <p className="mt-5 max-w-2xl text-sm leading-8 text-slate-600">
                Berbasis di Bekasi, Jawa Barat, BBM berkembang
                melalui perjalanan usaha sejak 2016, dari
                penyediaan kebutuhan penerangan hingga
                pengembangan kegiatan konstruksi dan engineering
                untuk memenuhi kebutuhan proyek pelanggan.
              </p>

            </div>

            <div className="flex flex-col justify-end border-t border-slate-300 pt-7 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">

              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                Company Profile
              </p>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                Mengenal identitas, perjalanan, dan pendekatan
                PT Bhaskara Buana Mulya dalam mendukung
                kebutuhan konstruksi dan engineering.
              </p>

              <a
                href="/documents/bbm-company-profile.pdf"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex w-fit items-center gap-3 border border-slate-300 px-5 py-3 text-xs font-semibold text-slate-900 transition-colors duration-300 hover:border-emerald-600 hover:bg-emerald-600 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
              >
                View Company Profile
                <span aria-hidden="true">↗</span>
              </a>

            </div>

          </div>

          {/* COMPANY FACTS */}
          <div className="mt-16 grid border-y border-slate-300 sm:mt-20 sm:grid-cols-3">

            <div className="border-b border-slate-300 py-6 sm:border-b-0 sm:pr-8">

              <p className="text-3xl font-semibold tracking-tight text-slate-950">
                2016
              </p>

              <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
                Established
              </p>

            </div>

            <div className="border-b border-slate-300 py-6 sm:border-b-0 sm:border-l sm:px-8">

              <p className="text-2xl font-semibold tracking-tight text-slate-950">
                Bekasi
              </p>

              <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
                Corporate Headquarters · Indonesia
              </p>

            </div>

            <div className="py-6 sm:border-l sm:border-slate-300 sm:pl-8">

              <p className="text-2xl font-semibold tracking-tight text-slate-950">
                General Contractor
              </p>

              <p className="mt-2 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
                Engineering & Construction
              </p>

            </div>

          </div>

        </div>
      </section>


      {/* CORPORATE HEADQUARTERS */}
      <section className="container-bbm pb-16 pt-10 sm:pb-20 sm:pt-14">

        <div className="group relative aspect-[4/3] overflow-hidden bg-slate-200 sm:aspect-[16/8]">

          <Image
            src="/images/bbm-office-building.jpg"
            alt="Gedung kantor PT Bhaskara Buana Mulya di Bekasi"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1200px"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 via-slate-950/10 to-transparent" />

          <div className="absolute bottom-5 left-5 sm:bottom-9 sm:left-9">

            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/80">
              Corporate Headquarters
            </p>

            <p className="mt-2 text-lg font-medium text-white sm:text-2xl">
              PT Bhaskara Buana Mulya
            </p>

            <p className="mt-2 text-xs text-white/80">
              Bekasi, West Java, Indonesia
            </p>

          </div>

        </div>

        <div className="mt-4 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">

          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-slate-500">
            Company Building & Corporate Identity
          </p>

          <p className="text-xs text-slate-500">
            Established 2016
          </p>

        </div>

      </section>


      {/* WHO WE ARE */}
      <section className="container-bbm py-20 sm:py-24 lg:py-28">

        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-5">

            <div className="flex items-center gap-3">

              <span className="h-px w-8 bg-emerald-600" />

              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                Who We Are
              </p>

            </div>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              A Company Built Through Experience.
            </h2>

            <p className="mt-6 text-sm leading-7 text-slate-500">
              Growing through business development,
              customer requirements, and expanding
              construction capabilities.
            </p>

          </div>

          <div className="lg:col-span-6 lg:col-start-7">

            <p className="text-lg leading-8 text-slate-700">
              PT Bhaskara Buana Mulya merupakan perusahaan
              General Contractor & Engineering yang
              berkembang melalui pengalaman usaha dan
              kebutuhan pelaksanaan proyek.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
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

            <div className="mt-9 flex flex-wrap gap-6">

              <Link
                href="/capabilities"
                className="inline-flex items-center gap-3 border-b border-emerald-600 pb-2 text-xs font-semibold text-slate-900 transition-colors hover:text-emerald-700"
              >
                Explore Our Capabilities
                <span aria-hidden="true">↗</span>
              </Link>

              <Link
                href="/industries"
                className="inline-flex items-center gap-3 border-b border-slate-300 pb-2 text-xs font-semibold text-slate-900 transition-colors hover:border-emerald-600 hover:text-emerald-700"
              >
                Industries We Serve
                <span aria-hidden="true">↗</span>
              </Link>

            </div>

          </div>

        </div>

        {/* SUPPORTING VISUAL */}
        <div className="mt-16 grid gap-5 sm:grid-cols-2">

          <div className="relative aspect-[5/3] overflow-hidden bg-slate-200">

            <Image
              src="/projects/factory-bekasi/industrial-3.jpg"
              alt="Industrial construction project environment"
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />

          </div>

          <div className="flex flex-col justify-between border-l-2 border-emerald-600 bg-slate-50 p-7 sm:p-9">

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">
              Our Development
            </p>

            <div>

              <p className="text-2xl font-semibold leading-snug tracking-tight text-slate-950 sm:text-3xl">
                Growing with
                <span className="block text-slate-500">
                  evolving project needs.
                </span>
              </p>

              <p className="mt-5 max-w-md text-sm leading-7 text-slate-600">
                Perjalanan perusahaan mencerminkan
                pengembangan kegiatan usaha untuk
                menyesuaikan diri dengan kebutuhan
                pelanggan dan karakteristik pekerjaan
                konstruksi yang terus berkembang.
              </p>

            </div>

          </div>

        </div>

      </section>


      {/* OUR JOURNEY */}
      <section className="border-y border-slate-300 bg-slate-50">

        <div className="container-bbm py-20 sm:py-24 lg:py-28">

          <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">

            <div className="lg:col-span-5">

              <div className="flex items-center gap-3">

                <span className="h-px w-8 bg-emerald-600" />

                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                  Our Journey
                </p>

              </div>

              <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
                From Electrical Supply to Integrated Construction.
              </h2>

              <p className="mt-6 text-sm leading-8 text-slate-600">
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

              <div className="mt-9 border-l-2 border-emerald-600 pl-5">

                <p className="text-3xl font-semibold tracking-tight text-slate-950">
                  2016
                </p>

                <p className="mt-2 text-xs leading-6 text-slate-500">
                  The beginning of PT Bhaskara Buana Mulya
                  and its business journey.
                </p>

              </div>

            </div>


            {/* TIMELINE */}
            <div className="lg:col-span-6 lg:col-start-7">

              <div className="relative">

                <div className="absolute bottom-8 left-[15px] top-8 w-px bg-slate-300" />

                {journey.map((item, index) => (

                  <div
                    key={item.number}
                    className={`relative grid grid-cols-[32px_1fr] gap-5 ${
                      index === journey.length - 1
                        ? ""
                        : "pb-10 sm:pb-12"
                    }`}
                  >

                    <div className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-emerald-600 bg-slate-50">

                      <span className="h-2 w-2 rounded-full bg-emerald-600" />

                    </div>

                    <div className="border-t border-slate-300 pt-1">

                      <div className="flex flex-wrap items-center justify-between gap-3">

                        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-emerald-600">
                          Phase {item.number}
                        </span>

                        <span className="text-[10px] font-medium uppercase tracking-[0.12em] text-slate-400">
                          {item.period}
                        </span>

                      </div>

                      <p className="mt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                        {item.subtitle}
                      </p>

                      <h3 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">
                        {item.title}
                      </h3>

                      <p className="mt-3 text-sm leading-7 text-slate-600">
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
      <section className="container-bbm py-20 sm:py-24 lg:py-28">

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-5">

            <div className="flex items-center gap-3">

              <span className="h-px w-8 bg-emerald-600" />

              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                Our Business Approach
              </p>

            </div>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              Understanding Projects Beyond Construction.
            </h2>

          </div>

          <div className="lg:col-span-6 lg:col-start-7">

            <p className="text-lg leading-8 text-slate-700">
              Setiap proyek memiliki kebutuhan, karakteristik,
              dan tantangan yang berbeda. Memahami kebutuhan
              tersebut menjadi bagian penting dalam
              menentukan pendekatan pelaksanaan pekerjaan.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              BBM memperhatikan keterkaitan antara kebutuhan
              klien, lingkup pekerjaan, persyaratan teknis,
              pengadaan sumber daya, serta koordinasi
              pelaksanaan di lapangan.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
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


        {/* APPROACH STATEMENT */}
        <div className="mt-16 grid gap-px border border-slate-300 bg-slate-300 sm:grid-cols-3">

          <div className="bg-white p-7 sm:p-8">

            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
              01
            </span>

            <h3 className="mt-5 text-lg font-semibold text-slate-950">
              Understand
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Memahami kebutuhan, persyaratan teknis,
              dan karakteristik setiap proyek.
            </p>

          </div>

          <div className="bg-white p-7 sm:p-8">

            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
              02
            </span>

            <h3 className="mt-5 text-lg font-semibold text-slate-950">
              Coordinate
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Mengoordinasikan berbagai pihak,
              kebutuhan sumber daya, dan lingkup pekerjaan.
            </p>

          </div>

          <div className="bg-white p-7 sm:p-8">

            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
              03
            </span>

            <h3 className="mt-5 text-lg font-semibold text-slate-950">
              Deliver
            </h3>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Mendukung pelaksanaan pekerjaan
              sesuai persyaratan dan kesepakatan proyek.
            </p>

          </div>

        </div>


        <div className="mt-9 flex flex-wrap gap-6">

          <Link
            href="/capabilities"
            className="inline-flex items-center gap-3 border-b border-emerald-600 pb-2 text-xs font-semibold text-slate-900 transition-colors hover:text-emerald-700"
          >
            Explore Our Capabilities
            <span aria-hidden="true">↗</span>
          </Link>

          <Link
            href="/industries"
            className="inline-flex items-center gap-3 border-b border-slate-300 pb-2 text-xs font-semibold text-slate-900 transition-colors hover:border-emerald-600 hover:text-emerald-700"
          >
            Explore Industries
            <span aria-hidden="true">↗</span>
          </Link>

        </div>

      </section>


      {/* WORKING PRINCIPLES */}
      <section className="border-y border-slate-300 bg-slate-50">

        <div className="container-bbm py-20 sm:py-24 lg:py-28">

          <div className="max-w-3xl">

            <div className="flex items-center gap-3">

              <span className="h-px w-8 bg-emerald-600" />

              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                Our Working Principles
              </p>

            </div>

            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Principles That Guide Our Work.
            </h2>

            <p className="mt-6 text-sm leading-7 text-slate-600">
              Prinsip yang menjadi perhatian BBM dalam
              mengelola hubungan kerja, koordinasi teknis,
              dan pelaksanaan setiap lingkup pekerjaan.
            </p>

          </div>


          <div className="mt-14 grid gap-x-12 md:grid-cols-2">

            {principles.map((item) => (

              <div
                key={item.number}
                className="border-t border-slate-300 py-8"
              >

                <div className="flex items-center gap-4">

                  <span className="text-sm font-semibold tabular-nums text-emerald-600">
                    {item.number}
                  </span>

                  <span className="h-px w-10 bg-slate-300" />

                </div>

                <h3 className="mt-5 text-lg font-semibold text-slate-950">
                  {item.title}
                </h3>

                <p className="mt-4 text-sm leading-7 text-slate-600">
                  {item.description}
                </p>

              </div>

            ))}

          </div>

        </div>

      </section>


      {/* CORPORATE INFORMATION */}
      <section className="container-bbm py-20 sm:py-24 lg:py-28">

        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-4">

            <div className="flex items-center gap-3">

              <span className="h-px w-8 bg-emerald-600" />

              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                Corporate Information
              </p>

            </div>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              Corporate Identity & Legal Information.
            </h2>

          </div>


          <div className="lg:col-span-7 lg:col-start-6">

            <p className="text-sm leading-8 text-slate-600">
              PT Bhaskara Buana Mulya merupakan badan usaha
              berbentuk Perseroan Terbatas yang didirikan
              dan menjalankan kegiatan usaha di Indonesia
              berdasarkan ketentuan peraturan yang berlaku.
            </p>

            <p className="mt-5 text-sm leading-8 text-slate-600">
              Informasi legalitas dan dokumen administrasi
              perusahaan dapat disampaikan untuk mendukung
              proses kualifikasi vendor, evaluasi administrasi,
              tender, maupun pembahasan kerja sama sesuai
              kebutuhan dan ketentuan yang berlaku.
            </p>


            <div className="mt-9 border-y border-slate-300">

              {corporateDocuments.map((item, index) => (

                <div
                  key={item}
                  className="flex gap-5 border-b border-slate-200 py-4 last:border-b-0"
                >

                  <span className="text-xs font-semibold tabular-nums text-emerald-600">
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <p className="text-sm text-slate-700">
                    {item}
                  </p>

                </div>

              ))}

            </div>


            <p className="mt-5 text-xs leading-6 text-slate-500">
              Ketersediaan dokumen mengikuti status legalitas
              dan perizinan perusahaan. Dokumen pendukung
              dapat diberikan melalui proses verifikasi resmi
              sesuai kebutuhan kerja sama.
            </p>

          </div>

        </div>

      </section>


      {/* CLOSING CTA */}
      <section className="relative overflow-hidden bg-slate-950 text-white">

        <div className="absolute -right-32 -top-40 h-96 w-96 rounded-full border border-white/10" />

        <div className="absolute -right-16 -top-24 h-64 w-64 rounded-full border border-white/10" />


        <div className="container-bbm relative py-20 sm:py-24">

          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-8">

              <div className="flex items-center gap-3">

                <span className="h-px w-8 bg-emerald-400" />

                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                  Working Together
                </p>

              </div>

              <h2 className="mt-6 max-w-3xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
                Let&apos;s Build the Next Project Together.
              </h2>

              <p className="mt-6 max-w-2xl text-sm leading-7 text-slate-300">
                Hubungi PT Bhaskara Buana Mulya untuk
                mendiskusikan kebutuhan konstruksi,
                engineering, dan pengembangan fasilitas
                industri maupun komersial.
              </p>

            </div>


            <div className="lg:col-span-4 lg:flex lg:justify-end">

              <Link
                href="/contact"
                className="inline-flex w-full items-center justify-center border border-white/60 px-7 py-4 text-sm font-semibold text-white transition-colors duration-300 hover:border-emerald-400 hover:bg-emerald-400 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:w-auto"
              >
                Discuss Your Project

                <span className="ml-4" aria-hidden="true">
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
