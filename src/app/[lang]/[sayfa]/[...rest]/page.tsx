import { notFound } from "next/navigation";
/** Hiçbir sayfaya uymayan adresler, dile uygun 404 sayfasını görür */
export default function Missing() { notFound(); }
