import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

/**
 * Delivers a submission to the workshop.
 * - Always appends it to a JSONL log (RECEPCION_STORE_DIR, default: OS temp dir).
 * - If RECEPCION_WEBHOOK_URL is set, POSTs the JSON there (Make / Zapier / n8n → email to
 *   recepcion@ireauto.com, Google Sheets, CRM or the workshop management software).
 */
export async function deliver(kind: "recepcion" | "contacto", payload: Record<string, unknown>) {
  const record = { kind, receivedAt: new Date().toISOString(), ...payload };
  const dir = process.env.RECEPCION_STORE_DIR || path.join(os.tmpdir(), "ireauto");
  let stored = false;
  try {
    await fs.mkdir(dir, { recursive: true });
    await fs.appendFile(path.join(dir, `${kind}.jsonl`), JSON.stringify(record) + "\n");
    stored = true;
  } catch (e) {
    console.error(`[${kind}] store failed`, e);
  }

  const hook = process.env.RECEPCION_WEBHOOK_URL;
  let forwarded = false;
  if (hook) {
    try {
      const r = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(record) });
      forwarded = r.ok;
      if (!r.ok) console.error(`[${kind}] webhook responded ${r.status}`);
    } catch (e) {
      console.error(`[${kind}] webhook failed`, e);
    }
  }
  console.info(`[${kind}] ${String(payload.ref ?? "")} stored=${stored} forwarded=${forwarded}`);
  return { stored, forwarded };
}
