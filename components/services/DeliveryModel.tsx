
export default function DeliveryModel() {
  return (
    <section className="border-t border-gray-200 bg-gray-50">
      <div className="container-bbm py-24 lg:py-28">

        {/* HEADER */}
        <div className="max-w-3xl">
          <span className="badge">
            PROJECT DELIVERY • METODE PELAKSANAAN
          </span>

          <h2 className="mt-6">
            Structured Project Execution
            <span className="block">
              from Planning to Handover
            </span>
          </h2>

          <p className="mt-7 text-lg leading-8 text-gray-700">
            Setiap proyek dilaksanakan melalui tahapan kerja
            yang terstruktur, mulai dari peninjauan kebutuhan
            teknis, perencanaan sumber daya, koordinasi
            pelaksanaan, hingga pemeriksaan dan serah terima
            pekerjaan. Pendekatan ini membantu menjaga
            kesesuaian lingkup, kualitas, biaya, dan jadwal
            berdasarkan ketentuan proyek.
          </p>
        </div>

        {/* DELIVERY PHASES */}
        <div className="mt-16 grid gap-6 lg:grid-cols-2">

          <Phase
            step="01"
            title="Pre-Construction & Engineering"
            subtitle="Persiapan Teknis dan Engineering"
            desc="Tahap awal untuk memahami kebutuhan klien, meninjau lingkup pekerjaan, dan mengidentifikasi persyaratan teknis sebelum pelaksanaan proyek."
            items={[
              "Scope clarification dan technical review",
              "Koordinasi engineering dan gambar kerja",
              "Identifikasi kebutuhan material dan peralatan",
              "Identifikasi risiko dan metode pelaksanaan",
            ]}
          />

          <Phase
            step="02"
            title="Planning & Mobilization"
            subtitle="Perencanaan dan Mobilisasi"
            desc="Persiapan sumber daya, jadwal, dan lokasi pekerjaan untuk mendukung pelaksanaan proyek sesuai rencana yang telah disepakati."
            items={[
              "Project scheduling dan work sequencing",
              "Mobilisasi tenaga kerja dan subcontractor",
              "Persiapan material dan peralatan proyek",
              "Site preparation dan koordinasi logistik",
            ]}
          />

          <Phase
            step="03"
            title="Execution & Site Control"
            subtitle="Pelaksanaan dan Pengendalian Lapangan"
            desc="Pelaksanaan pekerjaan melalui koordinasi antarbidang, pengawasan lapangan, dan pemantauan progres untuk menjaga kesesuaian hasil terhadap lingkup serta spesifikasi proyek."
            items={[
              "Site supervision dan koordinasi pekerjaan",
              "Pemeriksaan kualitas sesuai spesifikasi",
              "Progress monitoring dan reporting",
              "Koordinasi keselamatan kerja di lapangan",
            ]}
          />

          <Phase
            step="04"
            title="Inspection, Testing & Quality Control"
            subtitle="Pemeriksaan dan Pengendalian Kualitas"
            desc="Pemeriksaan hasil pekerjaan untuk memverifikasi kesesuaian terhadap spesifikasi teknis, standar kualitas, dan persyaratan penerimaan proyek."
            items={[
              "Inspection dan verification pekerjaan",
              "Testing dan commissioning sesuai lingkup",
              "Identifikasi serta perbaikan ketidaksesuaian",
              "Koordinasi pemeriksaan bersama pihak terkait",
            ]}
          />

          <Phase
            step="05"
            title="Handover & Documentation"
            subtitle="Serah Terima dan Dokumentasi"
            desc="Penyelesaian pekerjaan melalui pemeriksaan akhir, penyusunan dokumen pendukung, dan proses serah terima sesuai persyaratan kontrak."
            items={[
              "Final inspection dan penyelesaian pekerjaan",
              "As-built drawings jika dipersyaratkan",
              "Project handover dan berita acara serah terima",
              "Dokumentasi akhir sesuai lingkup pekerjaan",
            ]}
          />

        </div>

        {/* PROJECT CONTROL */}
        <div className="mt-20 border-t border-gray-200 pt-10">
          <div className="max-w-3xl">
            <span className="text-xs font-semibold tracking-widest text-gray-500">
              PROJECT COORDINATION & CONTROL
            </span>

            <h3 className="mt-4 text-xl font-semibold text-gray-900">
              Coordinated Execution Across Project Stages
            </h3>

            <p className="mt-4 text-sm leading-7 text-gray-600">
              Koordinasi engineering, pengadaan, tenaga kerja,
              pengawasan lapangan, serta pengendalian progres
              dilakukan secara terintegrasi sesuai karakteristik,
              kompleksitas, dan lingkup kontrak masing-masing
              proyek.
            </p>
          </div>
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
    <article className="card flex h-full flex-col p-8 lg:p-9">
      <div className="flex items-start gap-4">
        <span className="shrink-0 text-sm font-semibold tracking-widest text-gray-400">
          {step}
        </span>

        <div>
          <h3 className="text-lg font-semibold leading-snug text-gray-900">
            {title}
          </h3>

          <p className="mt-2 text-xs font-medium tracking-wide text-gray-500">
            {subtitle}
          </p>
        </div>
      </div>

      <p className="mt-6 text-sm leading-7 text-gray-600">
        {desc}
      </p>

      <ul className="mt-6 grid gap-3 text-sm text-gray-700">
        {items.map((item) => (
          <li key={item} className="flex gap-3">
            <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-gray-400" />
            <span className="leading-6">{item}</span>
          </li>
        ))}
      </ul>
    </article>
  );
}
