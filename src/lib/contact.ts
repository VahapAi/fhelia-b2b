/** Rakamlardan okunur numara: 905545742838 → +90 554 574 28 38 */
export const showPhone = (digits: string) => { const d = digits.replace(/\D/g, ""), m = /^90(\d{3})(\d{3})(\d\d)(\d\d)$/.exec(d); return m ? `+90 ${m.slice(1).join(" ")}` : d && `+${d}`; };

/** Google Haritalar bağlantısındaki konum: önce işaretin (!3d…!4d…, query=), yoksa görünümün (@…) koordinatı */
const pointOf = (url: string) => { const u = url.replace(/%2C/gi, ","), m = /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/.exec(u) ?? /[?&](?:query|q|ll)=(-?\d+\.\d+),\+?(-?\d+\.\d+)/.exec(u) ?? /@(-?\d+\.\d+),(-?\d+\.\d+)/.exec(u); return m && `${m[1]},${m[2]}`; };

/** Harita, bağlantıda konum varsa oraya, yoksa adrese açılır. İç kapı numarası aramayı şaşırttığı için çıkarılır. "Haritayı yerleştir" adresi olduğu gibi kullanılır. */
export function mapLinks({ address, mapUrl, lang }: { address: string; mapUrl: string; lang: string }) {
  const custom = /^https:\/\/www\.google\.com\/maps\/embed\?/.test(mapUrl), place = address.replace(/,?\s*İç Kapı\s*(No)?\s*:?\s*\d+/i, "").replace(/\s*\n\s*/g, ", ").trim(), q = encodeURIComponent(pointOf(mapUrl) ?? place);
  return {
    frame: custom ? mapUrl : q && `https://www.google.com/maps?q=${q}&z=16&hl=${lang}&output=embed`,
    open: mapUrl && !custom ? mapUrl : q && `https://www.google.com/maps/search/?api=1&query=${q}`,
  };
}
