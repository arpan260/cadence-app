import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, LoaderCircle, RefreshCw } from "lucide-react";
import AddSubscriptionModal from "./components/AddSubscriptionModal.jsx";
import AnalyticsView from "./components/AnalyticsView.jsx";
import AuthPage from "./components/AuthPage.jsx";
import CalendarView from "./components/CalendarView.jsx";
import Overview from "./components/Overview.jsx";
import PlaceholderPage from "./components/PlaceholderPage.jsx";
import SettingsView from "./components/SettingsView.jsx";
import SubscriptionsView from "./components/SubscriptionsView.jsx";
import Sidebar from "./components/Sidebar.jsx";
import SubscriptionDrawer from "./components/SubscriptionDrawer.jsx";
import TopHeader from "./components/TopHeader.jsx";
import { categoryTotals, getActiveCount, getMonthlySpend, getTrialCount, getUpcomingRenewalSummary } from "./data/subscriptions.js";
import { createSubscription as insertSubscription, deleteSubscription as removeSubscription, fetchSubscriptions, updateSubscription as persistSubscription } from "./lib/subscriptionsApi.js";
import { isSupabaseConfigured, supabase } from "./lib/supabase.js";
import { DEFAULT_CURRENCY, formatUserName, isCurrencyCode } from "./utils/format.js";
import { convertCurrencyAmount } from "./utils/exchangeRates.js";
import usePwaInstall from "./hooks/usePwaInstall.js";
import useExchangeRates from "./hooks/useExchangeRates.js";

const LandingPage = lazy(() => import("./components/LandingPage.jsx"));
const PrivacyPage = lazy(() => import("./components/PrivacyPage.jsx"));

function PublicPageFallback() {
  return <main className="grid min-h-screen place-items-center bg-[#F9FAFB] text-xs text-gray-500">Loading Cadence…</main>;
}

export default function App() {
  const pwaInstall = usePwaInstall();
  const pathname = window.location.pathname.replace(/\/+$/, "") || "/";
  const [page, setPage] = useState("Overview");
  const [subscriptions, setSubscriptions] = useState([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedSubscriptionId, setSelectedSubscriptionId] = useState(null);
  const [session, setSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(isSupabaseConfigured);
  const [authError, setAuthError] = useState("");
  const [subscriptionsLoading, setSubscriptionsLoading] = useState(false);
  const [subscriptionsLoadError, setSubscriptionsLoadError] = useState(false);
  const [retryFetch, setRetryFetch] = useState(0);
  const [signingOut, setSigningOut] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [currency, setCurrency] = useState(() => {
    const savedCurrency = localStorage.getItem("cadence_currency");
    return isCurrencyCode(savedCurrency) ? savedCurrency : DEFAULT_CURRENCY;
  });

  const userId = session?.user?.id;
  const userEmail = session?.user?.email ?? "";
  const userName = formatUserName(userEmail);
  const exchangeRateState = useExchangeRates(pathname === "/app" && Boolean(session));
  const exchangeRates = exchangeRateState.data;
  const displaySubscriptions = useMemo(() => subscriptions.map((subscription) => {
    const billingCurrency = subscription.billingCurrency || DEFAULT_CURRENCY;
    return {
      ...subscription,
      baseAmount: Number(subscription.amount),
      amount: convertCurrencyAmount(Number(subscription.amount), billingCurrency, currency, exchangeRates.rates),
    };
  }), [subscriptions, currency, exchangeRates]);

  useEffect(() => {
    if (!userId || !supabase) return undefined;

    let active = true;
    const profileCurrency = session.user.user_metadata?.preferred_currency;
    if (isCurrencyCode(profileCurrency)) {
      setCurrency(profileCurrency);
      localStorage.setItem("cadence_currency", profileCurrency);
      return () => { active = false; };
    }

    supabase.auth.updateUser({ data: { preferred_currency: currency } }).then(({ error }) => {
      if (active && error) setRequestError(`Currency saved on this device but could not be synced to your account: ${error.message}`);
    }).catch((error) => {
      if (active) setRequestError(`Currency saved on this device but could not be synced to your account: ${error.message || "Please try again."}`);
    });

    return () => { active = false; };
  }, [userId]);

  useEffect(() => {
    const isPrivacyPage = pathname === "/privacy";
    document.title = isPrivacyPage
      ? "Privacy Policy | Cadence"
      : pathname === "/"
        ? "Cadence — Subscription & Recurring Expense Tracker"
        : "Cadence — Subscription workspace";
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute(
        "content",
        isPrivacyPage
          ? "Read how Cadence handles account, Google Sign-In, and subscription information."
          : "Track recurring subscriptions, understand spending, and stay ahead of upcoming renewals with Cadence.",
      );
    }
  }, [pathname]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return undefined;

    let active = true;
    const { data: { subscription: authSubscription } } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!active) return;
      setSession(nextSession);
      setAuthError("");
      setRequestError("");
      setAuthLoading(false);
    });

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error) setAuthError(error.message);
      setSession(data.session);
      setAuthLoading(false);
    }).catch((error) => {
      if (!active) return;
      setAuthError(error.message || "Could not restore your session.");
      setAuthLoading(false);
    });

    return () => {
      active = false;
      authSubscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authLoading && session && pathname === "/login") {
      window.location.replace("/app");
    }
  }, [authLoading, pathname, session]);

  useEffect(() => {
    let active = true;
    if (!userId) {
      setSubscriptions([]);
      setSelectedSubscriptionId(null);
      setSubscriptionsLoadError(false);
      setSubscriptionsLoading(false);
      return () => { active = false; };
    }

    setSubscriptions([]);
    setSelectedSubscriptionId(null);
    setSubscriptionsLoadError(false);
    setSubscriptionsLoading(true);
    setRequestError("");

    fetchSubscriptions(userId).then((data) => {
      if (!active) return;
      setSubscriptions(data);
    }).catch((error) => {
      if (!active) return;
      setSubscriptionsLoadError(true);
      setRequestError(`Could not load subscriptions: ${error.message || "Please try again."}`);
    }).finally(() => {
      if (active) setSubscriptionsLoading(false);
    });

    return () => { active = false; };
  }, [userId, retryFetch]);

  const monthlySpend = useMemo(() => getMonthlySpend(displaySubscriptions), [displaySubscriptions]);
  const activeCount = useMemo(() => getActiveCount(subscriptions), [subscriptions]);
  const trialCount = useMemo(() => getTrialCount(subscriptions), [subscriptions]);
  const categoryBreakdown = useMemo(() => categoryTotals(displaySubscriptions), [displaySubscriptions]);
  const upcoming = useMemo(() => getUpcomingRenewalSummary(displaySubscriptions), [displaySubscriptions]);
  const selectedSubscription = displaySubscriptions.find((subscription) => subscription.id === selectedSubscriptionId) ?? null;

  const closeDrawer = useCallback(() => setSelectedSubscriptionId(null), []);
  const closeModal = useCallback(() => setModalOpen(false), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);

  const addSubscription = async (subscription) => {
    if (!userId) throw new Error("Sign in again before adding a subscription.");
    setRequestError("");
    try {
      const saved = await insertSubscription(userId, subscription);
      setSubscriptions((current) => [...current, { ...saved, isUpcoming: true, isNew: true }]);
    } catch (error) {
      setRequestError(`Could not add subscription: ${error.message || "Please try again."}`);
      throw error;
    }
  };

  const updateSubscription = async (id, updates) => {
    if (!userId) throw new Error("Sign in again before updating a subscription.");
    const previous = subscriptions.find((subscription) => subscription.id === id);
    if (!previous) throw new Error("This subscription is no longer available.");

    setRequestError("");
    setSubscriptions((current) => current.map((subscription) =>
      subscription.id === id ? { ...subscription, ...updates } : subscription
    ));

    try {
      const saved = await persistSubscription(userId, id, updates);
      setSubscriptions((current) => current.map((subscription) =>
        subscription.id === id ? { ...saved, isNew: previous.isNew } : subscription
      ));
    } catch (error) {
      setSubscriptions((current) => current.map((subscription) =>
        subscription.id === id ? previous : subscription
      ));
      setRequestError(`Could not update subscription: ${error.message || "Please try again."}`);
      throw error;
    }
  };

  const toggleSubscriptionStatus = (id) => {
    const subscription = subscriptions.find((item) => item.id === id);
    if (!subscription) return Promise.reject(new Error("This subscription is no longer available."));
    return updateSubscription(id, { status: subscription.status === "Paused" ? "Active" : "Paused" });
  };

  const toggleReminder = (id) => {
    const subscription = subscriptions.find((item) => item.id === id);
    if (!subscription) return Promise.reject(new Error("This subscription is no longer available."));
    return updateSubscription(id, { reminderEnabled: !subscription.reminderEnabled });
  };

  const deleteSubscription = async (id) => {
    if (!userId) throw new Error("Sign in again before deleting a subscription.");
    const previous = subscriptions.find((subscription) => subscription.id === id);
    if (!previous) throw new Error("This subscription is no longer available.");

    setRequestError("");
    setSubscriptions((current) => current.filter((subscription) => subscription.id !== id));
    try {
      await removeSubscription(userId, id);
    } catch (error) {
      setSubscriptions((current) => [...current, previous].sort((a, b) => a.nextCharge.localeCompare(b.nextCharge)));
      setRequestError(`Could not delete subscription: ${error.message || "Please try again."}`);
      throw error;
    }
  };

  const signOut = async () => {
    if (!supabase || signingOut) return;
    setSigningOut(true);
    setRequestError("");
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      setRequestError(`Could not sign out: ${error.message || "Please try again."}`);
    } finally {
      setSigningOut(false);
    }
  };

  const navigate = (nextPage) => {
    setPage(nextPage);
    setSearch("");
  };

  const changeCurrency = async (nextCurrency) => {
    if (!isCurrencyCode(nextCurrency)) throw new RangeError(`Unsupported currency: ${nextCurrency}`);
    setCurrency(nextCurrency);
    setRequestError("");
    localStorage.setItem("cadence_currency", nextCurrency);
    if (!userId || !supabase) return;

    try {
      const { error } = await supabase.auth.updateUser({
        data: { preferred_currency: nextCurrency },
      });
      if (error) throw error;
    } catch (error) {
      setRequestError(`Currency saved on this device but could not be synced to your account: ${error.message || "Please try again."}`);
    }
  };

  if (pathname === "/privacy") {
    return <Suspense fallback={<PublicPageFallback />}><PrivacyPage /></Suspense>;
  }
  if (pathname === "/" || (pathname !== "/login" && pathname !== "/app")) {
    return <Suspense fallback={<PublicPageFallback />}><LandingPage hasSession={Boolean(session)} currency={currency} onCurrencyChange={changeCurrency} currencyError={requestError} /></Suspense>;
  }

  if (authLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-[#F9FAFB] text-gray-600">
        <div className="flex items-center gap-2 text-xs"><LoaderCircle className="animate-spin text-indigo-600" size={17} /> Restoring your session…</div>
      </main>
    );
  }

  if (pathname === "/login" || !session) return <AuthPage initialError={authError} install={pwaInstall} />;

  return (
    <div className="min-h-screen bg-[#F9FAFB] text-gray-900">
      <Sidebar
        activePage={page}
        activeCount={activeCount}
        currency={currency}
        onCurrencyChange={changeCurrency}
        userName={userName}
        userEmail={userEmail}
        install={pwaInstall}
        signingOut={signingOut}
        onSignOut={signOut}
        onNavigate={navigate}
        isOpen={sidebarOpen}
        onClose={closeSidebar}
      />
      <div className="min-h-screen lg:pl-64">
        <TopHeader
          pageTitle={page}
          search={search}
          onSearch={(val) => { setSearch(val); if (val.trim() && page !== "Overview") navigate("Overview"); }}
          onAdd={() => setModalOpen(true)}
          onMenuOpen={() => setSidebarOpen(true)}
          addDisabled={subscriptionsLoading || subscriptionsLoadError}
          subscriptions={displaySubscriptions}
          currency={currency}
          onCurrencyChange={changeCurrency}
          onSelectSubscription={setSelectedSubscriptionId}
        />
        <main>
          {exchangeRateState.warning && (
            <div className="mx-4 mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3.5 py-3 text-[11px] leading-5 text-amber-800 sm:mx-7 lg:mx-9" role="status">
              {exchangeRateState.warning}
            </div>
          )}
          {requestError && (
            <div className="mx-4 mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-3 text-[11px] leading-5 text-rose-700 sm:mx-7 lg:mx-9" role="alert">
              <AlertCircle size={15} className="mt-0.5 shrink-0" />
              <span>{requestError}</span>
            </div>
          )}
          {subscriptionsLoading ? (
            <div className="grid min-h-[calc(100vh-76px)] place-items-center text-xs text-gray-500">
              <div className="flex items-center gap-2"><LoaderCircle className="animate-spin text-indigo-600" size={17} /> Loading your subscriptions…</div>
            </div>
          ) : subscriptionsLoadError ? (
            <section className="mx-auto mt-16 max-w-md px-5 text-center">
              <span className="mx-auto grid h-12 w-12 place-items-center rounded-xl bg-rose-50 text-rose-600"><AlertCircle size={21} /></span>
              <h2 className="mt-4 text-sm font-semibold text-gray-900">Subscriptions could not be loaded</h2>
              <p className="mt-2 text-xs leading-5 text-gray-500">Check your connection and Supabase table setup, then try again.</p>
              <button onClick={() => { setRequestError(""); setRetryFetch((value) => value + 1); }} className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white hover:bg-indigo-700">
                <RefreshCw size={14} /> Retry
              </button>
            </section>
          ) : page === "Overview" ? (
            <Overview
              subscriptions={displaySubscriptions}
              currency={currency}
              monthlySpend={monthlySpend}
              upcomingCount={upcoming.count}
              upcomingAmount={upcoming.amount}
              activeCount={activeCount}
              trialCount={trialCount}
              categoryBreakdown={categoryBreakdown}
              search={search}
              userName={userName}
              onViewCalendar={() => navigate("Calendar")}
              onSelectSubscription={setSelectedSubscriptionId}
            />
          ) : page === "Analytics" ? (
            <AnalyticsView subscriptions={displaySubscriptions} currency={currency} />
          ) : page === "Calendar" ? (
            <CalendarView subscriptions={displaySubscriptions} currency={currency} onSelectSubscription={setSelectedSubscriptionId} />
          ) : (
            page === "Settings" ? <SettingsView userName={userName} userEmail={userEmail} subscriptions={displaySubscriptions} currency={currency} rates={exchangeRates.rates} exchangeRateDate={exchangeRates.asOf} /> : page === "Subscriptions" ? <SubscriptionsView subscriptions={displaySubscriptions} search={search} currency={currency} onSelectSubscription={setSelectedSubscriptionId} onAdd={() => setModalOpen(true)} /> : <PlaceholderPage page={page} onBack={() => navigate("Overview")} />
          )}
        </main>
      </div>
      <AddSubscriptionModal open={modalOpen} onClose={closeModal} onAdd={addSubscription} currency={currency} rates={exchangeRates.rates} />
      <SubscriptionDrawer
        subscription={selectedSubscription}
        currency={currency}
        rates={exchangeRates.rates}
        onClose={closeDrawer}
        onUpdate={updateSubscription}
        onToggleStatus={toggleSubscriptionStatus}
        onToggleReminder={toggleReminder}
        onDelete={deleteSubscription}
      />
    </div>
  );
}
