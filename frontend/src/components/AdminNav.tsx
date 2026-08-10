"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { logout } from "@/lib/auth";

export default function AdminNav() {
  const router = useRouter();
  const pathname = usePathname();

  function handleLogout() {
    logout();
    router.push("/admin/login");
  }

  function linkClass(path: string) {
    const active =
      pathname === path ||
      pathname.startsWith(`${path}/`);

    return active
      ? "cursor-pointer rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white transition"
      : "cursor-pointer rounded-lg px-3 py-2 text-sm font-medium text-gray-200 transition hover:bg-gray-700 hover:text-white";
  }

  return (
    <nav className="bg-gray-900 px-4 py-3 text-white shadow">

      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">

        <div className="flex flex-wrap items-center gap-2">

          <span className="mr-3 text-lg font-bold text-white">
            Loan Admin
          </span>

          <Link
            href="/admin/dashboard"
            className={linkClass(
              "/admin/dashboard"
            )}
          >
            Dashboard
          </Link>

          <Link
            href="/admin/leads"
            className={linkClass(
              "/admin/leads"
            )}
          >
            Leads
          </Link>

          <Link
            href="/admin/bre-rules"
            className={linkClass(
              "/admin/bre-rules"
            )}
          >
            BRE Rules
          </Link>

        </div>

        <button
          onClick={handleLogout}
          className="cursor-pointer rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 active:scale-95"
        >
          Logout
        </button>

      </div>
    </nav>
  );
}