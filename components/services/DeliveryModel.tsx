
export default function DeliveryModel() {
  return (
    <section className="bg-gray-50 border-t border-gray-200">
      <div className="container-bbm py-28">

        {/* HEADER */}
        <div className="max-w-3xl">
          <span className="badge">
            DELIVERY MODEL • METODE PELAKSANAAN
          </span>

          <h2 className="mt-6">
            Project Delivery
            <span className="block">from Planning to Handover</span>
          </h2>

          <p className="mt-8 text-lg text-gray-800">
            BBM menerapkan pendekatan pelaksanaan proyek yang
            terstruktur melalui perencanaan teknis, koordinasi
            sumber daya, pengawasan lapangan, dan pengendalian
            pekerjaan. Pendekatan ini membantu mengelola lingkup,
            kualitas, biaya, serta jadwal proyek industri dan
            komersial.
          </p>
        </div>

        {/* PHASES */}
        <div className="mt-20 grid gap-10 max-w-5xl">

          <Phase
            step="01"
            title="Pre-Construction & Engineering"
            subtitle="Persiapan Teknis dan Engineering"
            desc="Tahap awal untuk memahami kebutuhan proyek, meninjau lingkup pekerjaan, dan mengidentifikasi kebutuhan teknis sebelum pelaksanaan di lapangan."
            items={[
              "Scope clarification dan technical review",
              "Koordinasi engineering dan gambar kerja",
              "Identifikasi kebutuhan material dan peralatan",
              "Identifikasi risiko dan kebutuhan pelaksanaan",
            ]}
          />

          <Phase
            step="02"
            title="Planning & Mobilization"
            subtitle="Perencanaan dan Mobilisasi"
            desc="Persiapan sumber daya dan lokasi pekerjaan untuk mendukung pelaksanaan proyek sesuai rencana dan kebutuhan lapangan."
            items={[
              "Project scheduling dan work sequencing",
              "Mobilisasi tenaga kerja dan subcontractor",
              "Persiapan material dan peralatan proyek",
              "Site preparation, akses, dan logistik pekerjaan",
            ]}
          />

          <Phase
            step="03"
            title="Execution & Site Control"
            subtitle="Pelaksanaan dan Pengendalian Lapangan"
            desc="Pelaksanaan pekerjaan melalui koordinasi antarbidang, pengawasan lapangan, serta pemantauan progres dan kualitas sesuai lingkup proyek."
            items={[
              "Site supervision dan koordinasi pekerjaan",
              "Pemeriksaan kualitas sesuai spesifikasi",
              "Progress monitoring dan reporting",
              "Koordinasi keselamatan kerja di lapangan",
            ]}
          />

          <Phase
            step="04"
            title="Testing, Commissioning & Quality Control"
            subtitle="Pengujian dan Pemeriksaan Kualitas"
            desc="Pemeriksaan dan verifikasi hasil pekerjaan untuk memastikan kesesuaian dengan spesifikasi teknis serta persyaratan proyek."
            items={[
              "Inspection dan verification pekerjaan",
              "Testing dan commissioning sesuai lingkup",
              "Identifikasi dan perbaikan pekerjaan yang belum sesuai",
              "Koordinasi pemeriksaan bersama pihak terkait",
            ]}
          />

          <Phase
            step="05"
            title="Handover & Documentation"
            subtitle="Serah Terima dan Dokumentasi"
            desc="Tahap penyelesaian pekerjaan melalui pemeriksaan akhir, penyusunan dokumentasi, dan proses serah terima kepada klien."
            items={[
              "Final inspection dan penyelesaian pekerjaan",
              "As-built drawings dan dokumentasi sesuai lingkup",
              "Project handover dan berita acara serah terima",
              "Dokumen pendukung penyelesaian proyek",
            ]}
          />

        </div>

        {/* CLOSING */}
        <div className="mt-24 max-w-3xl border-t border-gray-200 pt-10">
          <p className="text-sm text-gray-500">
            Setiap tahapan pelaksanaan disesuaikan dengan
            karakteristik, kompleksitas, dan lingkup kontrak
            proyek. Koordinasi antara engineering, procurement,
            dan site execution menjadi bagian penting dalam
            mendukung penyelesaian pekerjaan.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ================= COMPONENT ================= */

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
  items: string[];
}) {
  return (
    <div className="card p-10">
      <div className="flex flex-wrap items-center gap-4">
        <span className="text-xs font-semibold text-gray-400">
          PHASE {step}
        </span>

        <h3 className="text-lg font-semibold text-gray-900">
          {title}
        </h3>
      </div>

      <p className="mt-2 text-sm text-gray-500">
        {subtitle}
      </p>

      <p className="mt-4 text-gray-600 max-w-3xl">
        {desc}
      </p>

      <ul className="mt-6 grid gap-3 md:grid-cols-2 text-sm text-gray-700">
        {items.map((item) => (
          <li key={item} className="flex gap-2">
            <span className="mt-[6px] h-[6px] w-[6px] shrink-0 rounded-full bg-gray-400" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
