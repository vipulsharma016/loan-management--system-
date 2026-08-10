"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";

import AdminNav from "@/components/AdminNav";
import { adminRequest } from "@/lib/adminApi";

type Lead = {
  id: number;
  full_name: string;
  mobile_number: string;
  email: string;
  date_of_birth: string;
  city: string;
  pincode: string;

  loan_type: string;
  employment_type: string;
  monthly_income: number;
  loan_amount: number;
  property_value: number;

  credit_score: number | null;
  bre_status: string | null;
  rejection_reasons: string | null;
  created_at: string;
};

export default function LeadDetailsPage() {
  const params = useParams();
  const router = useRouter();

  const [lead, setLead] = useState<Lead | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadLead() {
      try {
        const data = await adminRequest(
          `/api/admin/leads/${params.id}`
        );

        setLead(data);
      } catch {
        setError("Unable to load lead");
      }
    }

    loadLead();
  }, [params.id]);

  return (
    <>
      <AdminNav />

      <main className="min-h-screen bg-gray-100 p-6">
        <div className="mx-auto max-w-4xl">

          <button
            onClick={() =>
              router.push("/admin/leads")
            }
            className="mb-5 text-blue-600"
          >
            ← Back to Leads
          </button>

          {error && (
            <div className="rounded-lg bg-red-100 p-4 text-red-700">
              {error}
            </div>
          )}

          {!lead ? (
            <p>Loading...</p>
          ) : (
            <div className="rounded-xl bg-white p-6 shadow">

              <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">
                  Lead #{lead.id}
                </h1>

                <span
                  className={
                    lead.bre_status === "Eligible"
                      ? "font-semibold text-green-600"
                      : "font-semibold text-red-600"
                  }
                >
                  {lead.bre_status}
                </span>
              </div>

              <Section title="Customer Details">
                <Row label="Full Name" value={lead.full_name} />
                <Row label="Mobile" value={lead.mobile_number} />
                <Row label="Email" value={lead.email} />
                <Row label="Date of Birth" value={lead.date_of_birth} />
                <Row label="City" value={lead.city} />
                <Row label="Pincode" value={lead.pincode} />
              </Section>

              <Section title="Loan Details">
                <Row label="Loan Type" value={lead.loan_type} />
                <Row label="Employment" value={lead.employment_type} />

                <Row
                  label="Monthly Income"
                  value={`₹${Number(
                    lead.monthly_income
                  ).toLocaleString("en-IN")}`}
                />

                <Row
                  label="Loan Amount"
                  value={`₹${Number(
                    lead.loan_amount
                  ).toLocaleString("en-IN")}`}
                />

                <Row
                  label="Property Value"
                  value={`₹${Number(
                    lead.property_value
                  ).toLocaleString("en-IN")}`}
                />
              </Section>

              <Section title="Eligibility">
                <Row
                  label="Credit Score"
                  value={String(
                    lead.credit_score ?? "-"
                  )}
                />

                <Row
                  label="BRE Status"
                  value={lead.bre_status ?? "-"}
                />

                <Row
                  label="Rejection Reasons"
                  value={
                    lead.rejection_reasons ||
                    "None"
                  }
                />
              </Section>

            </div>
          )}
        </div>
      </main>
    </>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mt-8">
      <h2 className="border-b pb-2 text-lg font-semibold text-gray-900">
        {title}
      </h2>

      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {children}
      </div>
    </div>
  );
}

function Row({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div>
      <p className="text-sm text-gray-500">
        {label}
      </p>

      <p className="font-medium text-gray-900">
        {value}
      </p>
    </div>
  );
}