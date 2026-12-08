/**
 * Message written on the bare soil. Fades in once loading settles, so it
 * appears after the previous garden has sunk away.
 */
export function SoilMessage({ title, detail, pending }: { title: string; detail?: string; pending: boolean }) {
  return (
    <div
      role="status"
      className={`pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 px-6 text-center transition-[opacity,filter] duration-500 ${
        pending ? "opacity-0 blur-[2px]" : "opacity-100 blur-0 delay-200"
      }`}
    >
      <p className="text-base font-medium text-[#f4efe6] [text-shadow:0_1px_2px_rgb(0_0_0/0.45)]">{title}</p>
      {detail && <p className="text-sm text-[#f4efe6]/70 [text-shadow:0_1px_2px_rgb(0_0_0/0.45)]">{detail}</p>}
    </div>
  );
}
