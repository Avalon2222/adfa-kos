import type { IconId } from "@/data/content";

const paths: Record<IconId | "check" | "arrow" | "pin" | "people" | "bed" | "ruler" | "play", string[]> = {
  taman: ["M12 21v-8", "M12 13c-3.5 0-6-2.3-6-5.8C8.8 7 12 8.6 12 13z", "M12 13c0-4.6 2.4-7.4 6-8 .4 4.4-1.8 8-6 8z", "M5 21h14"],
  dapur: ["M5 10h14v9a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19z", "M8 6.5c0-1 1-1 1-2M12 6.5c0-1 1-1 1-2M16 6.5c0-1 1-1 1-2", "M3 10h18"],
  kerja: ["M3.5 17.5h17", "M6 17.5V8a1.5 1.5 0 0 1 1.5-1.5h9A1.5 1.5 0 0 1 18 8v9.5", "M10 14h4"],
  atap: ["M3 12 12 5l9 7", "M6 10.5V20h12v-9.5", "M17 4.5a2 2 0 1 0 2.5 2.5"],
  laundry: ["M5.5 3.5h13A1.5 1.5 0 0 1 20 5v14a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19V5a1.5 1.5 0 0 1 1.5-1.5z", "M12 18a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9z", "M7 6.5h.01M10 6.5h.01"],
  parkir: ["M5 20.5V3.5h7a5 5 0 0 1 0 10H5", "M5 20.5h3"],
  aman: ["M12 3.5 5 6v5.5c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6z", "m9 12 2.2 2.2L15.5 10"],
  bersih: ["M9 3.5v5M15 3.5v5", "M6 8.5h12l-1 12H7z", "M9.5 12.5v4M14.5 12.5v4"],
  check: ["m5 12.5 4.5 4.5L19 7.5"],
  arrow: ["M5 12h13", "m13 6 6 6-6 6"],
  pin: ["M12 21s6.5-5.6 6.5-11a6.5 6.5 0 0 0-13 0C5.5 15.4 12 21 12 21z", "M12 12.2a2.4 2.4 0 1 0 0-4.8 2.4 2.4 0 0 0 0 4.8z"],
  people: ["M9 11a3.2 3.2 0 1 0 0-6.4A3.2 3.2 0 0 0 9 11z", "M3 19.5c.4-3.3 2.8-5.2 6-5.2s5.6 1.9 6 5.2", "M16 4.9a3.2 3.2 0 0 1 0 6", "M18 14.7c1.7.7 2.7 2.3 3 4.8"],
  bed: ["M3 18.5V6", "M3 15.5h18v3", "M21 15.5v-3a3 3 0 0 0-3-3h-7v6", "M7 12.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z"],
  ruler: ["M3.5 16.5 16.5 3.5l4 4-13 13z", "m7 13 1.5 1.5M10 10l1.5 1.5M13 7l1.5 1.5"],
  play: ["M8 5.5v13l10.5-6.5z"],
};

export type IconName = keyof typeof paths;

export function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name].map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}
