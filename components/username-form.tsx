import Form from "next/form";
import Link from "next/link";
import { siteConfig } from "@/lib/config";

export function UsernameForm() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-2">
      <Form action="/" className="flex w-full items-center gap-2 rounded-xl bg-white/[0.04] p-1.5 ring-1 ring-white/10 focus-within:ring-lime-400/50">
        <label htmlFor="username" className="sr-only">
          GitHub username
        </label>
        <span aria-hidden className="pl-2 text-stone-500">@</span>
        <input
          id="username"
          name={siteConfig.usernameParam}
          placeholder="github-username"
          required
          maxLength={39}
          autoComplete="off"
          autoCapitalize="none"
          autoCorrect="off"
          spellCheck={false}
          className="min-w-0 flex-1 bg-transparent py-2 text-base text-stone-100 outline-none placeholder:text-stone-600"
        />
        <button
          type="submit"
          className="rounded-lg bg-lime-500 px-4 py-2 text-sm font-semibold text-lime-950 transition-colors hover:bg-lime-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300"
        >
          Grow garden
        </button>
      </Form>
      <Link href="/" className="text-xs text-stone-500 hover:text-stone-300">
        or view the sample garden
      </Link>
    </div>
  );
}
