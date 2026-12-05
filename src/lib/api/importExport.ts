import { store } from "../mock/store";
import type { ImportResult } from "./types";

export const importExportApi = {
  importClients: async (file: File): Promise<ImportResult> => {
    const text = await file.text();
    return store.importClientsCsv(text);
  },

  exportClients: async (): Promise<Blob> => {
    const csv = store.exportClientsCsv();
    return new Blob([csv], { type: "text/csv;charset=utf-8;" });
  },

  exportOpportunities: async (): Promise<Blob> => {
    const csv = store.exportOpportunitiesCsv();
    return new Blob([csv], { type: "text/csv;charset=utf-8;" });
  },
};
