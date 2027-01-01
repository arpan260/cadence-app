import { useState } from "react";
import { AlertCircle, ArrowRight, Eye, EyeOff, LockKeyhole, Mail } from "lucide-react";
import InstallAppButton from "./InstallAppButton.jsx";
import { isSupabaseConfigured, supabase } from "../lib/supabase.js";
import { getSignupEmailError } from "../utils/signupValidation.js";

export default function AuthPage({ initialError = "", install }) {
  const [mode, setMode] = useState("sign-in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState(initialError);
  const [notice, setNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const isSubmitting = submitting || googleSubmitting;
  const signingUp = mode === "sign-up";

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");

    if (!isSupabaseConfigured || !supabase) {
      setError("Add your Supabase project URL and publishable key to .env, then restart the dev server.");
      return;
    }

    if (signingUp) {
      const emailError = getSignupEmailError(email);
      if (emailError) {
        setError(emailError);
        return;
      }
    }

    setSubmitting(true);
    try {
      const result = signingUp
        ? await supabase.auth.signUp({ email: email.trim(), password })
        : await supabase.auth.signInWithPassword({ email: email.trim(), password });

      if (result.error) throw result.error;
      if (signingUp && !result.data.session) {
        setNotice("Account created. Check your email to confirm your address, then sign in.");
      }
    } catch (requestError) {
      setError(requestError.message || "Authentication failed. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const signInWithGoogle = async () => {
    setError("");
    setNotice("");

    if (!isSupabaseConfigured || !supabase) {
      setError("Add your Supabase project URL and publishable key to .env, then restart the dev server.");
      return;
    }

    setGoogleSubmitting(true);
    try {
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin },
      });

      if (authError) throw authError;
    } catch (requestError) {
      setError(requestError.message || "Google sign-in failed. Please try again.");
    } finally {
      setGoogleSubmitting(false);
    }
  };

  const changeMode = (nextMode) => {
    setMode(nextMode);
    setError("");
    setNotice("");
  };

  return (
    <main className="grid min-h-screen place-items-center bg-[#F9FAFB] px-4 py-10">
      <div className="w-full max-w-[410px]">
        <div className="mb-7 flex items-center justify-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <span className="cadence-mark" aria-hidden="true"><i /><i /><i /></span>
          </span>
          <span className="text-[22px] font-bold tracking-[-0.06em] text-gray-950">Cadence</span>
        </div>
        <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-card sm:p-8">
          <div className="mb-6">
            <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-indigo-600">SUBSCRIPTION WORKSPACE</p>
            <h1 className="mt-2 text-[23px] font-semibold tracking-[-0.045em] text-gray-950">{signingUp ? "Create your account" : "Welcome back"}</h1>
            <p className="mt-1.5 text-xs text-gray-500">{signingUp ? "Start managing recurring expenses with your team." : "Sign in to continue to your subscription workspace."}</p>
          </div>

          {!isSupabaseConfigured && (
            <div className="mb-4 flex gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-[11px] leading-5 text-amber-800" role="status">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>Supabase setup is needed before authentication can connect. Replace the placeholders in the local <code className="rounded bg-amber-100 px-1">.env</code> file with your project URL and publishable key.</span>
            </div>
          )}

          {error && (
            <div className="mb-4 flex gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-[11px] leading-5 text-rose-700" role="alert">
              <AlertCircle size={15} className="mt-0.5 shrink-0" /> <span>{error}</span>
            </div>
          )}
          {notice && <p className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-[11px] leading-5 text-emerald-800" role="status">{notice}</p>}

          <form className="space-y-4" onSubmit={submit}>
            <label className="form-field">
              <span>Email address</span>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                <input className="pl-9" style={{paddingLeft:"2.35rem"}} data-p="" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@company.com" />
              </div>
            </label>
            <label className="form-field">
              <span>Password</span>
              <div className="relative">
                <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                <input className="pl-9" style={{paddingLeft:"2.35rem"}} data-p=" pr-10" type={showPassword ? "text" : "password"} autoComplete={signingUp ? "new-password" : "current-password"} minLength={6} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="At least 6 characters" />
                <button className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-md text-gray-400 hover:bg-gray-50 hover:text-gray-700" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"}>
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </label>
            <button className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-70" type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Please wait…" : signingUp ? "Create account" : "Sign in"}
              {!isSubmitting && <ArrowRight size={15} />}
            </button>
          </form>

          <div className="my-5 flex items-center gap-3" aria-hidden="true">
            <span className="h-px flex-1 bg-gray-200" />
            <span className="text-[9px] font-semibold tracking-[0.1em] text-gray-400">OR CONTINUE WITH</span>
            <span className="h-px flex-1 bg-gray-200" />
          </div>
          <button
            className="inline-flex h-10 w-full items-center justify-center gap-2.5 rounded-lg border border-gray-200 bg-white px-4 text-xs font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-wait disabled:opacity-70"
            type="button"
            onClick={signInWithGoogle}
            disabled={isSubmitting}
          >
            <span className="grid h-5 w-5 place-items-center rounded-full border border-gray-200 text-[13px] font-bold text-[#4285F4]" aria-hidden="true">G</span>
            {googleSubmitting ? "Connecting to Google…" : "Continue with Google"}
          </button>

          <p className="mt-5 text-center text-xs text-gray-500">
            {signingUp ? "Already have an account?" : "New to Cadence?"}{" "}
            <button className="font-semibold text-indigo-600 hover:text-indigo-700 disabled:opacity-50" onClick={() => changeMode(signingUp ? "sign-in" : "sign-up")} disabled={isSubmitting}>
              {signingUp ? "Sign in" : "Create account"}
            </button>
          </p>
        </section>
        <InstallAppButton install={install} variant="auth" />
        <p className="mt-5 text-center text-[10px] text-gray-400">Your workspace data is private to your account.</p>
        <p className="mt-3 text-center text-[10px] text-gray-400"><a href="/privacy" className="hover:text-gray-700">Privacy policy</a><span className="mx-2">·</span><a href="/" className="hover:text-gray-700">Cadence home</a></p>
      </div>
    </main>
  );
}
