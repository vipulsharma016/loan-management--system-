"use client";

import {
  useEffect,
  useMemo,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import AdminNav from "@/components/AdminNav";

import {
  adminRequest,
  exportLeadsExcel,
} from "@/lib/adminApi";

type Lead = {
  id: number;
  full_name: string;
  mobile_number: string;
  loan_type: string;
  credit_score: number | null;
  bre_status: string | null;
  created_at: string;
};

export default function LeadsPage() {
  const router = useRouter();

  const [leads, setLeads] =
    useState<Lead[]>([]);

  const [search, setSearch] =
    useState("");

  const [statusFilter, setStatusFilter] =
    useState("");

  const [loanFilter, setLoanFilter] =
    useState("");

  const [page, setPage] =
    useState(1);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [deletingId, setDeletingId] =
    useState<number | null>(null);

  const [exporting, setExporting] =
    useState(false);

  const pageSize = 5;

  async function loadLeads() {
    try {
      setError("");

      const result =
        await adminRequest(
          "/api/admin/leads"
        );

      setLeads(result.leads);
    } catch (err) {
      if (
        err instanceof Error &&
        err.message === "Unauthorized"
      ) {
        router.push("/admin/login");
        return;
      }

      setError(
        "Unable to load leads"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLeads();
  }, []);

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

  async function deleteLead(
    lead: Lead
  ) {
    const confirmed =
      window.confirm(
        `Are you sure you want to delete ${lead.full_name}'s application?`
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(lead.id);
      setError("");

      await adminRequest(
        `/api/admin/leads/${lead.id}`,
        {
          method: "DELETE",
        }
      );

      setLeads(
        (currentLeads) =>
          currentLeads.filter(
            (item) =>
              item.id !== lead.id
          )
      );
    } catch (err) {
      if (
        err instanceof Error &&
        err.message === "Unauthorized"
      ) {
        router.push("/admin/login");
        return;
      }

      setError(
        "Unable to delete lead"
      );
    } finally {
      setDeletingId(null);
    }
  }

  const filteredLeads =
    useMemo(() => {
      return leads.filter((lead) => {
        const matchesSearch =
          lead.full_name
            .toLowerCase()
            .includes(
              search.toLowerCase()
            ) ||
          lead.mobile_number.includes(
            search
          );

        const matchesStatus =
          !statusFilter ||
          lead.bre_status ===
            statusFilter;

        const matchesLoan =
          !loanFilter ||
          lead.loan_type ===
            loanFilter;

        return (
          matchesSearch &&
          matchesStatus &&
          matchesLoan
        );
      });
    }, [
      leads,
      search,
      statusFilter,
      loanFilter,
    ]);

  const totalPages = Math.max(
    1,
    Math.ceil(
      filteredLeads.length /
        pageSize
    )
  );

  const safePage = Math.min(
    page,
    totalPages
  );

  const start =
    (safePage - 1) *
    pageSize;

  const displayedLeads =
    filteredLeads.slice(
      start,
      start + pageSize
    );

  function updateSearch(
    value: string
  ) {
    setSearch(value);
    setPage(1);
  }

  function updateStatus(
    value: string
  ) {
    setStatusFilter(value);
    setPage(1);
  }

  function updateLoan(
    value: string
  ) {
    setLoanFilter(value);
    setPage(1);
  }

  return (
    <>
      <AdminNav />

      <main className="min-h-screen bg-gray-100 p-6 text-gray-900">

        <div className="mx-auto max-w-7xl">

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Lead Management
              </h1>

              <p className="mt-1 text-gray-600">
                View and manage customer loan applications.
              </p>
            </div>

            <button
              onClick={handleExport}
              disabled={exporting}
              className="cursor-pointer rounded-lg bg-green-600 px-5 py-2.5 font-semibold text-white shadow-sm transition hover:bg-green-700 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {exporting
                ? "Exporting..."
                : "Export Excel"}
            </button>

          </div>

          <div className="mt-6 grid gap-4 rounded-xl bg-white p-5 shadow md:grid-cols-3">

            <input
              type="text"
              placeholder="Search by name or mobile"
              value={search}
              onChange={(event) =>
                updateSearch(
                  event.target.value
                )
              }
              className="rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                updateStatus(
                  event.target.value
                )
              }
              className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">
                All Statuses
              </option>

              <option value="Eligible">
                Eligible
              </option>

              <option value="Not Eligible">
                Not Eligible
              </option>
            </select>

            <select
              value={loanFilter}
              onChange={(event) =>
                updateLoan(
                  event.target.value
                )
              }
              className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="">
                All Loan Types
              </option>

              <option value="Home Loan">
                Home Loan
              </option>

              <option value="Loan Against Property">
                Loan Against Property
              </option>

            </select>

          </div>

          {error && (
            <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow">

            {loading ? (
              <p className="p-6 text-gray-600">
                Loading leads...
              </p>
            ) : (
              <table className="w-full text-left text-gray-900">

                <thead className="bg-gray-50 text-sm text-gray-600">
                  <tr>
                    <th className="px-4 py-3">
                      Lead ID
                    </th>

                    <th className="px-4 py-3">
                      Customer
                    </th>

                    <th className="px-4 py-3">
                      Mobile
                    </th>

                    <th className="px-4 py-3">
                      Loan Type
                    </th>

                    <th className="px-4 py-3">
                      Credit Score
                    </th>

                    <th className="px-4 py-3">
                      BRE Status
                    </th>

                    <th className="px-4 py-3">
                      Created
                    </th>

                    <th className="px-4 py-3">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody>

                  {displayedLeads.map(
                    (lead) => (
                      <tr
                        key={lead.id}
                        className="border-t border-gray-100 text-sm transition hover:bg-gray-50"
                      >

                        <td className="px-4 py-4 font-medium text-gray-900">
                          {lead.id}
                        </td>

                        <td className="px-4 py-4 font-medium text-gray-900">
                          {lead.full_name}
                        </td>

                        <td className="px-4 py-4 text-gray-800">
                          {lead.mobile_number}
                        </td>

                        <td className="px-4 py-4 text-gray-800">
                          {lead.loan_type}
                        </td>

                        <td className="px-4 py-4 font-medium text-gray-900">
                          {lead.credit_score ??
                            "-"}
                        </td>

                        <td className="px-4 py-4">

                          <span
                            className={
                              lead.bre_status ===
                              "Eligible"
                                ? "rounded-full bg-green-100 px-3 py-1 font-semibold text-green-700"
                                : "rounded-full bg-red-100 px-3 py-1 font-semibold text-red-700"
                            }
                          >
                            {lead.bre_status ||
                              "Pending"}
                          </span>

                        </td>

                        <td className="px-4 py-4 text-gray-700">
                          {new Date(
                            lead.created_at
                          ).toLocaleDateString()}
                        </td>

                        <td className="px-4 py-4">

                          <div className="flex items-center gap-3">

                            <button
                              onClick={() =>
                                router.push(
                                  `/admin/leads/${lead.id}`
                                )
                              }
                              className="cursor-pointer rounded-md px-2 py-1 font-semibold text-blue-600 transition hover:bg-blue-50 hover:text-blue-800"
                            >
                              View
                            </button>

                            <button
                              onClick={() =>
                                deleteLead(
                                  lead
                                )
                              }
                              disabled={
                                deletingId ===
                                lead.id
                              }
                              className="cursor-pointer rounded-md px-2 py-1 font-semibold text-red-600 transition hover:bg-red-50 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {deletingId ===
                              lead.id
                                ? "Deleting..."
                                : "Delete"}
                            </button>

                          </div>

                        </td>
                      </tr>
                    )
                  )}

                  {displayedLeads.length ===
                    0 && (
                    <tr>
                      <td
                        colSpan={8}
                        className="px-4 py-10 text-center text-gray-500"
                      >
                        No leads found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>
            )}

          </div>

          {!loading && (
            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <p className="text-sm text-gray-600">
                Showing{" "}
                {displayedLeads.length} of{" "}
                {filteredLeads.length} leads
              </p>

              <div className="flex items-center gap-3">

                <button
                  disabled={
                    safePage === 1
                  }
                  onClick={() =>
                    setPage((old) =>
                      Math.max(
                        1,
                        old - 1
                      )
                    )
                  }
                  className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="text-sm text-gray-600">
                  Page {safePage} of{" "}
                  {totalPages}
                </span>

                <button
                  disabled={
                    safePage >=
                    totalPages
                  }
                  onClick={() =>
                    setPage((old) =>
                      Math.min(
                        totalPages,
                        old + 1
                      )
                    )
                  }
                  className="cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>

              </div>

            </div>
          )}

        </div>
      </main>
    </>
  );
}