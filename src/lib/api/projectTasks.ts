import { store } from "../mock/store";
import type { ProjectTaskDto, ProjectTaskPayload } from "./types";

export const projectTasksApi = {
  list: async (projectId: number): Promise<ProjectTaskDto[]> => store.listTasks(projectId),
  create: async (projectId: number, payload: ProjectTaskPayload): Promise<ProjectTaskDto> => store.createTask(projectId, payload),
  update: async (projectId: number, id: number, payload: ProjectTaskPayload): Promise<ProjectTaskDto> => store.updateTask(projectId, id, payload),
  remove: async (projectId: number, id: number): Promise<null> => { store.deleteTask(projectId, id); return null; },
};
