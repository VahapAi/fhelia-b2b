import { fold } from "@/lib/i18n/config";

/** Fhelia logosu, marka dosyasındaki ölçülerle çizilmiş vektör. Rengi bulunduğu yerin yazı renginden alır. */
const RAYS = "M53.6 1.7L53.6 15.2M53.6 17.8L53.6 23.6M69.8 3.7L68.6 8.8M67.1 12.2L63.1 25.8M84.7 11.6L83.1 13.5M81.9 15.3L70.9 30.5M96.4 23.1L88.6 28.8M80.5 34.4L76.7 37.4M103.8 37.7L96.4 40M94.4 40.8L79.7 45.6M79.7 54.1L98.8 54.1M102.1 54.1L106.7 54.1M37.4 3.7L39.7 11M40.9 15.1L44.5 26M22.6 11.6L24.9 14.7M26.3 16.6L36.7 30.6M11 23.1L21.7 30.8M26.6 34.4L30.6 37.4M3.7 37.6L10.6 39.9M12.4 40.6L20.2 43.1M22.3 44L27.9 45.7M1 54.1L5.8 54.1M14.5 54.1L27.6 54.1";
const MONOGRAM = "M46.33 39.31L51.29 39.31M46.36 47.78L46.36 43.46L49.83 43.46M54.49 39.31L55.78 39.31L55.78 47.78M60.61 39.31L60.61 47.78M55.78 43.46L60.61 43.46";
const WORD = "M126.14 10.29L147 10.29M126.29 45.86L126.29 27.71L140.86 27.71M160.43 10.29L165.86 10.29L165.86 45.86M186.14 10.29L186.14 45.86M165.86 27.71L186.14 27.71M231.29 10.29L211 10.29L211 45.57L231.29 45.57M211 27.71L221.57 27.71M251.43 10.29L251.43 45.57L270.29 45.57L270.29 41.14M286.14 10.29L301.86 10.29M294.14 10.29L294.14 45.43M286.14 45.43L301.86 45.43M317 45.86L328.57 10.29L330.57 10.29L342.43 45.86M321.86 36.43L337.29 36.43";
export const Brand = ({ className = "h-9" }: { className?: string }) => (
  <svg viewBox="0 0 346 56" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`w-auto shrink-0 ${className}`}>
    <path d={RAYS} strokeWidth="1.5" strokeLinecap="butt" /><path d={MONOGRAM} strokeWidth="2" /><path d={WORD} strokeWidth="6" />
  </svg>
);
type LogoProps = { name: string; logo?: string; className?: string };
/** Panelden logo yüklendiyse o, yüklenmediyse Fhelia logosu görünür. Marka adı değiştirilirse ad yazıyla yazılır. */
export const Logo = ({ name, logo, className = "h-7 lg:h-9" }: LogoProps) => logo
  // eslint-disable-next-line @next/next/no-img-element -- ölçüsü bilinmeyen logo
  ? <img src={logo} alt={name} className={`w-auto max-w-56 object-contain ${className}`} />
  : fold(name).trim() === "fhelia" ? <span className="block" dir="ltr"><Brand className={className} /><span className="sr-only">{name}</span></span>
  : <span className="text-[1.625rem] leading-none font-bold tracking-[-0.055em]">{name}</span>;
