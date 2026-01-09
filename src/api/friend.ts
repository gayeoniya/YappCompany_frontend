import api from "@/src/api/api"; // 공주님 api 파일 경로에 맞추기

export type FriendDto = {
  id: number;
  name: string;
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
    params: { request_id: requestId }, // ✅ query
  });
  return res.data;
}