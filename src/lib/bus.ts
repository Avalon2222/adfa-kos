import type { RoomId } from "../data/rooms.ts";
import type { StopId } from "../tour/timeline.ts";
import type { QuoteInput } from "./price.ts";

/** Pesan antarbagian halaman: obrolan mengisi kalkulator, denah mengisi formulir survei, dan seterusnya. */
type Events = {
  quote: Partial<QuoteInput>;
  unit: number;
  survey: { type?: RoomId; unit?: number; months?: number; note?: string };
  /** Memutar tur ke perhentian tertentu. */
  tour: StopId;
  /** Menyaring denah ke satu tipe kamar. */
  plan: RoomId;
};

export function send<K extends keyof Events>(name: K, detail: Events[K]): void {
  window.dispatchEvent(new CustomEvent(`kos:${name}`, { detail }));
}

export function listen<K extends keyof Events>(name: K, handler: (detail: Events[K]) => void): () => void {
  const wrapped = (event: Event) => handler((event as CustomEvent<Events[K]>).detail);
  window.addEventListener(`kos:${name}`, wrapped);
  return () => window.removeEventListener(`kos:${name}`, wrapped);
}
