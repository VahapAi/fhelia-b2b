"use client";
import Image from "next/image";
import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "./button";
import { changePassword, login, setup } from "@/lib/admin/actions/auth";
import { Mark } from "./shell";
import { Panel, Text, useRun } from "./ui";

const submit = (f: () => void) => (e: FormEvent) => { e.preventDefault(); f(); };
const Card = ({ title, text, children }: { title: string; text?: string; children: ReactNode }) => (
  <main className="grid min-h-dvh bg-white lg:grid-cols-2">
    <div className="flex flex-col px-6 py-8 lg:px-12"><p className="flex items-center gap-3 text-xl font-bold tracking-tight lowercase"><Mark className="size-9 rounded-xl bg-ink text-white" />Fhelia</p><div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10"><h1 className="text-[1.75rem] leading-tight font-bold tracking-tight">{title}</h1>{text && <p className="mt-2 text-sm text-soft">{text}</p>}{children}</div></div>
    <div className="relative m-3 overflow-hidden rounded-3xl bg-ink max-lg:hidden"><Image src="/gecici/kampanya/kapak-dikey.webp" alt="" fill priority sizes="50vw" className="object-cover object-[50%_60%]" /></div>
  </main>
);
export function LoginForm() {
  const [v, setV] = useState({ email: "", password: "" }), { busy, exec } = useRun();
  return <Card title="Yönetim paneli" text="Ürünlerinizi, siparişlerinizi ve sitenizi buradan yönetin."><form className="mt-6 space-y-4" onSubmit={submit(() => exec(() => login(v)))}><Text label="E-posta" type="email" autoComplete="username" required value={v.email} onChange={(email) => setV({ ...v, email })} /><Text label="Parola" type="password" autoComplete="current-password" required value={v.password} onChange={(password) => setV({ ...v, password })} /><Button type="submit" size="l" className="w-full" disabled={busy}>{busy ? "Giriş yapılıyor…" : "Giriş yap"}</Button></form></Card>;
}
export function SetupForm() {
  const [v, setV] = useState({ code: "", name: "", email: "", password: "" }), { busy, exec } = useRun();
  return <Card title="İlk yönetici hesabı" text="Kurulum kodu, Vercel'deki ADMIN_KURULUM_KODU değeridir. Bu sayfa ilk hesaptan sonra kapanır."><form className="mt-6 space-y-4" onSubmit={submit(() => exec(() => setup(v)))}><Text label="Kurulum kodu" autoComplete="off" required value={v.code} onChange={(code) => setV({ ...v, code })} /><Text label="Adınız" autoComplete="name" required value={v.name} onChange={(name) => setV({ ...v, name })} /><Text label="E-posta" type="email" autoComplete="username" required value={v.email} onChange={(email) => setV({ ...v, email })} /><Text label="Parola" help="En az 10 karakter" type="password" autoComplete="new-password" required minLength={10} value={v.password} onChange={(password) => setV({ ...v, password })} /><Button type="submit" size="l" className="w-full" disabled={busy}>Hesabı oluştur</Button></form></Card>;
}
export function PasswordForm() {
  const [v, setV] = useState({ old: "", next: "" }), { busy, exec } = useRun();
  return <Panel icon="lock" title="Parola değiştir" className="max-w-lg"><form className="space-y-4" onSubmit={submit(() => exec(() => changePassword(v), "Parola değişti. Diğer cihazlardaki oturumlar kapandı.", () => setV({ old: "", next: "" })))}><Text label="Şu anki parola" type="password" autoComplete="current-password" required value={v.old} onChange={(old) => setV({ ...v, old })} /><Text label="Yeni parola" help="En az 10 karakter" type="password" autoComplete="new-password" required minLength={10} value={v.next} onChange={(next) => setV({ ...v, next })} /><Button type="submit" disabled={busy}>Kaydet</Button></form></Panel>;
}
