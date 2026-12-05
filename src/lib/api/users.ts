import { store } from "../mock/store";
import type { UserDto, UserInvitePayload, UserStatus, UserUpdatePayload } from "./types";

export const usersApi = {
  list: async (): Promise<UserDto[]> => store.listUsers(),
  invite: async (payload: UserInvitePayload): Promise<UserDto> => store.inviteUser(payload),
  update: async (id: number, payload: UserUpdatePayload): Promise<UserDto> => store.updateUser(id, payload),
  setStatus: async (id: number, status: UserStatus): Promise<UserDto> => store.setUserStatus(id, status),
};
