import { ArrowLeft, ShieldCheck } from "lucide-react";

function PolicySection({ title, children }) {
  return (
    <section className="border-b border-gray-100 py-6 last:border-0">
      <h2 className="text-sm font-semibold tracking-tight text-gray-900">{title}</h2>
      <div className="mt-3 space-y-3 text-xs leading-6 text-gray-600">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex h-[68px] max-w-4xl items-center justify-between px-5 sm:px-8">
          <a href="/" className="flex items-center gap-2.5" aria-label="Cadence home">
            <span className="grid h-8 w-8 place-items-center rounded-[10px] bg-indigo-600 text-white">
              <span className="cadence-mark" aria-hidden="true"><i /><i /><i /></span>
            </span>
            <span className="text-[17px] font-bold tracking-[-0.06em] text-gray-950">Cadence</span>
          </a>
          <a href="/" className="inline-flex items-center gap-1.5 text-[11px] font-medium text-gray-600 hover:text-gray-950">
            <ArrowLeft size={14} /> Home
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8 sm:py-14">
        <article className="rounded-2xl border border-gray-200 bg-white px-5 py-7 shadow-sm sm:px-10 sm:py-10">
          <div className="flex items-start gap-3 border-b border-gray-100 pb-6">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><ShieldCheck size={19} /></span>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.13em] text-indigo-600">Cadence</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-[-0.045em] text-gray-950 sm:text-3xl">Privacy Policy</h1>
              <p className="mt-2 text-[10px] text-gray-400">Last updated: January 1, 2027</p>
            </div>
          </div>

          <p className="pt-6 text-xs leading-6 text-gray-600">
            This policy explains what information Cadence processes when you visit the site or use the subscription workspace, including when you sign in with Google. Cadence is a subscription and recurring-expense tracker. It does not process subscription payments.
          </p>

          <PolicySection title="Information we process">
            <p><strong className="font-semibold text-gray-800">Account and Google profile information.</strong> When you choose Google Sign-In, Google and Supabase Auth process the authentication request. The account information made available to Cadence can include your email address, Google account identifier, and profile fields such as your name or profile picture. Cadence uses your email address to identify your account and personalize the workspace; the app currently derives its displayed name from the email address and does not display a Google profile picture. Cadence does not receive your Google password.</p>
            <p><strong className="font-semibold text-gray-800">Subscription information you enter.</strong> This includes service names, categories, amounts, billing cycles, renewal dates, status, and reminder preferences. These records are stored in the Cadence Supabase database and associated with your account.</p>
            <p><strong className="font-semibold text-gray-800">Workspace preferences.</strong> Your workspace name is saved in browser storage and sent to your Supabase account metadata when you save settings. Your preferred display currency is saved in browser storage and synced to your Supabase account metadata so it can follow your account across devices. Your monthly budget preference is stored in browser local storage on the device and browser you use; it is not synced to the Cadence database.</p>
            <p><strong className="font-semibold text-gray-800">Technical information.</strong> The hosting and authentication providers may process connection and diagnostic information, such as IP address, browser/device details, request timestamps, and security events, to deliver and protect their services.</p>
          </PolicySection>

          <PolicySection title="How we use information">
            <p>Cadence uses account information to authenticate you, keep your workspace associated with your account, show your profile email, and provide account support. Subscription and preference information is used to calculate spending summaries, display renewal calendars and analytics, let you manage your records, and provide CSV export. Provider-generated technical information is used to operate, secure, and troubleshoot the service.</p>
            <p>Cadence does not use Google profile information for advertising, sell personal information, or access Gmail, Google Drive, Google Contacts, or Google Calendar.</p>
          </PolicySection>

          <PolicySection title="Where information is stored and who processes it">
            <p><strong className="font-semibold text-gray-800">Supabase</strong> provides authentication and the PostgreSQL database used for account and subscription data. Subscription access is protected by database row-level security policies that scope records to the signed-in user.</p>
            <p><strong className="font-semibold text-gray-800">Google</strong> handles Google Sign-In and supplies the account information returned through that sign-in flow. The site also loads the Inter font from Google Fonts, which may receive standard connection information when your browser requests the font.</p>
            <p><strong className="font-semibold text-gray-800">Vercel</strong> hosts and delivers the Cadence website and may process standard request information as part of hosting, security, and diagnostics.</p>
            <p><strong className="font-semibold text-gray-800">Exchange rates</strong> are retrieved from the public <code>open.er-api.com</code> endpoint using EUR as a fixed base currency. These requests do not include account or subscription information; the returned rates are cached in browser local storage for offline use.</p>
            <p>
              These providers process information under their own privacy terms:
              {" "}<a className="font-medium text-indigo-600 hover:text-indigo-700" href="https://supabase.com/privacy" target="_blank" rel="noreferrer">Supabase</a>,
              {" "}<a className="font-medium text-indigo-600 hover:text-indigo-700" href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google</a>, and
              {" "}<a className="font-medium text-indigo-600 hover:text-indigo-700" href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noreferrer">Vercel</a>.
              {" "}Cadence does not sell personal information or share it with advertising networks.
            </p>
          </PolicySection>

          <PolicySection title="Cookies, browser storage, and security">
            <p>The sign-in session is persisted in browser storage by the Supabase client so you can remain signed in. Cadence also uses browser local storage for the workspace name, preferred display currency, monthly budget preference, and cached exchange rates described above. The app does not include a third-party advertising or web-analytics tracker.</p>
            <p>Cadence uses HTTPS for connections to the production site and relies on Supabase authentication, access controls, and row-level security to protect account data. No method of internet transmission or storage can be guaranteed completely secure, so keep your sign-in credentials private and sign out on shared devices.</p>
          </PolicySection>

          <PolicySection title="Retention and your choices">
            <p>Account and subscription information is retained while your account is active and as needed to provide the service, comply with legal obligations, resolve disputes, and protect the service. You can export your subscription list as a CSV and delete individual subscription records in the app.</p>
            <p>Cadence does not currently offer in-app account deletion. To request deletion of your account and associated data, or to request access or correction, contact <a className="font-medium text-indigo-600 hover:text-indigo-700" href="mailto:arpan.asdev2600@gmail.com">arpan.asdev2600@gmail.com</a>. Deleting an account removes its associated subscription rows; provider backup and security records may remain for a limited period under the provider's retention practices.</p>
            <p>You can revoke Cadence's Google account access through your Google Account settings. Clearing browser local storage removes locally saved preferences and the persisted browser session, but does not delete information already stored in Supabase.</p>
          </PolicySection>

          <PolicySection title="Children and policy updates">
            <p>Cadence is not designed for children under 13, and we do not knowingly seek to collect their personal information. If you believe a child has provided account information, contact us so we can review the request.</p>
            <p>We may update this policy as the service changes. The current version and its effective date will be posted on this page.</p>
          </PolicySection>

          <div className="pt-6 text-xs leading-6 text-gray-600">
            <strong className="font-semibold text-gray-800">Contact.</strong> For privacy questions or requests, email <a className="font-medium text-indigo-600 hover:text-indigo-700" href="mailto:arpan.asdev2600@gmail.com">arpan.asdev2600@gmail.com</a>.
          </div>
        </article>
      </main>
      <footer className="pb-8 text-center text-[10px] text-gray-400">
        <a href="/login" className="hover:text-gray-700">Sign in</a>
        <span className="mx-2">·</span>
        <a href="/" className="hover:text-gray-700">Cadence home</a>
      </footer>
    </div>
  );
}
