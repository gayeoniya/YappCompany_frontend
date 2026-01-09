import { api } from "./client";

export type FriendDto = {
  id: number;
  name: string;
};

export async function getFriendList() {
  const res = await api.get<FriendDto[]>("/friend/list");
  return res.data;
}
