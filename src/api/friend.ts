import api from "@/src/api/api";

export type FriendDto = {
  id: number;
  user_ID: string
  user_name: string;
  profile_img: string | null;
  intro: string | null;
};

export type FriendRequestDTO = {
  request_id: number;
  user_ID: string;
  user_name: string;
  user_img?: string | null;
};

//친구 목록 불러오기
export async function getFriendList(): Promise<FriendDto[]> {
  const res = await api.get("/friend/list");
  return res.data; 
}

//친구 요청 목록 불러오기
export async function getFriendRequests(): Promise<FriendRequestDTO[]> {
  const res = await api.get("/friend/requests_list");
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

//친구 삭제
export const deleteFriend = (userId: string) =>
  api.delete(`/friend/${userId}`);

//친구에게 받은 전체 구슬
export async function getSharedMemories() {
  const res = await api.get("/friend/shared");
  return res.data; 
}

//친구 개인에게 받은 기억 구슬
export const getFriendSharedMemories = async (friendId: string) => {
  const res = await api.get("/friend/friend_shared", {
    params: { friend_id: friendId },
  });
  return res.data; // 배열
};
