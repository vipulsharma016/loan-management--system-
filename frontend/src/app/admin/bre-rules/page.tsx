"use client";

import {
  FormEvent,
  useEffect,
  useState,
} from "react";

import { useRouter } from "next/navigation";

import AdminNav from "@/components/AdminNav";
import { adminRequest } from "@/lib/adminApi";

type Rule = {
  id: number;
  field_name: string;
  operator: string;
  value: number;
  rejection_message: string;
  is_active: boolean;
};

type RuleForm = {
  field_name: string;
  operator: string;
  value: string;
  rejection_message: string;
  is_active: boolean;
};

const emptyForm: RuleForm = {
  field_name: "",
  operator: "",
  value: "",
  rejection_message: "",
  is_active: true,
};

export default function BRERulesPage() {
  const router = useRouter();

  const [rules, setRules] =
    useState<Rule[]>([]);

  const [editingRule, setEditingRule] =
    useState<Rule | null>(null);

  const [form, setForm] =
    useState<RuleForm>(emptyForm);

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [deletingId, setDeletingId] =
    useState<number | null>(null);

  const [changingStatusId, setChangingStatusId] =
    useState<number | null>(null);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState("");

  async function loadRules() {
    try {
      setError("");

      const result = await adminRequest(
        "/api/admin/bre-rules"
      );

      setRules(result.rules);
    } catch (err) {
      if (
        err instanceof Error &&
        err.message === "Unauthorized"
      ) {
        router.push("/admin/login");
        return;
      }

      setError(
        "Unable to load BRE rules"
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRules();
  }, []);

  function startEditing(rule: Rule) {
    setEditingRule(rule);

    setForm({
      field_name: rule.field_name,
      operator: rule.operator,
      value: String(rule.value),
      rejection_message:
        rule.rejection_message,
      is_active: rule.is_active,
    });

    setError("");
    setSuccess("");

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  function cancelEditing() {
    setEditingRule(null);
    setForm(emptyForm);
    setError("");
    setSuccess("");
  }

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setSuccess("");

    const payload = {
      field_name: form.field_name,
      operator: form.operator,
      value: Number(form.value),
      rejection_message:
        form.rejection_message,
      is_active: form.is_active,
    };

    try {
      if (editingRule) {
        await adminRequest(
          `/api/admin/bre-rules/${editingRule.id}`,
          {
            method: "PUT",
            body: JSON.stringify(payload),
          }
        );

        setSuccess(
          "BRE rule updated successfully."
        );
      } else {
        await adminRequest(
          "/api/admin/bre-rules",
          {
            method: "POST",
            body: JSON.stringify(payload),
          }
        );

        setSuccess(
          "BRE rule created successfully."
        );
      }

      setEditingRule(null);
      setForm(emptyForm);

      await loadRules();
    } catch (err) {
      if (
        err instanceof Error &&
        err.message === "Unauthorized"
      ) {
        router.push("/admin/login");
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save rule"
      );
    } finally {
      setSaving(false);
    }
  }

  async function toggleRuleStatus(
    rule: Rule
  ) {
    try {
      setChangingStatusId(rule.id);
      setError("");
      setSuccess("");

      await adminRequest(
        `/api/admin/bre-rules/${rule.id}`,
        {
          method: "PUT",
          body: JSON.stringify({
            field_name:
              rule.field_name,

            operator:
              rule.operator,

            value:
              Number(rule.value),

            rejection_message:
              rule.rejection_message,

            is_active:
              !rule.is_active,
          }),
        }
      );

      setSuccess(
        rule.is_active
          ? "BRE rule deactivated successfully."
          : "BRE rule activated successfully."
      );

      await loadRules();
    } catch (err) {
      if (
        err instanceof Error &&
        err.message === "Unauthorized"
      ) {
        router.push("/admin/login");
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Unable to change rule status"
      );
    } finally {
      setChangingStatusId(null);
    }
  }

  async function deleteRule(
    rule: Rule
  ) {
    const confirmed =
      window.confirm(
        `Delete the rule "${formatFieldName(
          rule.field_name
        )} ${rule.operator} ${rule.value}"?`
      );

    if (!confirmed) {
      return;
    }

    try {
      setDeletingId(rule.id);
      setError("");
      setSuccess("");

      await adminRequest(
        `/api/admin/bre-rules/${rule.id}`,
        {
          method: "DELETE",
        }
      );

      setSuccess(
        "BRE rule deleted successfully."
      );

      if (
        editingRule?.id === rule.id
      ) {
        setEditingRule(null);
        setForm(emptyForm);
      }

      await loadRules();
    } catch (err) {
      if (
        err instanceof Error &&
        err.message === "Unauthorized"
      ) {
        router.push("/admin/login");
        return;
      }

      setError(
        err instanceof Error
          ? err.message
          : "Unable to delete rule"
      );
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <>
      <AdminNav />

      <main className="min-h-screen bg-gray-100 p-6 text-gray-900">

        <div className="mx-auto max-w-6xl">

          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              BRE Management
            </h1>

            <p className="mt-1 text-gray-600">
              Configure the eligibility rules used
              for future loan applications.
            </p>
          </div>

          {error && (
            <div className="mt-5 rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
              {success}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="mt-6 rounded-xl bg-white p-6 shadow"
          >

            <div className="mb-5 flex items-center justify-between">

              <h2 className="text-xl font-semibold text-gray-900">
                {editingRule
                  ? `Edit Rule #${editingRule.id}`
                  : "Add BRE Rule"}
              </h2>

              {editingRule && (
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="cursor-pointer rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
                >
                  Cancel Edit
                </button>
              )}

            </div>

            <div className="grid gap-5 md:grid-cols-2">

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-800">
                  Field
                </label>

                <select
                  required
                  value={form.field_name}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      field_name:
                        event.target.value,
                    })
                  }
                  className="w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">
                    Select Field
                  </option>

                  <option value="age">
                    Age
                  </option>

                  <option value="monthly_income">
                    Monthly Income
                  </option>

                  <option value="credit_score">
                    Credit Score
                  </option>

                  <option value="loan_to_property_ratio">
                    Loan / Property Ratio
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-800">
                  Operator
                </label>

                <select
                  required
                  value={form.operator}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      operator:
                        event.target.value,
                    })
                  }
                  className="w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">
                    Select Operator
                  </option>

                  <option value=">=">
                    &gt;=
                  </option>

                  <option value="<=">
                    &lt;=
                  </option>

                  <option value=">">
                    &gt;
                  </option>

                  <option value="<">
                    &lt;
                  </option>

                  <option value="==">
                    ==
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-800">
                  Value
                </label>

                <input
                  required
                  type="number"
                  step="0.01"
                  value={form.value}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      value:
                        event.target.value,
                    })
                  }
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-800">
                  Rejection Message
                </label>

                <input
                  required
                  type="text"
                  value={
                    form.rejection_message
                  }
                  onChange={(event) =>
                    setForm({
                      ...form,
                      rejection_message:
                        event.target.value,
                    })
                  }
                  placeholder="e.g. Credit score below minimum requirement"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

            </div>

            <label className="mt-5 flex cursor-pointer items-center gap-3 text-sm font-medium text-gray-700">

              <input
                type="checkbox"
                checked={
                  form.is_active
                }
                onChange={(event) =>
                  setForm({
                    ...form,
                    is_active:
                      event.target.checked,
                  })
                }
                className="h-4 w-4"
              />

              Rule is active

            </label>

            <button
              type="submit"
              disabled={saving}
              className="mt-6 cursor-pointer rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving
                ? "Saving..."
                : editingRule
                  ? "Update Rule"
                  : "Add Rule"}
            </button>

          </form>

          <div className="mt-6 overflow-x-auto rounded-xl bg-white shadow">

            {loading ? (
              <p className="p-6 text-gray-600">
                Loading rules...
              </p>
            ) : (
              <table className="w-full text-left text-gray-900">

                <thead className="bg-gray-50 text-sm text-gray-600">

                  <tr>
                    <th className="px-4 py-3">
                      ID
                    </th>

                    <th className="px-4 py-3">
                      Field
                    </th>

                    <th className="px-4 py-3">
                      Operator
                    </th>

                    <th className="px-4 py-3">
                      Value
                    </th>

                    <th className="px-4 py-3">
                      Rejection Message
                    </th>

                    <th className="px-4 py-3">
                      Status
                    </th>

                    <th className="px-4 py-3">
                      Actions
                    </th>
                  </tr>

                </thead>

                <tbody>

                  {rules.map((rule) => (
                    <tr
                      key={rule.id}
                      className="border-t border-gray-100 text-sm transition hover:bg-gray-50"
                    >

                      <td className="px-4 py-4">
                        {rule.id}
                      </td>

                      <td className="px-4 py-4 font-medium">
                        {formatFieldName(
                          rule.field_name
                        )}
                      </td>

                      <td className="px-4 py-4 font-semibold">
                        {rule.operator}
                      </td>

                      <td className="px-4 py-4">
                        {rule.value}
                      </td>

                      <td className="px-4 py-4">
                        {
                          rule.rejection_message
                        }
                      </td>

                      <td className="px-4 py-4">

                        <span
                          className={
                            rule.is_active
                              ? "rounded-full bg-green-100 px-3 py-1 font-semibold text-green-700"
                              : "rounded-full bg-gray-200 px-3 py-1 font-semibold text-gray-600"
                          }
                        >
                          {rule.is_active
                            ? "Active"
                            : "Inactive"}
                        </span>

                      </td>

                      <td className="px-4 py-4">

                        <div className="flex flex-wrap gap-2">

                          <button
                            type="button"
                            onClick={() =>
                              startEditing(
                                rule
                              )
                            }
                            className="cursor-pointer rounded-md px-3 py-1.5 font-semibold text-blue-600 transition hover:bg-blue-50 hover:text-blue-800"
                          >
                            Edit
                          </button>

                          <button
                            type="button"
                            disabled={
                              changingStatusId ===
                              rule.id
                            }
                            onClick={() =>
                              toggleRuleStatus(
                                rule
                              )
                            }
                            className={
                              rule.is_active
                                ? "cursor-pointer rounded-md px-3 py-1.5 font-semibold text-orange-600 transition hover:bg-orange-50 hover:text-orange-800 disabled:cursor-not-allowed disabled:opacity-50"
                                : "cursor-pointer rounded-md px-3 py-1.5 font-semibold text-green-600 transition hover:bg-green-50 hover:text-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                            }
                          >
                            {changingStatusId ===
                            rule.id
                              ? "Updating..."
                              : rule.is_active
                                ? "Deactivate"
                                : "Activate"}
                          </button>

                          <button
                            type="button"
                            disabled={
                              deletingId ===
                              rule.id
                            }
                            onClick={() =>
                              deleteRule(
                                rule
                              )
                            }
                            className="cursor-pointer rounded-md px-3 py-1.5 font-semibold text-red-600 transition hover:bg-red-50 hover:text-red-800 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {deletingId ===
                            rule.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>

                        </div>

                      </td>

                    </tr>
                  ))}

                  {rules.length === 0 && (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-gray-500"
                      >
                        No BRE rules found.
                      </td>
                    </tr>
                  )}

                </tbody>

              </table>
            )}

          </div>

        </div>

      </main>
    </>
  );
}

function formatFieldName(
  fieldName: string
) {
  const labels:
    Record<string, string> = {
      age: "Age",
      monthly_income:
        "Monthly Income",
      credit_score:
        "Credit Score",
      loan_to_property_ratio:
        "Loan / Property Ratio",
    };

  return (
    labels[fieldName] ||
    fieldName
  );
}