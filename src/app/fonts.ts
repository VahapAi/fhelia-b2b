import { IBM_Plex_Sans_Arabic, Manrope } from "next/font/google";

const manrope = Manrope({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-manrope", display: "swap" });
const arabic = IBM_Plex_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "600", "700"], variable: "--font-arabic", display: "swap", preload: false });
export const fonts = `${manrope.variable} ${arabic.variable}`;
