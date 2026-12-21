const PHASES = [
  {
    step: "01",
    title: "Pre-Construction & Engineering",
    subtitle: "Persiapan Teknis",
    desc: "Menelaah batas lingkup, gambar kerja, dan kesiapan site sebelum mobilisasi.",
    items: [
      "Klarifikasi lingkup & review teknis",
      "Sinkronisasi gambar & spesifikasi",
      "Daftar material & alat utama",
      "Pemetaan risiko & metode kerja",
    ],
  },
  {
    step: "02",
    title: "Planning & Mobilization",
    subtitle: "Jadwal & Sumber Daya",
    desc: "Menyusun urutan kerja, akses lokasi, serta tim lapangan sesuai rencana.",
    items: [
      "Jadwal & sequencing pekerjaan",
      "Mobilisasi tim & subkon",
      "Kedatangan material bertahap",
      "Persiapan area & logistik",
    ],
  },
  {
    step: "03",
    title: "Execution & Site Control",
    subtitle: "Pengendalian Lapangan",
    desc: "Menjaga kesesuaian eksekusi antar-disiplin, progres harian, dan K3.",
    items: [
      "Supervisi & koordinasi harian",
      "Cek kesesuaian spesifikasi",
      "Laporan progres berkala",
      "Disiplin K3 area kerja",
    ],
  },
  {
    step: "04",
    title: "Inspection & Quality Control",
    subtitle: "Uji & Verifikasi",
    desc: "Memastikan hasil terpasang memenuhi standar mutu sebelum serah terima.",
    items: [
      "Inspeksi visual & dimensi",
      "Testing & commissioning",
      "Tindak lanjut temuan (punchlist)",
      "Joint inspection bersama klien",
    ],
  },
  {
    step: "05",
    title: "Handover & Documentation",
    subtitle: "Serah Terima",
    desc: "Menutup pekerjaan dengan pemeriksaan akhir dan berkas sesuai kontrak.",
    items: [
      "Final check & perapihan",
      "As-built drawing (bila diminta)",
      "Berita acara serah terima",
      "Arsip dokumentasi proyek",
    ],
  },
] as const;

export default function DeliveryModel() {
  return (
    <section className="border-t border-slate-200 bg-slate-50">
      <div className="container-bbm py-24 lg:py-28">
        <div className="max-w-3xl">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-emerald-600" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-emerald-700">
              Project Delivery
            </span>
          </div>

          <h2 className="mt-5 text-3xl font-semibold tracking-[-0.03em] text-[#0B1320] sm:text-4xl">
            Alur Kerja dari Persiapan ke Serah Terima
          </h2>

          <p className="mt-5 text-base leading-8 text-slate-600">
            Lima tahap kerja untuk menjaga lingkup, mutu, biaya, dan waktu tetap
            terkontrol selama proyek berjalan.
          </p>
        </div>

        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {PHASES.map((phase) => (
            <Phase key={phase.step} {...phase} />
          ))}
        </div>

        <div className="mt-16 border-t border-slate-200 pt-9">
          <div className="max-w-3xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-emerald-700">
              Project Coordination &amp; Control
            </p>
            <h3 className="mt-3 text-xl font-semibold text-[#0B1320]">
              Satu Alur Koordinasi Lintas Tahap
            </h3>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Engineering, pengadaan, tenaga kerja, dan pengawasan lapangan
              diselaraskan mengikuti kompleksitas serta kontrak proyek.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Phase({
  step,
  title,
  subtitle,
  desc,
  items,
}: {
  step: string;
  title: string;
  subtitle: string;
  desc: string;
  items: readonly string[];
}) {
  return (
    <article className="flex h-full flex-col border border-slate-200 bg-white p-7 transition-colors duration-300 hover:border-emerald-600/60 lg:p-8">
      <div className="flex items-start gap-4">
        <span className="shrink-0 font-mono text-sm font-semibold tracking-widest text-emerald-700">
          {step}
        </span>

        <div>
          <h3 className="text-lg font-semibold leading-snug text-[#0B1320]">
            {title}
          </h3>
          <p className="mt-1 text-xs font-medium text-slate-500">
            {subtitle}
          </p>
        </div>
      </div>

      <p className="mt-5 text-sm leading-7 text-slate-600">{desc}</p>

      <ul className="mt-5 grid gap-2.5 border-t border-slate-100 pt-5 text-sm text-slate-700">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <span
              aria-hidden="true"
              className="mt-[8px] h-1.5 w-1.5 shrink-0 bg-emerald-600"
            />
            <span className="leading-6">{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
