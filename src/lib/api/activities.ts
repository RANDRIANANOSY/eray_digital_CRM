import { store } from "../mock/store";
import type { ActivityDto, ActivityListFilters, ActivityPayload, Paginated } from "./types";

export const activitiesApi = {
  list: async (filters: ActivityListFilters = {}): Promise<Paginated<ActivityDto>> => store.listActivities(filters),
  get: async (id: number): Promise<ActivityDto> => store.getActivity(id),
  create: async (payload: ActivityPayload): Promise<ActivityDto> => store.createActivity(payload),
  update: async (id: number, payload: ActivityPayload): Promise<ActivityDto> => store.updateActivity(id, payload),
  remove: async (id: number): Promise<null> => { store.deleteActivity(id); return null; },
};
