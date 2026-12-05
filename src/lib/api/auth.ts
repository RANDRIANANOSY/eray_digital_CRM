import { store } from "../mock/store";
import type { ChangePasswordPayload, LoginPayload, LoginResult, RegisterPayload, UserDto } from "./types";
import { setCookie, deleteCookie } from "./cookie-storage";

const AUTH_COOKIE = "eray_auth";
const ROLE_COOKIE = "eray_role";
const NAME_COOKIE = "eray_name";

function setSession(user: UserDto) {
  setCookie(AUTH_COOKIE, "1", 7);
  setCookie(ROLE_COOKIE, user.role, 7);
  setCookie(NAME_COOKIE, user.fullName, 7);
}

export const authApi = {
  login: async (payload: LoginPayload): Promise<LoginResult> => {
    const res = store.login(payload);
    setSession(res.user);
    return res;
  },
  register: async (payload: RegisterPayload): Promise<UserDto> => {
    const user = store.register(payload);
    setSession(user);
    return user;
  },
  logout: async (): Promise<null> => {
    store.logout();
    deleteCookie(AUTH_COOKIE); deleteCookie(ROLE_COOKIE); deleteCookie(NAME_COOKIE);
    return null;
  },
  requestPasswordReset: async (_email: string): Promise<null> => null,
  confirmPasswordReset: async (_token: string, _password: string): Promise<null> => null,
  changePassword: async (_payload: ChangePasswordPayload): Promise<null> => { store.changePassword(_payload); return null; },
};
