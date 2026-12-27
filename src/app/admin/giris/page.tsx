import Link from "next/link";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/auth-forms";
import { currentUser, hasUsers } from "@/lib/admin/auth";
import { hasDb } from "@/lib/db";

export const dynamic = "force-dynamic";
export const metadata = { title: "Giriş" };
export default async function Page() {
  if (!hasDb()) return <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-6"><h1 className="text-2xl tracking-tight">Panel için veritabanı bağlanmalı</h1><p className="mt-3 text-soft">Site şu an geçici içerikle çalışıyor. Neon’daki fhelia-b2b veritabanı Vercel projesine bağlanıp site yeniden yayınlanınca panel açılır.</p><Link href="/tr" className="mt-6 font-semibold underline underline-offset-4">Siteye dön</Link></main>;
  if (await currentUser()) redirect("/admin");
  if (!(await hasUsers())) redirect("/admin/kurulum");
  return <LoginForm />;
}
