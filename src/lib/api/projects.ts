import { store } from "../mock/store";
import type { Paginated, ProjectDto, ProjectListFilters, ProjectPayload } from "./types";

export const projectsApi = {
  list: async (filters: ProjectListFilters = {}): Promise<Paginated<ProjectDto>> => store.listProjects(filters),
  get: async (id: number): Promise<ProjectDto> => store.getProject(id),
  create: async (payload: ProjectPayload): Promise<ProjectDto> => store.createProject(payload),
  update: async (id: number, payload: ProjectPayload): Promise<ProjectDto> => store.updateProject(id, payload),
  remove: async (id: number): Promise<null> => { store.deleteProject(id); return null; },
};
