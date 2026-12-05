import { store } from "../mock/store";
import type { ClientDto, ClientListFilters, ClientPayload, Paginated } from "./types";

export const clientsApi = {
  list: async (filters: ClientListFilters = {}): Promise<Paginated<ClientDto>> => store.listClients(filters),
  get: async (id: number): Promise<ClientDto> => store.getClient(id),
  create: async (payload: ClientPayload): Promise<ClientDto> => store.createClient(payload),
  update: async (id: number, payload: ClientPayload): Promise<ClientDto> => store.updateClient(id, payload),
  remove: async (id: number): Promise<null> => { store.deleteClient(id); return null; },
};
