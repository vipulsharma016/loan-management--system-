"use client";

import {
  FormEvent,
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import { createLead } from "@/lib/api";

type Result = {
  status?: string;
  message?: string;
  lead_id?: number;
  credit_score?: number;
  bre_status?: string;
  rejection_reasons?: string[];
};

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  const resultRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (result || error) {
      setTimeout(() => {
        resultRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }, 100);
    }
  }, [result, error]);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setResult(null);

    const form = new FormData(event.currentTarget);

    const data = {
      full_name: form.get("full_name"),
      mobile_number: form.get("mobile_number"),
      email: form.get("email"),
      date_of_birth: form.get("date_of_birth"),
      city: form.get("city"),
      pincode: form.get("pincode"),
      loan_type: form.get("loan_type"),
      employment_type: form.get("employment_type"),
      monthly_income: Number(
        form.get("monthly_income")
      ),
      loan_amount: Number(
        form.get("loan_amount")
      ),
      property_value: Number(
        form.get("property_value")
      ),
      consent: form.get("consent") === "on",
    };

    try {
      const response = await createLead(data);
      setResult(response);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to submit application"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 px-4 py-10">
      <div className="mx-auto max-w-3xl">

        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">

          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              Loan Eligibility Checker
            </h1>

            <p className="mt-2 text-gray-600">
              Enter your details to check your loan eligibility.
            </p>
          </div>

          <Link
            href="/admin/login"
            className="inline-flex cursor-pointer items-center justify-center rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold text-gray-800 shadow-sm transition hover:border-blue-500 hover:bg-blue-50 hover:text-blue-700"
          >
            Admin Login
          </Link>

        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-xl bg-white p-6 shadow"
        >
          <h2 className="mb-5 text-xl font-semibold text-gray-900">
            Personal Details
          </h2>

          <div className="grid gap-5 md:grid-cols-2">
            <Input
              label="Full Name"
              name="full_name"
              type="text"
              placeholder="Enter your full name"
            />

            <Input
              label="Mobile Number"
              name="mobile_number"
              type="tel"
              placeholder="e.g. 9876543210"
              helperText="Enter exactly 10 digits without +91 or spaces."
              inputMode="numeric"
              pattern="[0-9]{10}"
              maxLength={10}
            />

            <Input
              label="Email"
              name="email"
              type="email"
              placeholder="e.g. name@example.com"
            />

            <Input
              label="Date of Birth"
              name="date_of_birth"
              type="date"
            />

            <Input
              label="City"
              name="city"
              type="text"
              placeholder="Enter your city"
            />

            <Input
              label="Pincode"
              name="pincode"
              type="text"
              placeholder="e.g. 302001"
              helperText="Enter exactly 6 digits."
              inputMode="numeric"
              pattern="[0-9]{6}"
              maxLength={6}
            />
          </div>

          <h2 className="mb-5 mt-8 text-xl font-semibold text-gray-900">
            Loan Details
          </h2>

          <div className="grid gap-5 md:grid-cols-2">

            <Select
              label="Loan Type"
              name="loan_type"
              options={[
                "Home Loan",
                "Loan Against Property",
              ]}
            />

            <Select
              label="Employment Type"
              name="employment_type"
              options={[
                "Salaried",
                "Self Employed",
              ]}
            />

            <Input
              label="Monthly Income"
              name="monthly_income"
              type="number"
              placeholder="e.g. 60000"
              helperText="Enter your monthly income in INR."
              min="1"
            />

            <Input
              label="Loan Amount Required"
              name="loan_amount"
              type="number"
              placeholder="e.g. 2500000"
              helperText="Enter the loan amount you require."
              min="1"
            />

            <Input
              label="Property Value"
              name="property_value"
              type="number"
              placeholder="e.g. 4000000"
              helperText="Enter the estimated property value."
              min="1"
            />

          </div>

          <label className="mt-7 flex cursor-pointer items-start gap-3 rounded-lg bg-gray-50 p-4 text-sm text-gray-700">
            <input
              type="checkbox"
              name="consent"
              required
              className="mt-1 h-4 w-4"
            />

            <span>
              I consent to my information being shared with
              lending partners for loan processing and
              eligibility assessment.
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="mt-6 w-full cursor-pointer rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading
              ? "Checking Eligibility..."
              : "Check Eligibility"}
          </button>
        </form>

        <div ref={resultRef}>
          {error && (
            <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-5 text-red-700 shadow-sm">
              <p className="font-semibold">
                Unable to process application
              </p>

              <p className="mt-1">
                {error}
              </p>
            </div>
          )}

          {result && (
            <div className="mt-6 rounded-xl bg-white p-6 text-gray-900 shadow">

              {result.message ===
              "Lead already exists" ? (
                <>
                  <h2 className="text-xl font-semibold text-orange-600">
                    Lead Already Exists
                  </h2>

                  <p className="mt-2 text-gray-800">
                    An application with this mobile number
                    already exists.
                  </p>
                </>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">

                    <h2 className="text-xl font-semibold text-gray-900">
                      Eligibility Result
                    </h2>

                    <span
                      className={
                        result.bre_status === "Eligible"
                          ? "rounded-full bg-green-100 px-4 py-1.5 font-semibold text-green-700"
                          : "rounded-full bg-red-100 px-4 py-1.5 font-semibold text-red-700"
                      }
                    >
                      {result.bre_status}
                    </span>

                  </div>

                  <div className="mt-6 grid gap-4 md:grid-cols-2">

                    <ResultItem
                      label="Lead ID"
                      value={String(
                        result.lead_id ?? "-"
                      )}
                    />

                    <ResultItem
                      label="Credit Score"
                      value={String(
                        result.credit_score ?? "-"
                      )}
                    />

                  </div>

                  {result.bre_status === "Eligible" && (
                    <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4">
                      <p className="font-semibold text-green-800">
                        Congratulations! You meet the current
                        loan eligibility criteria.
                      </p>
                    </div>
                  )}

                  {result.rejection_reasons &&
                    result.rejection_reasons.length > 0 && (
                      <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4">

                        <p className="font-semibold text-red-800">
                          Reason(s) for rejection
                        </p>

                        <ul className="mt-2 list-disc space-y-1 pl-5 text-red-700">
                          {result.rejection_reasons.map(
                            (reason, index) => (
                              <li key={index}>
                                {reason}
                              </li>
                            )
                          )}
                        </ul>

                      </div>
                    )}
                </>
              )}

            </div>
          )}
        </div>

      </div>
    </main>
  );
}

type InputProps = {
  label: string;
  name: string;
  type: string;
  placeholder?: string;
  helperText?: string;
  inputMode?:
    | "text"
    | "numeric"
    | "decimal"
    | "tel"
    | "email";
  pattern?: string;
  maxLength?: number;
  min?: string;
};

function Input({
  label,
  name,
  type,
  placeholder,
  helperText,
  inputMode,
  pattern,
  maxLength,
  min,
}: InputProps) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1 block text-sm font-medium text-gray-800"
      >
        {label}
      </label>

      <input
        id={name}
        name={name}
        type={type}
        required
        placeholder={placeholder}
        inputMode={inputMode}
        pattern={pattern}
        maxLength={maxLength}
        min={min}
        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      />

      {helperText && (
        <p className="mt-1 text-xs text-gray-500">
          {helperText}
        </p>
      )}
    </div>
  );
}

function Select({
  label,
  name,
  options,
}: {
  label: string;
  name: string;
  options: string[];
}) {
  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1 block text-sm font-medium text-gray-800"
      >
        {label}
      </label>

      <select
        id={name}
        name={name}
        required
        className="w-full cursor-pointer rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-gray-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      >
        <option value="">
          Select {label}
        </option>

        {options.map((option) => (
          <option
            key={option}
            value={option}
          >
            {option}
          </option>
        ))}

      </select>
    </div>
  );
}

function ResultItem({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
      <p className="text-sm font-medium text-gray-500">
        {label}
      </p>

      <p className="mt-1 text-xl font-bold text-gray-900">
        {value}
      </p>
    </div>
  );
}