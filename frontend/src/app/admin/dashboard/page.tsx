"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import AdminNav from "@/components/AdminNav";

import {
  adminRequest,
  exportLeadsExcel,
} from "@/lib/adminApi";

type DashboardData = {
  total_leads: number;
  eligible_leads: number;
  rejected_leads: number;
  average_credit_score: number;

  recent_leads: {
    id: number;
    full_name: string;
    loan_type: string;
    bre_status: string | null;
    created_at?: string;
  }[];
};

export default function DashboardPage() {
  const router = useRouter();

  const [data, setData] =
    useState<DashboardData | null>(null);

  const [error, setError] =
    useState("");

  const [exporting, setExporting] =
    useState(false);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const result =
          await adminRequest(
            "/api/admin/dashboard"
          );

        setData(result);
      } catch (err) {
        if (
          err instanceof Error &&
          err.message === "Unauthorized"
        ) {
          router.push("/admin/login");
          return;
        }

        setError(
          "Unable to load dashboard"
        );
      }
    }

    loadDashboard();
  }, [router]);

  async function handleExport() {
    try {
      setExporting(true);
      setError("");

      await exportLeadsExcel();
    } catch (err) {
      if (
        err instanceof Error &&
        err.message === "Unauthorized"
      ) {
        router.push("/admin/login");
        return;
      }

      setError(
        "Unable to export leads"
      );
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <AdminNav />

      <main className="min-h-screen bg-gray-100 p-6 text-gray-900">

        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Dashboard
              </h1>

              <p className="mt-1 text-gray-600">
                Overview of loan applications and eligibility.
              </p>
            </div>

            <button
              onClick={handleExport}
              disabled={exporting}
              className="cursor-pointer rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-green-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {exporting
                ? "Exporting..."
                : "Export Leads to Excel"}
            </button>

          </div>

          {error && (
            <div className="mt-6 rounded-lg bg-red-100 p-4 text-red-700">
              {error}
            </div>
          )}

          {!data ? (
            <p className="mt-6 text-gray-600">
              Loading...
            </p>
          ) : (
            <>
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

                <StatCard
                  title="Total Leads"
                  value={data.total_leads}
                />

                <StatCard
                  title="Eligible Leads"
                  value={data.eligible_leads}
                  valueClass="text-green-600"
                />

                <StatCard
                  title="Rejected Leads"
                  value={data.rejected_leads}
                  valueClass="text-red-600"
                />

                <StatCard
                  title="Average Credit Score"
                  value={
                    data.average_credit_score
                  }
                  valueClass="text-blue-600"
                />

              </div>

              <div className="mt-8 rounded-xl bg-white p-6 shadow">

                <h2 className="text-xl font-semibold text-gray-900">
                  Recent Leads
                </h2>

                <div className="mt-4 overflow-x-auto">

                  <table className="w-full text-left text-gray-900">

                    <thead>
                      <tr className="border-b border-gray-200 text-sm text-gray-600">

                        <th className="px-3 py-3">
                          ID
                        </th>

                        <th className="px-3 py-3">
                          Customer
                        </th>

                        <th className="px-3 py-3">
                          Loan Type
                        </th>

                        <th className="px-3 py-3">
                          Status
                        </th>

                      </tr>
                    </thead>

                    <tbody className="text-gray-900">

                      {data.recent_leads.map(
                        (lead) => (
                          <tr
                            key={lead.id}
                            className="border-b border-gray-100 transition hover:bg-gray-50"
                          >

                            <td className="px-3 py-4 font-medium text-gray-900">
                              {lead.id}
                            </td>

                            <td className="px-3 py-4 font-medium text-gray-900">
                              {lead.full_name}
                            </td>

                            <td className="px-3 py-4 text-gray-800">
                              {lead.loan_type}
                            </td>

                            <td className="px-3 py-4">
                              <span
                                className={
                                  lead.bre_status ===
                                  "Eligible"
                                    ? "rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700"
                                    : "rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700"
                                }
                              >
                                {lead.bre_status ||
                                  "Pending"}
                              </span>
                            </td>

                          </tr>
                        )
                      )}

                    </tbody>
                  </table>

                </div>
              </div>
            </>
          )}

        </div>

      </main>
    </>
  );
}

function StatCard({
  title,
  value,
  valueClass = "text-gray-900",
}: {
  title: string;
  value: number;
  valueClass?: string;
}) {
  return (
    <div className="rounded-xl bg-white p-6 shadow transition duration-200 hover:-translate-y-1 hover:shadow-md">

      <p className="text-sm font-medium text-gray-500">
        {title}
      </p>

      <p
        className={`mt-2 text-3xl font-bold ${valueClass}`}
      >
        {value}
      </p>

    </div>
  );
}