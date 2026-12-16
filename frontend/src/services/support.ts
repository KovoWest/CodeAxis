/**
 * 역할: 문의 API와 체험 모드 저장소를 공통 데이터 계약으로 연결한다.
 * 수정 위치: 문의 DTO·상태·저장 분기는 여기에서 수정한다.
 * 연결 흐름: 위젯 또는 관리자 → 서버 요청/브라우저 저장 → 문의 목록
 */
import { request, serverMode } from "../api/client";
import { readLocal, writeLocal } from "../utils/storage";

export const categories = {
  LEARNING: "학습 이용",
  ACCOUNT: "계정 관련",
  BUG: "오류 신고",
  OTHER: "기타 문의",
};
export const inquiryStatuses = {
  OPEN: "접수",
  IN_PROGRESS: "처리 중",
  RESOLVED: "답변 완료",
};
export interface Inquiry {
  id: string;
  category: keyof typeof categories;
  title: string;
  content: string;
  email: string;
  status: keyof typeof inquiryStatuses;
  reply: string;
  version: number;
  createdAt: string;
  updatedAt: string;
}
export interface InquiryInput {
  category: Inquiry["category"];
  title: string;
  content: string;
  email: string;
  consent: boolean;
}
function localTickets(): Inquiry[] {
  const value = readLocal<Inquiry[]>("demo-inquiries", []);
  return Array.isArray(value)
    ? value.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.title === "string" &&
          item.status in inquiryStatuses,
      )
    : [];
}
function persist(tickets: Inquiry[]) {
  if (!writeLocal("demo-inquiries", tickets))
    throw new Error(
      "브라우저 저장에 실패했습니다. 문의 내용을 따로 복사해 주세요.",
    );
}
export async function myInquiries(signal?: AbortSignal): Promise<Inquiry[]> {
  return serverMode
    ? request("/support/inquiries", "GET", undefined, signal)
    : localTickets();
}
export async function createInquiry(input: InquiryInput): Promise<Inquiry> {
  if (serverMode) return request("/support/inquiries", "POST", input);
  // 체험 모드는 로컬 시연이다. 실제 관리자에게 전달되었다고 표시하지 않는다.
  const value: Inquiry = {
    ...input,
    id: crypto.randomUUID(),
    status: "OPEN",
    reply: "",
    version: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  persist([value, ...localTickets()]);
  return value;
}
export async function adminInquiries(
  status: string,
  page: number,
  signal?: AbortSignal,
): Promise<Inquiry[]> {
  return serverMode
    ? request(
        `/admin/inquiries?status=${encodeURIComponent(status)}&page=${page}`,
        "GET",
        undefined,
        signal,
      )
    : localTickets()
        .filter((item) => !status || item.status === status)
        .slice(page * 30, (page + 1) * 30);
}
export async function updateInquiry(
  item: Inquiry,
  status: Inquiry["status"],
  reply: string,
): Promise<Inquiry> {
  if (serverMode)
    return request(`/admin/inquiries/${item.id}`, "PUT", {
      status,
      reply,
      version: item.version,
    });
  const tickets = localTickets();
  const existing = tickets.find((ticket) => ticket.id === item.id);
  if (!existing || existing.version !== item.version)
    throw new Error("문의가 변경되었습니다. 새로고침 후 다시 시도하세요.");
  const next = {
    ...existing,
    status,
    reply,
    version: existing.version + 1,
    updatedAt: new Date().toISOString(),
  };
  persist(tickets.map((ticket) => (ticket.id === item.id ? next : ticket)));
  return next;
}
