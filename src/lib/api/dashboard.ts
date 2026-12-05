import { store } from "../mock/store";
import type { DashboardStatistics } from "./types";

export const dashboardApi = {
  statistics: async (): Promise<DashboardStatistics> => store.statistics(),
};
