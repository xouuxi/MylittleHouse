import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...classes: ClassValue[]) => twMerge(clsx(classes));

export const dateCourte = (t?: number | null) =>
  t ? new Date(t).toLocaleDateString("fr-CH", { day: "numeric", month: "short", year: "numeric" }) : "";

export const pluriel = (n: number, mot: string) => `${n} ${mot}${n > 1 ? "s" : ""}`;
