import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const STATUS_LABELS: Record<string, string> = {
  PREPARING: "준비중",
  APPLIED: "지원완료",
  INTERVIEWING: "면접중",
  ACCEPTED: "합격",
  REJECTED: "불합격",
};

export const STATUS_COLORS: Record<string, string> = {
  PREPARING: "bg-gray-100 text-gray-800",
  APPLIED: "bg-blue-100 text-blue-800",
  INTERVIEWING: "bg-yellow-100 text-yellow-800",
  ACCEPTED: "bg-green-100 text-green-800",
  REJECTED: "bg-red-100 text-red-800",
};

export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "-";
  const d = new Date(date);
  return d.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
}
