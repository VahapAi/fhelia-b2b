"use client";
import { useShop } from "@/components/shop/context";
import { ButtonLink } from "@/components/ui/button";

export default function NotFound() {
  const { t, href } = useShop();
  return <div className="px-gutter py-28 text-center md:py-40"><p className="text-sm text-soft">404</p><h1 className="mt-3 text-title">{t.nfTitle}</h1><p className="mx-auto mt-3 max-w-md text-soft">{t.nfText}</p><div className="mt-8 flex flex-wrap justify-center gap-3"><ButtonLink href={href("/urunler")}>{t.allProducts}</ButtonLink><ButtonLink kind="line" href={href("/")}>{t.home}</ButtonLink></div></div>;
}
