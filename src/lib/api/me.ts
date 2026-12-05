import { store } from "../mock/store";
import type { MeUpdatePayload, UserDto } from "./types";

export const meApi = {
  get: async (): Promise<UserDto> => store.me(),
  update: async (payload: MeUpdatePayload): Promise<UserDto> => store.updateMe(payload),
  uploadAvatar: async (file: File): Promise<UserDto> => store.uploadAvatar(file),
  removeAvatar: async (): Promise<UserDto> => store.removeAvatar(),
};
