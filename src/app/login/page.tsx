"use client";
import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Loader2 } from "lucide-react";
import Logo from "@/components/Logo";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(params.get("error") ? "Google sign-in didn't complete. Please try again." : null);
  const [notice, setNotice] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null); setNotice(null);
    const supabase = createClient();
    const { data, error } = mode === "login"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/auth/callback` } });
    setBusy(false);
    if (error) return setError(error.message);
    if (mode === "signup" && !data.session) return setNotice("Check your email for a confirmation link, then log in.");
    router.replace("/chat");
    router.refresh();
  }

  async function google() {
    setError(null);
    const { error } = await createClient().auth.signInWithOAuth({ provider: "google", options: { redirectTo: `${location.origin}/auth/callback` } });
    if (error) setError(error.message);
  }

  return (
    <main className="grid min-h-dvh md:grid-cols-2">
      <section className="uli-bg hidden flex-col justify-end p-12 md:flex">
        <h2 className="font-display text-5xl font-bold leading-[1.05] text-[#F2F5F1]">Kedu ka ị mere?</h2>
        <p className="mt-4 max-w-sm text-lg text-[#F2F5F1]/75">Learn Central Igbo by talking. Start with a greeting and keep the conversation going.</p>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-sm">
          <Logo />
          <h1 className="mt-8 font-display text-3xl font-bold">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
          <button onClick={google} className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-line bg-surface font-medium hover:bg-raised">
            <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.2C12.4 13.7 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z"/><path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.1.8-4.6l-7.9-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.2-13.5-9.9l-7.9 6.2C6.5 42.6 14.6 48 24 48z"/></svg>
            Continue with Google
          </button>
          <p className="my-5 text-center text-xs text-muted">or use your email</p>
          <form onSubmit={submit} className="space-y-3">
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" aria-label="Email" autoComplete="email"
              className="h-12 w-full rounded-xl border border-line bg-surface px-4 outline-none focus:border-brand" />
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password (6+ characters)" aria-label="Password"
              autoComplete={mode === "login" ? "current-password" : "new-password"} className="h-12 w-full rounded-xl border border-line bg-surface px-4 outline-none focus:border-brand" />
            {error && <p role="alert" className="text-sm text-alert">{error}</p>}
            {notice && <p role="status" className="text-sm text-leaf">{notice}</p>}
            <button type="submit" disabled={busy} className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand font-semibold text-brand-ink disabled:opacity-60">
              {busy && <Loader2 size={17} className="animate-spin" />}{mode === "login" ? "Log in" : "Sign up"}
            </button>
          </form>
          <p className="mt-5 text-center text-sm text-muted">
            {mode === "login" ? "New to Chirp?" : "Already have an account?"}{" "}
            <button onClick={() => { setMode(mode === "login" ? "signup" : "login"); setError(null); setNotice(null); }} className="font-semibold text-ink underline underline-offset-4">
              {mode === "login" ? "Create an account" : "Log in"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return <Suspense><LoginForm /></Suspense>;
}
