import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { LovableMark } from "@lovable.dev/cloud-auth-js/react";
import { ArrowLeft, BookOpen, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Layout } from "@/components/site/Layout";
import { useAuth } from "@/components/site/AuthProvider";
import { lovable } from "@/integrations/lovable";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in or create an account — Jamia Miftahul Qura'an Husainniya" },
      { name: "description", content: "Sign in or create an account for Jamia Miftahul Qura'an Husainniya." },
      { property: "og:title", content: "Sign in — Jamia Miftahul Qura'an Husainniya" },
      { property: "og:description", content: "Sign in or create an account for Jamia Miftahul Qura'an Husainniya." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AuthPage,
});

type AuthMode = "sign-in" | "sign-up";
type SocialProvider = "google" | "lovable";

function AuthPage() {
  const { user, loading: checkingSession } = useAuth();
  const [mode, setMode] = useState<AuthMode>("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [socialBusy, setSocialBusy] = useState<SocialProvider | null>(null);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      if (mode === "sign-up") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;

        if (data.session) {
          setSuccessMessage("Your account is ready and you’re signed in.");
        } else {
          setSuccessMessage("Account created. Check your email and confirm your address before signing in.");
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        setSuccessMessage("You’re signed in successfully.");
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "We couldn’t complete that request. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleSocialSignIn(provider: SocialProvider) {
    setSocialBusy(provider);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      const { error } = await lovable.auth.signInWithOAuth(provider, {
        redirect_uri: window.location.origin,
      });
      if (error) throw error;
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "We couldn’t start sign-in. Please try again.");
      setSocialBusy(null);
    }
  }

  function changeMode(nextMode: AuthMode) {
    setMode(nextMode);
    setErrorMessage("");
    setSuccessMessage("");
  }

  return (
    <Layout>
      <section className="relative isolate overflow-hidden bg-gradient-hero py-14 text-primary-foreground md:py-20">
        <div className="absolute inset-0 -z-10 islamic-pattern opacity-30" />
        <div className="container mx-auto px-4">
          <div className="mx-auto max-w-lg rounded-3xl border border-border bg-card p-6 text-card-foreground shadow-elegant sm:p-9">
            {checkingSession ? (
              <div className="flex min-h-64 items-center justify-center" role="status" aria-label="Checking sign-in status">
                <LoaderCircle className="h-7 w-7 animate-spin text-primary" />
              </div>
            ) : user ? (
              <div className="py-5 text-center">
                <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
                  <BookOpen className="h-7 w-7" />
                </div>
                <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Account ready</p>
                <h1 className="mt-3 text-3xl font-bold">You’re signed in</h1>
                <p className="mt-3 break-all text-sm text-muted-foreground">{user.email}</p>
                <Link to="/" className="mt-7 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 font-semibold text-primary-foreground transition-smooth hover:bg-primary-glow">
                  <ArrowLeft className="h-4 w-4" /> Return to the website
                </Link>
              </div>
            ) : (
              <>
                <div className="text-center">
                  <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-accent text-primary">
                    <BookOpen className="h-7 w-7" />
                  </div>
                  <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Jamia Miftahul Qura'an Husainniya</p>
                  <h1 className="mt-3 text-3xl font-bold">{mode === "sign-in" ? "Welcome back" : "Create your account"}</h1>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {mode === "sign-in" ? "Sign in to continue to your account." : "Join us by creating an account with your email."}
                  </p>
                </div>

                <div className="mt-7 grid gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy || socialBusy !== null}
                    onClick={() => void handleSocialSignIn("google")}
                    className="h-11 w-full rounded-md border-[#747775] bg-white px-3 text-[#1f1f1f] hover:bg-[#f8f9fa] hover:text-[#1f1f1f]"
                  >
                    {socialBusy === "google" ? <LoaderCircle className="animate-spin" /> : <GoogleMark />}
                    Continue with Google
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy || socialBusy !== null}
                    onClick={() => void handleSocialSignIn("lovable")}
                    className="h-11 w-full rounded-md border-input bg-card text-card-foreground hover:bg-accent hover:text-accent-foreground"
                  >
                    {socialBusy === "lovable" ? <LoaderCircle className="animate-spin" /> : <LovableMark className="size-[18px]" />}
                    Continue with Lovable
                  </Button>
                </div>

                <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
                  <div className="h-px flex-1 bg-border" />
                  <span>or continue with email</span>
                  <div className="h-px flex-1 bg-border" />
                </div>

                <form onSubmit={(event) => void handleSubmit(event)} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="auth-email">Email address</Label>
                    <Input
                      id="auth-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={(event) => setEmail(event.target.value)}
                      required
                      disabled={busy || socialBusy !== null}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="auth-password">Password</Label>
                    <Input
                      id="auth-password"
                      name="password"
                      type="password"
                      autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
                      placeholder="Enter your password"
                      value={password}
                      onChange={(event) => setPassword(event.target.value)}
                      required
                      disabled={busy || socialBusy !== null}
                    />
                  </div>

                  {errorMessage && <p role="alert" className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{errorMessage}</p>}
                  {successMessage && <p role="status" className="rounded-xl bg-accent px-4 py-3 text-sm text-accent-foreground">{successMessage}</p>}

                  <Button type="submit" disabled={busy || socialBusy !== null} className="h-11 w-full rounded-full bg-gradient-gold text-gold-foreground shadow-gold hover:brightness-95">
                    {busy && <LoaderCircle className="animate-spin" />}
                    {mode === "sign-in" ? "Sign in" : "Create account"}
                  </Button>
                </form>

                <p className="mt-6 text-center text-sm text-muted-foreground">
                  {mode === "sign-in" ? "New here? " : "Already have an account? "}
                  <button
                    type="button"
                    onClick={() => changeMode(mode === "sign-in" ? "sign-up" : "sign-in")}
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {mode === "sign-in" ? "Create an account" : "Sign in"}
                  </button>
                </p>
              </>
            )}
          </div>
        </div>
      </section>
    </Layout>
  );
}

function GoogleMark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]">
      <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z" />
      <path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z" />
    </svg>
  );
}