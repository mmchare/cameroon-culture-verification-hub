import { certificates, type Certificate } from "@/data/site";
const KEY = "icom-certificates";
export function loadCertificates(): Certificate[] {
  if (typeof window === "undefined") return certificates;
  try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : certificates; } catch { return certificates; }
}
export function saveCertificates(list: Certificate[]) { localStorage.setItem(KEY, JSON.stringify(list)); }
