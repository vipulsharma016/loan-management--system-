import { getToken } from "./auth";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ||
  "http://127.0.0.1:8000";

export async function adminRequest(
  path: string,
  options: RequestInit = {}
) {
  const token = getToken();

  const response = await fetch(
    `${API_URL}${path}`,
    {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...(options.headers || {}),
      },
    }
  );

  if (
    response.status === 401 ||
    response.status === 403
  ) {
    throw new Error("Unauthorized");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.detail || "Request failed"
    );
  }

  return data;
}


export async function exportLeadsExcel() {
  const token = getToken();

  const response = await fetch(
    `${API_URL}/api/admin/leads/export`,
    {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  if (
    response.status === 401 ||
    response.status === 403
  ) {
    throw new Error("Unauthorized");
  }

  if (!response.ok) {
    throw new Error(
      "Unable to export leads"
    );
  }

  const blob = await response.blob();

  const contentDisposition =
    response.headers.get(
      "Content-Disposition"
    );

  let filename = "loan_leads.xlsx";

  if (contentDisposition) {
    const match =
      contentDisposition.match(
        /filename="?([^"]+)"?/
      );

    if (match?.[1]) {
      filename = match[1];
    }
  }

  const url =
    window.URL.createObjectURL(blob);

  const link =
    document.createElement("a");

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);

  link.click();
  link.remove();

  window.URL.revokeObjectURL(url);
}