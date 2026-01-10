import api from "@/src/api/api";

export type FriendDto = {
  id: number;
  user_id: string
  user_name: string;
  profile_img: string | null;
  intro: string | null;
};

//친구 목록 불러오기
export async function getFriendList(): Promise<FriendDto[]> {
  const res = await api.get("/friend/list");
  return res.data; 
}

// 친구 요청 수락
export async function acceptFriendRequest(requestId: number) {
  const res = await api.post(`/friend/accept/${requestId}`);
  return res.data;
}

// 친구 요청 거절
export async function denyFriendRequest(requestId: number) {
  const res = await api.delete("/friend/delete", {
    params: { request_id: requestId }, 
  });
  return res.data;
}

// 친구 id로 찾기
export async function searchFriendById(friendId: string): Promise<FriendDto | null> {
  const res = await api.get("/friend/search", {
    params: { friend_id: friendId },
  });

  const data = res.data;

  // 서버가 배열로 주는 경우: [ { ... } ]
  if (Array.isArray(data)) return data[0] ?? null;

  // 서버가 객체로 주는 경우: { ... }
  if (data && typeof data === "object") return data as FriendDto;

  return null;
}

//친구 요청 보내기
export async function sendFriendRequest(friendId: string): Promise<string> {
  const { data } = await api.post("/friend/request", null, {
    params: { friend_id: friendId }, // query
  });

  return typeof data === "string" ? data : JSON.stringify(data);
}