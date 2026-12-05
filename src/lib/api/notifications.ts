import { store } from "../mock/store";
import type { NotificationDto, NotificationListFilters, Paginated } from "./types";

export const notificationsApi = {
  list: async (filters: NotificationListFilters = {}): Promise<Paginated<NotificationDto>> => store.listNotifications(filters),
  unreadCount: async (): Promise<{ count: number }> => store.unreadCount(),
  markRead: async (id: number): Promise<NotificationDto> => store.markRead(id),
  markAllRead: async (): Promise<{ count: number }> => store.markAllRead(),
};
