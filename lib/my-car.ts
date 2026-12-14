"use client";

import { useSyncExternalStore } from "react";

/*
  "Makina ime": the visitor picks their car once ("volkswagen/golf-5" or a make "audi");
  the catalogue filters to it and the WhatsApp order message includes it.
  Kept in localStorage only, nothing leaves the phone until they press send.
*/
const KEY = "hoxha:car";
const listeners = new Set<() => void>();

export function getMyCar(): string | null {
  return read();
}

function read(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export function setMyCar(car: string | null) {
  try {
    if (car) localStorage.setItem(KEY, car);
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => e.key === KEY && l();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

export const useMyCar = () => useSyncExternalStore(subscribe, read, () => null);
