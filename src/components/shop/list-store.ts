"use client";
import { useSyncExternalStore } from "react";
import { itemKey } from "@/lib/pack";
import { track } from "@/lib/track";
import type { Card, ListItem } from "@/lib/types";

const KEY = "siparis-listesi", MAX = 300, EMPTY: ListItem[] = [];
let items: ListItem[] | null = null, open = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const valid = (i: ListItem) => i && typeof i.key === "string" && Number.isInteger(i.productId) && Number.isInteger(i.units) && i.units > 0 && Array.isArray(i.pack) && !!i.name && !!i.colorName;

function read(): ListItem[] {
  if (items) return items;
  try { const raw = JSON.parse(localStorage.getItem(KEY) ?? "[]"); items = Array.isArray(raw) ? raw.filter(valid) : []; } catch { items = []; }
  return items;
}
function write(next: ListItem[]) {
  items = next;
  // Gizli pencerede ya da dolu depoda kayıt başarısız olabilir; liste o oturumda yine çalışır
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  emit();
}
const subscribe = (f: () => void) => {
  subs.add(f);
  const other = (e: StorageEvent) => { if (e.key === KEY || e.key === null) { items = null; emit(); } };
  addEventListener("storage", other);
  return () => { subs.delete(f); removeEventListener("storage", other); };
};
export const useList = () => useSyncExternalStore(subscribe, read, () => EMPTY);
export const useListOpen = () => useSyncExternalStore(subscribe, () => open, () => false);
export const setListOpen = (v: boolean) => { open = v; emit(); };

const clamp = (n: number, min: number) => Math.min(9999, Math.max(min, Math.floor(n) || min));
export const makeItem = (p: Card, color: string, size: string, units: number): ListItem => {
  const c = p.colors.find((x) => x.slug === color) ?? p.colors[0];
  return { key: itemKey(p.id, c?.slug ?? "", size), productId: p.id, slug: p.slug, code: p.code, name: p.name, image: c?.image || p.images[0] || "", color: c?.slug ?? "", colorName: c?.name ?? {}, size, saleUnit: p.saleUnit, pack: p.pack, minOrder: p.minOrder, units: clamp(units, p.minOrder) };
};
export function addItems(add: ListItem[]) {
  const next = [...read()];
  for (const it of add) {
    const at = next.findIndex((i) => i.key === it.key);
    if (at >= 0) next[at] = { ...it, units: clamp(next[at].units + it.units, it.minOrder) };
    else if (next.length < MAX) next.push(it);
    track("add_to_order_list", { item_id: it.code, item_name: it.name.tr, item_variant: it.color, quantity: it.units }, it.productId);
  }
  write(next);
}
export const setUnits = (key: string, units: number) => write(read().map((i) => (i.key === key ? { ...i, units: clamp(units, i.minOrder) } : i)));
export function removeItem(key: string) {
  const it = read().find((i) => i.key === key);
  if (it) track("remove_from_order_list", { item_id: it.code, item_variant: it.color, quantity: it.units }, it.productId);
  write(read().filter((i) => i.key !== key));
}
export const clearList = () => write([]);
/** Ad, görsel ve seri içeriğini güncel ürünle eşitler. Satıştan kalkan ürünlerin anahtarları döner. */
export function syncList(cards: Card[]) {
  const gone: string[] = [];
  const next = read().map((i) => {
    const p = cards.find((c) => c.id === i.productId), c = p?.colors.find((x) => x.slug === i.color);
    if (!p || !c) { gone.push(i.key); return i; }
    return { ...makeItem(p, i.color, i.size, i.units), key: i.key };
  });
  if (JSON.stringify(next) !== JSON.stringify(read())) write(next);
  return gone;
}
