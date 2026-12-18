
"use client";

import { FormEvent } from "react";

const COMPANY_EMAIL = "adm.buanamulya@gmail.com";

export default function ContactPage() {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = new FormData(form);

    const subject = `Project Inquiry - ${data.get("company") || data.get("name")}`;

    const body = `
PROJECT INQUIRY / REQUEST FOR QUOTATION

Full Name:
${data.get("name")}

Company / Organization:
${data.get("company")}

Email:
${data.get("email")}

Phone / WhatsApp:
${data.get("phone")}

Project Type:
${data.get("projectType")}

Project Location:
${data.get("location")}

Estimated Timeline:
${data.get("timeline")}

Project Description:
${data.get("description")}

Drawing / Document Link:
${data.get("attachment") || "-"}

Sent through the PT Bhaskara Buana Mulya website.
`;

    const mailto = `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;

    window.location.href = mailto;
  }

  return (
    <section className="bg-gray-50">
      <div className="container-bbm py-20 lg:py-28">
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">

          {/* LEFT: COMPANY INFORMATION */}
          <div className="max-w-xl">
            <span className="badge">
              CONTACT • HUBUNGI KAMI
            </span>

            <h1 className="mt-6">
              Let's Discuss
              <span className="block">
                Your Project Requirements
              </span>
            </h1>

            <p className="mt-6 text-lg leading-relaxed text-gray-800">
              Diskusikan kebutuhan proyek konstruksi dan engineering
              Anda bersama PT Bhaskara Buana Mulya.
              Kami terbuka untuk pembahasan scope pekerjaan,
              kebutuhan teknis, procurement, dan rencana pelaksanaan
              proyek.
            </p>

            <p className="mt-4 text-sm leading-relaxed text-gray-600">
              Setiap inquiry dapat mencakup project scope,
              technical requirements, project location,
              estimated schedule, serta kebutuhan koordinasi
              pelaksanaan.
            </p>

            {/* COMPANY INFORMATION */}
            <div className="mt-12 space-y-6 text-sm text-gray-700">

              <div>
                <p className="text-xs uppercase tracking-widest text-gray-400">
                  Company
                </p>
                <p className="mt-1 font-medium">
                  PT Bhaskara Buana Mulya
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-gray-400">
                  Office Address
                </p>
                <p className="mt-1 leading-relaxed">
                  Jl. Raya Kedaung, RT.002/RW.004
                  <br />
                  Cimuning, Kec. Mustika Jaya
                  <br />
                  Kota Bekasi, Jawa Barat 17155
                </p>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-gray-400">
                  Office Phone
                </p>
                <a
                  href="tel:+622138716066"
                  className="mt-1 inline-block hover:underline"
                >
                  +62 21 3871 6066
                </a>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-gray-400">
                  WhatsApp
                </p>
                <a
                  href="https://wa.me/6281297396612?text=Halo%20PT%20Bhaskara%20Buana%20Mulya,%20saya%20ingin%20mendiskusikan%20kebutuhan%20proyek."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block hover:underline"
                >
                  +62 812 9739 6612
                </a>
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-gray-400">
                  Email
                </p>
                <a
                  href={`mailto:${COMPANY_EMAIL}`}
                  className="mt-1 inline-block hover:underline"
                >
                  {COMPANY_EMAIL}
                </a>
              </div>

            </div>
          </div>

          {/* RIGHT: RFQ FORM */}
          <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-gray-500">
              PROJECT INQUIRY
            </span>

            <h2 className="mt-2">
              Request for Quotation
            </h2>

            <p className="mt-3 text-sm leading-relaxed text-gray-600">
              Lengkapi informasi berikut untuk memberikan gambaran
              awal mengenai kebutuhan proyek Anda.
            </p>

            <form
              onSubmit={handleSubmit}
              className="mt-8 grid gap-5"
            >
              <Input
                name="name"
                placeholder="Full Name"
                required
              />

              <Input
                name="company"
                placeholder="Company / Organization"
                required
              />

              <Input
                name="email"
                type="email"
                placeholder="Business Email Address"
                required
              />

              <Input
                name="phone"
                type="tel"
                placeholder="Phone / WhatsApp Number"
                required
              />

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Project Type
                </label>

                <select
                  name="projectType"
                  className="form-input"
                  required
                  defaultValue=""
                >
                  <option value="" disabled>
                    Select Project Type
                  </option>
                  <option>General Contracting</option>
                  <option>Civil & Structural Works</option>
                  <option>MEP Engineering</option>
                  <option>Interior Fit-Out</option>
                  <option>Renovation & Brownfield Works</option>
                  <option>Industrial Supply & Procurement</option>
                  <option>Other</option>
                </select>
              </div>

              <Input
                name="location"
                placeholder="Project Location"
                required
              />

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Estimated Project Timeline
                </label>

                <select
                  name="timeline"
                  className="form-input"
                  defaultValue=""
                >
                  <option value="">
                    Select Estimated Timeline
                  </option>
                  <option>Immediate / Urgent</option>
                  <option>Within 1–3 Months</option>
                  <option>Within 3–6 Months</option>
                  <option>More than 6 Months</option>
                  <option>Under Planning</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Project Description
                </label>

                <textarea
                  name="description"
                  className="form-input min-h-[160px]"
                  placeholder="Describe your project scope, technical requirements, estimated quantity, or other relevant information..."
                  required
                />
              </div>

              <Input
                name="attachment"
                type="url"
                placeholder="Drawing / Document Link (Optional)"
              />

              <button
                type="submit"
                className="btn-primary mt-2 w-full px-8 py-4"
              >
                Send Project Inquiry
              </button>

              <p className="text-xs leading-relaxed text-gray-500">
                Dengan mengirimkan inquiry, Anda menyetujui bahwa
                informasi kontak dan detail proyek digunakan untuk
                keperluan komunikasi terkait permintaan Anda.
              </p>
            </form>

            <div className="mt-6 border-t border-gray-100 pt-5">
              <p className="text-sm text-gray-600">
                Prefer WhatsApp?
              </p>

              <a
                href="https://wa.me/6281297396612?text=Halo%20PT%20Bhaskara%20Buana%20Mulya,%20saya%20ingin%20mendiskusikan%20kebutuhan%20proyek."
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex font-medium text-gray-900 hover:underline"
              >
                Contact our team via WhatsApp →
              </a>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}

function Input({
  name,
  type = "text",
  placeholder,
  required = false,
}: {
  name: string;
  type?: string;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <input
      name={name}
      type={type}
      placeholder={placeholder}
      required={required}
      className="form-input"
    />
  );
}
