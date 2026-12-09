import type { ButtonHTMLAttributes } from "react";

export const buttonClassName =
  "surface-primary inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium tracking-tight text-primary-foreground transition-[transform,filter] duration-150 hover:brightness-110 active:scale-[0.98] active:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-50";

export function Button({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button {...props} className={`${buttonClassName} ${className}`} />;
}
