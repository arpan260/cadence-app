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
        options: { redirectTo: new URL("/app", window.location.origin).toString() },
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
            <svg className="h-[18px] w-[18px] shrink-0" viewBox="0 0 120 120" aria-hidden="true" focusable="false">
              <path fill="#4285F4" d="M117.6 61.3636364c0-4.2545455-.381818-8.3454546-1.090909-12.2727273H60V72.3h32.2909091c-1.3909091 7.5-5.6181818 13.8545455-11.9727273 18.109091v15.054545L99.709091 105.463636c11.345454-10.445454 17.890909-25.827272 17.890909-44.1Z" />
              <path fill="#34A853" d="M60 120c16.2 0 29.781818-5.372727 39.709091-14.536364L80.318182 90.409091C74.945455 94.009091 68.072727 96.136364 60 96.136364c-15.627273 0-28.854545-10.554546-33.572727-24.736364H6.381818v15.545455C16.254545 106.554545 36.545455 120 60 120Z" />
              <path fill="#FBBC05" d="M26.427273 71.4C25.227273 67.8 24.545455 63.954545 24.545455 60s.681818-7.8 1.881818-11.4V33.054545H6.381818C2.318182 41.154545 0 50.318182 0 60s2.318182 18.845455 6.381818 26.945455L26.427273 71.4Z" />
              <path fill="#EA4335" d="M60 23.863636c8.809091 0 16.718182 3.027273 22.936364 8.972728l17.209091-17.209091C89.754545 5.945455 76.172727 0 60 0 36.545455 0 16.254545 13.445455 6.381818 33.054545L26.427273 48.6C31.145455 34.418182 44.372727 23.863636 60 23.863636Z" />
            </svg>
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
