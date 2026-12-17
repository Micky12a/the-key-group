import type { Status } from "@/lib/types";

const cls: Record<Status, string> = { stock: "tag-stock", arrival: "tag-arrival", request: "tag-request" };
const key: Record<Status, string> = { stock: "st_stock", arrival: "st_arr", request: "st_req" };

export default function StatusTag({ status, t, date }: { status: Status; t: (k: string) => string; date?: string }) {
  return <span className={`tag ${cls[status]}`}>{t(key[status])}{status === "arrival" && date ? ` ${date}` : ""}</span>;
}
export const statusKey = key;
