import { store } from "../mock/store";
import type { InvoiceDto, InvoiceListFilters, InvoiceListResult, InvoicePayload } from "./types";

export const invoicesApi = {
  list: async (filters: InvoiceListFilters = {}): Promise<InvoiceListResult> => store.listInvoices(filters),
  get: async (id: number): Promise<InvoiceDto> => store.getInvoice(id),
  create: async (payload: InvoicePayload): Promise<InvoiceDto> => store.createInvoice(payload),
  fromOpportunity: async (opportunityId: number): Promise<InvoiceDto> => store.fromOpportunity(opportunityId),
  update: async (id: number, payload: InvoicePayload): Promise<InvoiceDto> => store.updateInvoice(id, payload),
  changeStatus: async (id: number, status: string): Promise<InvoiceDto> => store.changeInvoiceStatus(id, status),
  remove: async (id: number): Promise<null> => { store.deleteInvoice(id); return null; },
  pdfUrl: (id: number) => `#invoice-${id}`,
};

export async function downloadInvoicePdf(id: number): Promise<void> {
  const inv = store.getInvoice(id);
  const win = window.open("", "_blank");
  if (!win) throw new Error("Popup bloquée.");
  const rows = inv.items.map(it => `<tr><td>${it.description}</td><td>${it.quantity}</td><td>${it.unitPrice.toLocaleString("fr-FR")} Ar</td><td>${it.amount.toLocaleString("fr-FR")} Ar</td></tr>`).join("");
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${inv.invoiceNumber}</title>
  <style>body{font-family:Arial,sans-serif;padding:32px;color:#111} h1{margin:0} table{width:100%;border-collapse:collapse;margin-top:16px} th,td{border:1px solid #ddd;padding:8px;text-align:left} .totals{margin-top:16px;width:280px;margin-left:auto} .totals div{display:flex;justify-content:space-between;padding:4px 0}</style></head>
  <body><h1>${inv.invoiceNumber}</h1><p><strong>Client:</strong> ${inv.clientName} ${inv.company ? `(${inv.company})` : ""}</p>
  <p><strong>Émise le:</strong> ${inv.issuedAt} &nbsp; <strong>Échéance:</strong> ${inv.dueAt} &nbsp; <strong>Statut:</strong> ${inv.status}</p>
  <table><thead><tr><th>Description</th><th>Qté</th><th>PU</th><th>Montant</th></tr></thead><tbody>${rows}</tbody></table>
  <div class="totals"><div><span>Sous-total</span><span>${inv.subtotal.toLocaleString("fr-FR")} Ar</span></div><div><span>TVA (${inv.taxRate}%)</span><span>${inv.taxAmount.toLocaleString("fr-FR")} Ar</span></div><div><strong>Total</strong><strong>${inv.total.toLocaleString("fr-FR")} Ar</strong></div></div>
  ${inv.notes ? `<p style="margin-top:24px"><strong>Notes:</strong> ${inv.notes}</p>` : ""}
  <script>window.print()</script></body></html>`);
  win.document.close();
}
