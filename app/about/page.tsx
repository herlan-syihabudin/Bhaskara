import Image from "next/image";
import Link from "next/link";

const capabilities = [
  {
    number: "01",
    title: "General Contracting",
    subtitle: "Main Contractor",
    description:
      "Pengelolaan dan pelaksanaan pekerjaan konstruksi sebagai Main Contractor, termasuk koordinasi pekerjaan, tenaga kerja, material, subcontractor, dan aktivitas proyek.",
  },
  {
    number: "02",
    title: "Civil & Structural",
    subtitle: "Construction Works",
    description:
      "Pekerjaan sipil dan struktur yang mencakup pekerjaan pondasi, struktur beton, struktur baja, serta pekerjaan konstruksi pendukung fasilitas.",
  },
  {
    number: "03",
    title: "Mechanical, Electrical & Plumbing",
    subtitle: "MEP Works",
    description:
      "Pelaksanaan dan koordinasi pekerjaan mekanikal, elektrikal, dan plumbing sesuai kebutuhan teknis dan lingkup masing-masing proyek.",
  },
  {
    number: "04",
    title: "Interior & Fit-Out",
    subtitle: "Commercial Facilities",
    description:
      "Pekerjaan interior dan fit-out untuk fasilitas komersial, termasuk koordinasi pekerjaan arsitektural, finishing, dan instalasi pendukung.",
  },
];

const execution = [
  {
    number: "01",
    title: "Planning & Engineering",
    description:
      "Memahami kebutuhan proyek, lingkup pekerjaan, gambar teknis, spesifikasi, serta urutan pelaksanaan sebelum pekerjaan dimulai.",
  },
  {
    number: "02",
    title: "Procurement & Coordination",
    description:
      "Mengoordinasikan kebutuhan material, peralatan, tenaga kerja, subcontractor, dan sumber daya berdasarkan kebutuhan proyek.",
  },
  {
    number: "03",
    title: "Project Execution",
    description:
      "Mengelola aktivitas pekerjaan di lapangan melalui koordinasi teknis, pemantauan progres, dan pengawasan pelaksanaan.",
  },
  {
    number: "04",
    title: "Inspection & Handover",
    description:
      "Mendukung pemeriksaan hasil pekerjaan, penyelesaian temuan, dokumentasi, serta proses serah terima sesuai lingkup proyek.",
  },
];

const principles = [
  {
    number: "01",
    title: "Health, Safety & Environment",
    description:
      "Memperhatikan keselamatan dan lingkungan kerja melalui koordinasi, pengawasan lapangan, serta prosedur keselamatan sesuai kebutuhan dan ketentuan proyek.",
  },
  {
    number: "02",
    title: "Engineering Coordination",
    description:
      "Mengintegrasikan gambar kerja, spesifikasi teknis, kebutuhan material, dan koordinasi antarbidang untuk mendukung kelancaran pelaksanaan.",
  },
  {
    number: "03",
    title: "Quality Control",
    description:
      "Melakukan pemeriksaan dan pengawasan hasil pekerjaan untuk memastikan kesesuaiannya dengan spesifikasi dan persyaratan teknis proyek.",
  },
  {
    number: "04",
    title: "Project Accountability",
    description:
      "Menjaga komunikasi, koordinasi, dan pemantauan pekerjaan agar setiap tahapan pelaksanaan dapat dikelola secara terarah.",
  },
];

export default function AboutPage() {
  return (
    <main className="bg-white text-slate-900">

      {/* HERO */}
      <section className="relative overflow-hidden border-b border-slate-300">
        <div className="container-bbm py-24 sm:py-32 lg:py-36">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">

            <div className="lg:col-span-8">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
                About Bhaskara
              </p>

              <h1 className="mt-7 max-w-4xl text-4xl font-semibold leading-[1.12] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Engineering & Construction
                <span className="block text-slate-500">
                  Built Around Project Execution.
                </span>
              </h1>

              <p className="mt-8 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg">
                PT Bhaskara Buana Mulya merupakan perusahaan
                General Contractor & Engineering yang berbasis
                di Bekasi, Indonesia. Sejak 2016, kami berfokus
                pada pelaksanaan proyek konstruksi industri
                dan komersial dengan peran sebagai Main Contractor.
              </p>
            </div>

            <div className="flex flex-col justify-end border-t border-slate-300 pt-7 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                Company Profile
              </p>

              <p className="mt-4 text-sm leading-7 text-slate-600">
                Mengintegrasikan kemampuan konstruksi,
                koordinasi engineering, pengadaan, dan
                pengelolaan pekerjaan untuk mendukung
                kebutuhan setiap proyek.
              </p>

              <div className="mt-8 flex items-center gap-3">
                <span className="h-px w-10 bg-emerald-600" />
                <span className="text-sm font-medium text-slate-900">
                  Bekasi, Indonesia
                </span>
              </div>
            </div>

          </div>

          <div className="mt-20 grid border-y border-slate-300 sm:grid-cols-3">
            <div className="border-b border-slate-300 py-6 sm:border-b-0 sm:pr-8">
              <p className="text-3xl font-semibold tracking-tight text-slate-950">
                2016
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                Established
              </p>
            </div>

            <div className="border-b border-slate-300 py-6 sm:border-b-0 sm:border-l sm:px-8">
              <p className="text-3xl font-semibold tracking-tight text-slate-950">
                Main
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                Contractor Role
              </p>
            </div>

            <div className="py-6 sm:border-l sm:border-slate-300 sm:pl-8">
              <p className="text-3xl font-semibold tracking-tight text-slate-950">
                Integrated
              </p>
              <p className="mt-2 text-xs uppercase tracking-[0.16em] text-slate-500">
                Engineering & Construction
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* HERO PROJECT IMAGE */}
      <section className="container-bbm pb-16 pt-12 sm:pb-20 sm:pt-16">
        <div className="relative aspect-[16/9] overflow-hidden bg-slate-200">
          <Image
            src="/projects/factory-bekasi/overview-knt21.jpg"
            alt="Industrial construction project by PT Bhaskara Buana Mulya"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 1200px"
            className="object-cover"
          />
        </div>

        <div className="mt-3 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <p className="text-xs text-slate-500">
            Industrial Construction Project
          </p>
          <p className="text-xs uppercase tracking-[0.16em] text-slate-500">
            PT Bhaskara Buana Mulya
          </p>
        </div>
      </section>

      {/* COMPANY OVERVIEW */}
      <section className="container-bbm py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Who We Are
            </p>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              A Construction Partner for Industrial & Commercial Projects.
            </h2>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            <p className="text-lg leading-8 text-slate-700">
              PT Bhaskara Buana Mulya hadir untuk mendukung
              kebutuhan pelaksanaan proyek konstruksi melalui
              pendekatan yang mengutamakan pemahaman teknis,
              koordinasi lintas disiplin, dan pengelolaan
              pekerjaan di lapangan.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Dalam menjalankan peran sebagai Main Contractor,
              kami mengoordinasikan berbagai aktivitas pekerjaan
              mulai dari persiapan, pengadaan kebutuhan proyek,
              pelaksanaan konstruksi, hingga pemeriksaan dan
              penyelesaian pekerjaan sesuai lingkup kontrak.
            </p>

            <p className="mt-6 text-sm leading-8 text-slate-600">
              Lingkup pekerjaan perusahaan meliputi Civil &
              Structural Works, Mechanical, Electrical &
              Plumbing (MEP), serta Interior Works. Kebutuhan
              pengadaan material dan peralatan industri menjadi
              bagian pendukung dalam pelaksanaan proyek.
            </p>
          </div>

        </div>
      </section>

      {/* CAPABILITIES */}
      <section className="border-y border-slate-300 bg-slate-50">
        <div className="container-bbm py-20 sm:py-28">

          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Core Capabilities
            </p>

            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Construction Capabilities Across Key Project Disciplines.
            </h2>

            <p className="mt-6 text-sm leading-7 text-slate-600">
              Kemampuan pekerjaan kami disusun berdasarkan
              kebutuhan konstruksi dan koordinasi teknis
              dalam lingkungan industri maupun komersial.
            </p>
          </div>

          <div className="mt-14 grid gap-x-10 md:grid-cols-2">
            {capabilities.map((item) => (
              <div
                key={item.number}
                className="border-t border-slate-300 py-8"
              >
                <div className="flex items-center gap-4">
                  <span className="text-sm font-semibold tabular-nums text-emerald-600">
                    {item.number}
                  </span>
                  <span className="h-px w-10 bg-slate-300" />
                  <span className="text-xs uppercase tracking-[0.16em] text-slate-500">
                    {item.subtitle}
                  </span>
                </div>

                <h3 className="mt-6 text-xl font-semibold tracking-tight text-slate-950">
                  {item.title}
                </h3>

                <p className="mt-4 max-w-lg text-sm leading-7 text-slate-600">
                  {item.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-8 border-t border-slate-300 pt-7">
            <p className="text-sm leading-7 text-slate-600">
              <span className="font-semibold text-slate-900">
                Supporting Capability —{" "}
              </span>
              Industrial Supply & Procurement untuk mendukung
              kebutuhan material, peralatan, dan pengadaan
              proyek sesuai spesifikasi.
            </p>
          </div>

        </div>
      </section>

      {/* CAPABILITY PHOTOGRAPHY */}
      <section className="container-bbm py-20 sm:py-28">
        <div className="grid gap-5 md:grid-cols-3">

          <div className="group">
            <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
              <Image
                src="/projects/factory-bekasi/industrial-2.jpg"
                alt="Structural steel construction works"
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-800">
              Civil & Structural Works
            </p>
          </div>

          <div className="group">
            <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
              <Image
                src="/projects/electrical-1.jpg"
                alt="Electrical installation works"
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-800">
              Electrical Engineering
            </p>
          </div>

          <div className="group">
            <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
              <Image
                src="/projects/factory-bekasi/office-1.jpg"
                alt="Commercial office interior fit-out works"
                fill
                sizes="(max-width: 768px) 100vw, 400px"
                className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
              />
            </div>
            <p className="mt-3 text-sm font-medium text-slate-800">
              Interior & Fit-Out
            </p>
          </div>

        </div>
      </section>

      {/* PROJECT EXECUTION */}
      <section className="container-bbm py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Project Execution
            </p>

            <h2 className="mt-5 text-3xl font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl">
              From Technical Planning to Project Handover.
            </h2>

            <p className="mt-6 text-sm leading-7 text-slate-600">
              Setiap proyek memiliki karakteristik dan
              kebutuhan yang berbeda. Pelaksanaan pekerjaan
              disesuaikan dengan lingkup kontrak, spesifikasi,
              serta kondisi lapangan.
            </p>
          </div>

          <div className="lg:col-span-7 lg:col-start-6">
            {execution.map((item) => (
              <div
                key={item.number}
                className="grid gap-4 border-t border-slate-300 py-7 sm:grid-cols-[64px_1fr]"
              >
                <span className="text-sm font-semibold tabular-nums text-emerald-600">
                  {item.number}
                </span>

                <div>
                  <h3 className="text-lg font-semibold text-slate-950">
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
      </section>

      {/* OPERATING PRINCIPLES */}
      <section className="border-y border-slate-300 bg-slate-50">
        <div className="container-bbm py-20 sm:py-28">

          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Operating Principles
            </p>

            <h2 className="mt-5 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
              Principles That Guide Our Project Delivery.
            </h2>

            <p className="mt-6 text-sm leading-7 text-slate-600">
              Prinsip kerja yang menjadi perhatian dalam
              mengelola dan melaksanakan setiap lingkup
              pekerjaan konstruksi.
            </p>
          </div>

          <div className="mt-14 grid gap-x-10 md:grid-cols-2">
            {principles.map((item) => (
              <div
                key={item.number}
                className="border-t border-slate-300 py-8"
              >
                <span className="text-sm font-semibold tabular-nums text-emerald-600">
                  {item.number}
                </span>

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
      <section className="container-bbm py-20 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">

          <div className="lg:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-600">
              Corporate Information
            </p>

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
              {[
                "Akta Pendirian dan perubahan perusahaan",
                "Nomor Induk Berusaha (NIB)",
                "Nomor Pokok Wajib Pajak (NPWP)",
                "Dokumen perizinan usaha yang relevan",
                "Sertifikasi badan usaha, apabila berlaku",
              ].map((item, index) => (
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
              dapat diberikan melalui proses verifikasi resmi.
            </p>
          </div>

        </div>
      </section>

      {/* CLOSING */}
      <section className="bg-slate-950 text-white">
        <div className="container-bbm py-20 sm:py-24">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">

            <div className="lg:col-span-8">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-emerald-400">
                Working Together
              </p>

              <h2 className="mt-6 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
                Let&apos;s Build the Next Project Together.
              </h2>

              <p className="mt-6 max-w-2xl text-sm leading-7 text-slate-300">
                Kami terbuka untuk diskusi mengenai kebutuhan
                konstruksi, engineering, dan pengadaan proyek
                industri maupun komersial.
              </p>
            </div>

            <div className="lg:col-span-4 lg:flex lg:justify-end">
              <Link
                href="/contact"
                className="inline-flex w-full items-center justify-center border border-white/40 px-7 py-4 text-sm font-semibold text-white transition-colors hover:border-emerald-400 hover:bg-emerald-400 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 sm:w-auto"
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
