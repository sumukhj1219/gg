/** App-wide configuration. Keep environment-independent constants here. */
export const siteConfig = {
  name: "Git Garden",
  description: "Grow a miniature garden from your GitHub contributions.",
  /** Garden shown when no username is provided. */
  defaultUsername: "sumukhj1219",
  /** Search param that carries the username. */
  usernameParam: "user",
} as const;
