"use client";

export interface LineItem { id: string; name: string; quantity: number; unitPrice: number; totalPrice: number; assignedTo: string[]; }
export interface Person { id: string; name: string; color: string; }
export interface SplitResult { id: string; date: string; restaurant: string; items: LineItem[]; people: Person[]; subtotal: number; tax: number; tip: number; total: number; perPerson: Record<string, { items: { name: string; amount: number }[]; subtotal: number; taxShare: number; tipShare: number; total: number }>; }

const COLORS = ["#3B82F6", "#EF4444", "#F59E0B", "#8B5CF6", "#EC4899", "#06B6D4", "#10B981", "#F97316"];

export function getHistory(): SplitResult[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem("split_history") || "[]"); } catch { return []; }
}

export function saveSplit(s: SplitResult) {
  if (typeof window === "undefined") return;
  const h = getHistory(); h.unshift(s);
  localStorage.setItem("split_history", JSON.stringify(h.slice(0, 50)));
}

export function getSavedPeople(): Person[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem("split_people") || "[]"); } catch { return []; }
}

export function savePeople(p: Person[]) {
  if (typeof window === "undefined") return;
  localStorage.setItem("split_people", JSON.stringify(p));
}

export function getMonthlyCount(): number {
  if (typeof window === "undefined") return 0;
  const key = `split_count_${new Date().getFullYear()}_${new Date().getMonth()}`;
  return parseInt(localStorage.getItem(key) || "0");
}

export function incrementMonthlyCount() {
  if (typeof window === "undefined") return;
  const key = `split_count_${new Date().getFullYear()}_${new Date().getMonth()}`;
  localStorage.setItem(key, String(getMonthlyCount() + 1));
}

export function getNextColor(existing: Person[]): string {
  return COLORS[existing.length % COLORS.length];
}

export function calculateSplit(items: LineItem[], people: Person[], tax: number, tip: number): Record<string, { items: { name: string; amount: number }[]; subtotal: number; taxShare: number; tipShare: number; total: number }> {
  const result: Record<string, { items: { name: string; amount: number }[]; subtotal: number; taxShare: number; tipShare: number; total: number }> = {};
  people.forEach((p) => { result[p.id] = { items: [], subtotal: 0, taxShare: 0, tipShare: 0, total: 0 }; });

  items.forEach((item) => {
    if (item.assignedTo.length === 0) return;
    const share = item.totalPrice / item.assignedTo.length;
    item.assignedTo.forEach((pid) => {
      if (result[pid]) {
        result[pid].items.push({ name: item.name, amount: share });
        result[pid].subtotal += share;
      }
    });
  });

  const grandSubtotal = Object.values(result).reduce((a, b) => a + b.subtotal, 0) || 1;
  Object.keys(result).forEach((pid) => {
    const ratio = result[pid].subtotal / grandSubtotal;
    result[pid].taxShare = Math.round(tax * ratio * 100) / 100;
    result[pid].tipShare = Math.round(tip * ratio * 100) / 100;
    result[pid].total = Math.round((result[pid].subtotal + result[pid].taxShare + result[pid].tipShare) * 100) / 100;
  });

  return result;
}

export interface Group { id: string; name: string; members: Person[]; }
export function getGroups(): Group[] {
  if (typeof window === "undefined") return [];
  try { return JSON.parse(localStorage.getItem("split_groups") || "[]"); } catch { return []; }
}
export function saveGroups(g: Group[]) { if (typeof window !== "undefined") localStorage.setItem("split_groups", JSON.stringify(g)); }
