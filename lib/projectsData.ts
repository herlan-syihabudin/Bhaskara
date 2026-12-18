
export type ProjectImage = {
  src: string;
  alt: string;
};

export type Project = {
  slug: string;
  title: string;
  category: string;
  role: string;
  year?: string;
  overview: string;
  desc: string;
  scope: string[];
  execution: string[];
  images: ProjectImage[];
};

export const projects: Project[] = [
  {
    slug: "industrial-plant-construction",
    title: "Industrial Plant Construction",
    category: "Industrial Construction",
    role: "Main Contractor",

    overview:
      "PT Bhaskara Buana Mulya bertindak sebagai Main Contractor dalam pekerjaan konstruksi fasilitas industri. Pelaksanaan proyek mencakup pekerjaan struktur, konstruksi, serta koordinasi berbagai aktivitas pekerjaan di lingkungan fasilitas industri.",

    desc:
      "Pekerjaan konstruksi fasilitas industri yang melibatkan koordinasi pekerjaan sipil, struktur, dan aktivitas lapangan dengan memperhatikan kebutuhan operasional fasilitas.",

    scope: [
      "Foundation and substructure works",
      "Structural steel fabrication and erection",
      "Concrete slabs and supporting structures",
      "Coordination of construction activities within industrial facilities",
    ],

    execution: [
      "Perencanaan dan pengaturan tahapan pelaksanaan pekerjaan",
      "Koordinasi pekerjaan struktur dan konstruksi di lapangan",
      "Pengaturan aktivitas pekerjaan dengan mempertimbangkan operasional fasilitas",
      "Pemantauan progres dan koordinasi dengan perwakilan klien",
    ],

    images: [
      {
        src: "/projects/factory-bekasi/overview-knt21.jpg",
        alt:
          "Industrial plant construction in Bekasi - overall factory and warehouse view",
      },
      {
        src: "/projects/factory-bekasi/industrial-2.jpg",
        alt:
          "Industrial plant construction - steel structure erection",
      },
      {
        src: "/projects/factory-bekasi/industrial-3.jpg",
        alt:
          "Industrial plant construction - construction activities at project site",
      },
    ],
  },

  {
    slug: "commercial-office-fit-out",
    title: "Commercial Office Fit-Out",
    category: "Interior & MEP Works",
    role: "Main Contractor",

    overview:
      "PT Bhaskara Buana Mulya bertindak sebagai Main Contractor dalam pekerjaan interior dan fit-out area perkantoran komersial. Proyek ini mencakup koordinasi pekerjaan arsitektural, interior, dan sistem Mechanical, Electrical & Plumbing (MEP).",

    desc:
      "Pekerjaan fit-out perkantoran yang mengintegrasikan pekerjaan interior dan instalasi MEP melalui koordinasi antarbidang pekerjaan.",

    scope: [
      "Partitioning, ceiling, and architectural finishing works",
      "Interior and MEP coordination",
      "Lighting, power, and low-voltage systems",
      "Final inspection and project handover",
    ],

    execution: [
      "Koordinasi gambar kerja dan kebutuhan teknis antarbidang",
      "Pengaturan urutan pekerjaan interior dan MEP",
      "Pemeriksaan hasil pekerjaan dan penyelesaian pekerjaan akhir",
      "Koordinasi proses penyelesaian dan serah terima pekerjaan",
    ],

    images: [
      {
        src: "/projects/factory-bekasi/office-1.jpg",
        alt:
          "Commercial office fit-out - interior finishing works",
      },
      {
        src: "/projects/office-2.jpg",
        alt:
          "Commercial office fit-out - MEP installation",
      },
    ],
  },

  {
    slug: "power-electrical-upgrade",
    title: "Power & Electrical Upgrade",
    category: "Electrical Engineering",
    role: "Main Contractor",

    overview:
      "PT Bhaskara Buana Mulya bertindak sebagai Main Contractor dalam pekerjaan peningkatan sistem kelistrikan fasilitas. Lingkup proyek mencakup pekerjaan distribusi daya, instalasi panel, pengelolaan kabel, serta pengujian sistem kelistrikan.",

    desc:
      "Pekerjaan peningkatan sistem kelistrikan untuk mendukung kebutuhan distribusi daya dan operasional fasilitas melalui pelaksanaan dan koordinasi pekerjaan elektrikal.",

    scope: [
      "Power distribution system upgrade",
      "Electrical panel installation",
      "Cable installation and management",
      "Electrical testing and commissioning",
    ],

    execution: [
      "Koordinasi pekerjaan instalasi sistem kelistrikan",
      "Pengaturan pelaksanaan pekerjaan dan aktivitas di area fasilitas",
      "Pemeriksaan dan pengujian sistem kelistrikan",
      "Koordinasi dokumentasi teknis dan proses serah terima",
    ],

    images: [
      {
        src: "/projects/electrical-1.jpg",
        alt:
          "Power and electrical upgrade - electrical panel installation",
      },
      {
        src: "/projects/electrical-2.jpg",
        alt:
          "Power and electrical upgrade - electrical system testing",
      },
    ],
  },
];
