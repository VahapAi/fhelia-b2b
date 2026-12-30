const P = {
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.8-1.7L20 20", close: "M5 5l14 14M19 5 5 19", menu: "M3 7h18M3 12h18M3 17h12", down: "m6 9 6 6 6-6", right: "m9 5 7 7-7 7", left: "m15 5-7 7 7 7",
  list: "M8 4H6a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-2M9 2.8h6v3H9zM9 11h6M9 15h6", listAdd: "M8 4H6a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-2M9 2.8h6v3H9zM12 10.5v6M9 13.5h6",
  plus: "M12 5v14M5 12h14", minus: "M5 12h14", trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", check: "m5 12.5 4.5 4.5L19 7.5", filter: "M4 7h10M18 7h2M4 17h2M10 17h10M14 5v4M8 15v4", zoom: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13Zm4.8-1.7L20 20M10.5 8v5M8 10.5h5",
  copy: "M9 9h11v11H9zM15 9V4H4v11h5", link: "M10 14a4 4 0 0 0 5.7 0l3-3A4 4 0 0 0 13 5.300l-1 1M14 10a4 4 0 0 0-5.700 0l-3 3A4 4 0 0 0 11 18.700l1-1", globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3 12h18M12 3c2.500 2.600 3.500 5.700 3.500 9s-1 6.400-3.500 9c-2.500-2.600-3.500-5.700-3.500-9S9.500 5.600 12 3Z",
  pause: "M9 6v12M15 6v12", play: "M8 5.5v13L18.500 12z",
  drag: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01", up: "m6 15 6-6 6 6", eye: "M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12ZM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z", image: "M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 5M15.500 9.500h.01",
  desktop: "M3 5h18v11H3zM9 20h6M12 16v4", mobile: "M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM11 18h2", external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
} as const;
export type IconName = keyof typeof P;
const sized = (c: string) => `shrink-0 ${/(^| )size-/.test(c) ? "" : "size-5 "}${c}`;
export const Icon = ({ name, className = "" }: { name: IconName; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={name === "drag" ? 2.6 : 1.5} strokeLinecap="round" strokeLinejoin="round" className={sized(className)} aria-hidden><path d={P[name]} /></svg>
);
export const WaIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={sized(className)} aria-hidden><path d="M12.040 2a9.900 9.900 0 0 0-8.500 14.970L2.100 22l5.160-1.350A9.900 9.900 0 1 0 12.040 2Zm0 1.800a8.100 8.100 0 1 1-4.130 15.070l-.3-.18-3.060.8.820-2.980-.2-.310A8.100 8.100 0 0 1 12.040 3.800ZM8.500 7.330c-.2 0-.52.070-.790.370-.270.300-1.040 1.020-1.040 2.480s1.070 2.880 1.220 3.080c.150.200 2.070 3.300 5.100 4.500 2.520.990 3.030.800 3.580.750.550-.050 1.770-.720 2.020-1.420.250-.700.250-1.300.170-1.420-.070-.130-.270-.200-.570-.350s-1.770-.870-2.040-.970c-.270-.100-.470-.150-.670.150-.200.300-.770.970-.940 1.170-.180.200-.350.220-.650.070-.300-.150-1.260-.460-2.400-1.480-.890-.790-1.490-1.770-1.660-2.070-.170-.300-.020-.460.130-.610.140-.130.300-.350.450-.520.150-.170.200-.300.300-.500.100-.200.050-.370-.020-.520-.080-.150-.670-1.620-.920-2.220-.240-.580-.490-.500-.670-.510Z" /></svg>
);
export const TgIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" className={sized(className)} aria-hidden><path d="M21 4 2.500 11.300l5.700 2L18 6.800l-7.400 7.600L17.500 20 21 4ZM8.200 13.300 9.500 19.500l3-3.600" /></svg>
);
