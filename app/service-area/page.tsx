
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Area Layanan | General Contractor & Engineering Indonesia",
  description:
    "PT Bhaskara Buana Mulya melayani proyek konstruksi, General Contractor, Civil & Structural, serta MEP di Jabodetabek dan berbagai wilayah Indonesia.",
  alternates: {
    canonical: "https://bhaskara-lqtk.vercel.app/service-area",
  },
  openGraph: {
    title: "Area Layanan | PT Bhaskara Buana Mulya",
    description:
      "Cakupan layanan konstruksi dan engineering PT Bhaskara Buana Mulya untuk proyek industri dan komersial.",
    url: "https://bhaskara-lqtk.vercel.app/service-area",
    locale: "id_ID",
    type: "website",
  },
};

export default function ServiceAreaPage() {
  return (
    <section className="bg-white">
      <div className="container-bbm max-w-5xl py-28">

        <span className="badge">SERVICE AREA • AREA LAYANAN</span>

        <h1 className="mt-6">
          Cakupan Layanan Konstruksi dan Engineering
          <span className="block">
            Jabodetabek, Jawa & Indonesia
          </span>
        </h1>

        <p className="mt-8 max-w-3xl text-lg text-gray-800">
          PT Bhaskara Buana Mulya menyediakan layanan General Contractor
          dan Engineering untuk proyek industri maupun komersial.
          Dengan basis operasional di Bekasi, kami mendukung pelaksanaan
          proyek di wilayah Jabodetabek serta berbagai daerah lainnya
          sesuai lingkup pekerjaan dan kebutuhan mobilisasi.
        </p>

        {/* JABODETABEK */}
        <div className="card mt-20 p-10">
          <span className="text-sm font-semibold tracking-wider text-gray-500">
            PRIMARY SERVICE AREA
          </span>

          <h2 className="mt-3 text-xl font-semibold">
            Jabodetabek – Wilayah Layanan Utama
          </h2>

          <p className="mt-4 text-gray-600">
            Berbasis di Bekasi, kami memprioritaskan layanan konstruksi
            dan engineering untuk kawasan industri, manufaktur,
            pergudangan, serta fasilitas komersial di wilayah Jabodetabek.
          </p>

          <ul className="mt-6 grid gap-3 text-sm md:grid-cols-2">
            <li>Bekasi dan kawasan industri Cikarang</li>
            <li>Jakarta dan fasilitas perkantoran komersial</li>
            <li>Tangerang dan kawasan BSD</li>
            <li>Depok dan Bogor</li>
          </ul>
        </div>

        {/* JAVA */}
        <div className="card mt-12 p-10">
          <span className="text-sm font-semibold tracking-wider text-gray-500">
            REGIONAL PROJECT COVERAGE
          </span>

          <h2 className="mt-3 text-xl font-semibold">
            Cakupan Proyek di Pulau Jawa
          </h2>

          <p className="mt-4 text-gray-600">
            Kami juga membuka dukungan pelaksanaan proyek di berbagai
            wilayah Pulau Jawa. Kesiapan pekerjaan, sumber daya,
            pengadaan material, dan mobilisasi disesuaikan dengan
            karakteristik serta kebutuhan setiap proyek.
          </p>

          <ul className="mt-6 grid gap-3 text-sm md:grid-cols-2">
            <li>Jawa Barat dan kawasan industri sekitarnya</li>
            <li>Jawa Tengah dan fasilitas manufaktur</li>
            <li>Jawa Timur dan proyek industri serta logistik</li>
          </ul>
        </div>

        {/* INDONESIA */}
        <div className="card mt-12 p-10">
          <span className="text-sm font-semibold tracking-wider text-gray-500">
            SELECTED PROJECT COVERAGE
          </span>

          <h2 className="mt-3 text-xl font-semibold">
            Dukungan Proyek di Berbagai Wilayah Indonesia
          </h2>

          <p className="mt-4 text-gray-600">
            Untuk kebutuhan tertentu, BBM dapat mempertimbangkan
            pelaksanaan proyek di luar Pulau Jawa berdasarkan lingkup
            pekerjaan, kebutuhan teknis, sumber daya, dan rencana
            mobilisasi yang disepakati bersama klien.
          </p>

          <ul className="mt-6 grid gap-3 text-sm md:grid-cols-2">
            <li>Konstruksi fasilitas industri dan manufaktur</li>
            <li>Bangunan komersial dan fasilitas institusi</li>
            <li>Plant expansion dan facility modification</li>
            <li>Mechanical, Electrical & Plumbing (MEP) works</li>
          </ul>
        </div>

        {/* CROSS LINKS */}
        <div className="mt-20">
          <h2 className="text-xl font-semibold">
            Informasi Layanan dan Proyek BBM
          </h2>

          <p className="mt-3 max-w-2xl text-gray-600">
            Pelajari lingkup layanan, pengalaman pelaksanaan proyek,
            dan konsultasikan kebutuhan konstruksi atau engineering
            perusahaan Anda.
          </p>

          <div className="mt-8 flex flex-wrap gap-6 text-sm">
            <Link href="/services" className="border-b font-medium">
              Lihat Layanan →
            </Link>

            <Link href="/projects" className="border-b font-medium">
              Lihat Pengalaman Proyek →
            </Link>

            <Link href="/contact" className="border-b font-medium">
              Konsultasikan Proyek →
            </Link>
          </div>
        </div>

        <p className="mt-10 max-w-3xl text-xs text-gray-500">
          Informasi referensi proyek dan lokasi pekerjaan ditampilkan
          secara umum dengan tetap memperhatikan kerahasiaan informasi
          klien serta ketentuan Non-Disclosure Agreement (NDA).
        </p>
      </div>
    </section>
  );
}
