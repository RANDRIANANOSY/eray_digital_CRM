import { store } from "../mock/store";
import type { OpportunityDto, OpportunityListFilters, OpportunityPayload, Paginated } from "./types";

export const opportunitiesApi = {
  list: async (filters: OpportunityListFilters = {}): Promise<Paginated<OpportunityDto>> => store.listOpportunities(filters),
  get: async (id: number): Promise<OpportunityDto> => store.getOpportunity(id),
  create: async (payload: OpportunityPayload): Promise<OpportunityDto> => store.createOpportunity(payload),
  update: async (id: number, payload: OpportunityPayload): Promise<OpportunityDto> => store.updateOpportunity(id, payload),
  remove: async (id: number): Promise<null> => { store.deleteOpportunity(id); return null; },
};
