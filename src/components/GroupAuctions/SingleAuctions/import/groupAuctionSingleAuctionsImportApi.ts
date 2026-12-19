import { saveAs } from "file-saver";

const getApiBaseUrl = () =>
  import.meta.env.VITE_API_BASE_URL || "https://dev-endpoint.ataya.sa/api";

const getAuthHeaders = (extra?: HeadersInit): HeadersInit => {
  const token = localStorage.getItem("access_token");
  const lan = localStorage.getItem("language");
  return {
    Authorization: `Bearer ${token}`,
    lang: lan || "en",
    ...extra,
  };
};

/** The API's message: its `errors` (a string, or the first field error) first, then `message`. */
async function readApiMessage(res: Response): Promise<string | undefined> {
  const json = await res.json().catch(() => null);
  if (!json || typeof json !== "object") return undefined;
  const { errors, message } = json as { errors?: unknown; message?: unknown };
  if (typeof errors === "string") return errors;
  if (errors && typeof errors === "object") {
    const first = Object.values(errors)[0];
    if (typeof first === "string") return first;
    if (Array.isArray(first) && typeof first[0] === "string") return first[0];
  }
  return typeof message === "string" ? message : undefined;
}

const MACRO_WORKBOOK_TYPE = "application/vnd.ms-excel.sheet.macroEnabled.12";

/**
 * The API template is a macro workbook, and Excel refuses to open it under an
 * .xlsx name. CORS hides Content-Disposition, so the name comes from the type,
 * or from the VBA part inside the zip when the type is generic.
 */
async function templateExtension(blob: Blob): Promise<"xlsm" | "xlsx"> {
  if (blob.type === MACRO_WORKBOOK_TYPE) return "xlsm";
  return (await blob.text()).includes("xl/vbaProject.bin") ? "xlsm" : "xlsx";
}

export async function downloadGroupAuctionSingleAuctionsImportTemplate(
  groupId: string,
): Promise<void> {
  const res = await fetch(
    `${getApiBaseUrl()}/admin/group-auctions/${groupId}/single-auctions/import-template`,
    {
      method: "GET",
      headers: getAuthHeaders({
        Accept:
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/octet-stream, */*",
      }),
    },
  );

  if (!res.ok) {
    throw new Error(
      (await readApiMessage(res)) ?? `Request failed (${res.status})`,
    );
  }

  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition");
  let filename = `group-auction-import-template-${groupId}.${await templateExtension(blob)}`;
  if (disposition) {
    const match = /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/i.exec(disposition);
    if (match?.[1]) {
      filename = match[1].replace(/['"]/g, "").trim();
    }
  }
  saveAs(blob, filename);
}

/**
 * Sends the filled template; the backend reads it and creates the camels.
 * Resolves with the API's message (if any) and throws with it on failure.
 */
export async function importGroupAuctionSingleAuctions(
  groupId: string,
  file: File,
): Promise<string | undefined> {
  const formData = new FormData();
  formData.append("file", file);

  const res = await fetch(
    `${getApiBaseUrl()}/admin/group-auctions/${groupId}/single-auctions/import`,
    {
      method: "POST",
      headers: getAuthHeaders({ Accept: "application/json" }),
      body: formData,
    },
  );

  const message = await readApiMessage(res);
  if (!res.ok) throw new Error(message ?? `Request failed (${res.status})`);
  return message;
}
