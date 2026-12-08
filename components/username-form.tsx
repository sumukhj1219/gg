"use client";

import { useState, type FormEvent } from "react";
import { siteConfig } from "@/lib/config";
import { useGardenTransition } from "./garden/garden-transition";
import { AnimatedInput } from "./ui/animated-input";
import { Button } from "./ui/button";

export function UsernameForm() {
  const [username, setUsername] = useState("");
  const { load, isPending } = useGardenTransition();

  // Without JS the form still works as a plain GET to /?user=…
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (username.trim()) load(username);
  }

  return (
    <form action="/" method="get" onSubmit={handleSubmit} className="flex w-full max-w-sm items-center gap-2" aria-busy={isPending}>
      <label htmlFor="username" className="sr-only">
        GitHub username
      </label>
      <AnimatedInput
        id="username"
        name={siteConfig.usernameParam}
        value={username}
        onValueChange={setUsername}
        prefix="@"
        placeholder="github username"
        required
        maxLength={39}
        autoComplete="off"
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        className="h-10 min-w-0 flex-1 rounded-xl bg-secondary text-[15px] ring-1 ring-transparent transition-shadow focus-within:ring-primary/20"
      />
      <Button type="submit">Grow</Button>
    </form>
  );
}
