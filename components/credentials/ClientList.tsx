
const clients = [
  "PT JX Nippon Oil Indonesia",
  "PT Agel Langgeng",
  "PT Haldin Pacific Indonesia",
  "PT Hanes Supply Chain Indonesia",
  "PT Precision Tools Service Indonesia",
  "PT Meiwa Kogyo Indonesia",
  "PT Uyemura Indonesia",
  "PT Asahi Synchrotech Indonesia",
  "PT Prima Gerbang Persada",
  "PT Mega Detos Utama",
  "PT Surya Pekalongan",
  "PT Indolakto Indonesia",
  "PT Trouw Nutrition Indonesia",
  "PT Fuji Precision Tool Indonesia",
  "PT Mada Wirti Tunggal",
  "PT Amcor Flexibles Indonesia",
  "PT Menarini Indria Laboratories",
  "PT Aptiv Components Indonesia",
  "PT Sari Takagi Elok Produk",
  "PT Greenland Metal Stamping Indonesia",
  "PT Sinarmas Land",
  "PT Toa Coating Indonesia",
  "PT Pacinesia Chemical Industry",
  "PT Bima Bisaloy",
  "PT Summarecon Agung Tbk",
  "PT H-One Kogi Prima Auto Technologies Indonesia",
  "PT Mory Industries Indonesia",
  "PT Karya Bangun Mandiri Persada",
  "PT Monaco Residence",
  "PT Catur Sentosa",
  "PT Gunze Socks Indonesia",
  "PT Dai Saburi Indonesia",
  "PT Multi Karya Gemilang Utama",
  "PT Shinto Kogyo Indonesia",
  "PT Bagus Jaya Sukses",
  "PT Kino Indonesia",
  "PT KNT 21",
  "RI 1 Indonesia",
  "Universitas Negeri Jakarta",
  "PT Modena Energy",
  "PT Kawasaki Motor Indonesia",
  "PT Natura Aromatik Nusantara",
];

export default function ClientList() {
  return (
    <section className="border-t border-gray-200 bg-white">
      <div className="container-bbm py-20 md:py-28">

        {/* HEADER */}
        <div className="max-w-3xl">
          <span className="badge">
            CLIENTS & BUSINESS PARTNERS
          </span>

          <h1 className="mt-4">
            Pengalaman Kerja Sama
            <span className="block">
              dengan Berbagai Organisasi
            </span>
          </h1>

          <p className="mt-5 max-w-2xl text-sm leading-relaxed text-gray-600">
            PT Bhaskara Buana Mulya telah menjalin hubungan kerja
            dan mendukung berbagai kebutuhan proyek di sektor
            industri, manufaktur, properti, komersial, dan institusi
            di Indonesia.
          </p>

          <p className="mt-3 text-sm leading-relaxed text-gray-500">
            Berikut merupakan pilihan organisasi yang tercantum
            dalam rekam jejak kerja sama perusahaan.
          </p>
        </div>

        {/* CLIENT GRID */}
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:mt-20 lg:grid-cols-3">
          {clients.map((client) => (
            <div
              key={client}
              className="flex min-h-[76px] items-center gap-3
                         rounded-xl border border-gray-200 bg-white
                         px-5 py-4 transition-colors duration-200
                         hover:border-[color:var(--bbm-green)]"
            >
              <span
                aria-hidden="true"
                className="h-2 w-2 flex-shrink-0 rounded-full"
                style={{ backgroundColor: "#F4C430" }}
              />

              <span className="text-sm font-medium leading-relaxed text-gray-800">
                {client}
              </span>
            </div>
          ))}
        </div>

        {/* CONFIDENTIALITY */}
        <div className="mt-14 max-w-3xl border-t border-gray-200 pt-8 md:mt-16">
          <p className="text-xs leading-relaxed text-gray-500">
            Informasi organisasi ditampilkan sebagai referensi
            pengalaman kerja sama perusahaan. Detail lingkup
            pekerjaan, dokumentasi proyek, dan referensi terkait
            dapat disampaikan sesuai izin pengungkapan serta
            ketentuan kerahasiaan yang berlaku.
          </p>
        </div>

      </div>
    </section>
  );
}
