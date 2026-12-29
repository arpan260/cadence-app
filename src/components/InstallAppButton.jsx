import { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";

export default function InstallAppButton({ install, variant = "sidebar" }) {
  const [guideOpen, setGuideOpen] = useState(false);
  const [promptFailed, setPromptFailed] = useState(false);

  useEffect(() => {
    if (!guideOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") setGuideOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [guideOpen]);

  if (!install || install.isInstalled) return null;

  const openGuide = () => {
    setPromptFailed(false);
    setGuideOpen(true);
  };

  const handleInstall = async () => {
    if (!install.isInstallable) {
      openGuide();
      return;
    }

    try {
      await install.promptInstall();
    } catch {
      setPromptFailed(true);
      setGuideOpen(true);
    }
  };

  const isAuth = variant === "auth";
  const buttonClass = isAuth
    ? "inline-flex h-9 items-center gap-2 rounded-lg border border-indigo-200 bg-white px-3 text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100"
    : "flex w-full items-center gap-2.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3 py-2.5 text-left text-[11px] font-semibold text-indigo-700 transition hover:bg-indigo-100";

  return (
    <>
      <div className={isAuth ? "mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50/60 px-3.5 py-3" : "mb-3"}>
        {isAuth && <p className="m-0 text-[10px] text-gray-600">Keep Cadence close at hand.</p>}
        <button type="button" className={buttonClass} onClick={handleInstall}>
          <Download size={15} strokeWidth={2} />
          Install App
        </button>
      </div>

      {guideOpen && (
        <div
          className="fixed inset-0 z-[70] grid place-items-center bg-slate-950/40 p-4 backdrop-blur-[2px]"
          onMouseDown={(event) => { if (event.target === event.currentTarget) setGuideOpen(false); }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="install-guide-title"
            className="w-full max-w-[390px] rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Smartphone size={19} /></span>
              <div className="min-w-0 flex-1">
                <h2 id="install-guide-title" className="text-[15px] font-semibold tracking-tight text-gray-950">Install Cadence</h2>
                <p className="mt-1 text-[11px] leading-5 text-gray-500">Add the app to your device for quick access.</p>
              </div>
              <button onClick={() => setGuideOpen(false)} className="icon-button -mr-1 -mt-1" aria-label="Close install instructions"><X size={17} /></button>
            </div>

            {promptFailed && <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[10px] leading-4 text-amber-800">Your browser could not open the install prompt. Follow these steps instead.</p>}

            <ol className="mt-5 space-y-3">
              <li className="flex items-start gap-3 rounded-lg border border-gray-100 bg-gray-50/70 p-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">1</span>
                <p className="pt-0.5 text-[11px] leading-5 text-gray-700">
                  {install.isIos
                    ? "In Safari, tap the Share icon in the toolbar."
                    : "Open your browser menu or tap the install icon in the address bar."}
                </p>
              </li>
              <li className="flex items-start gap-3 rounded-lg border border-gray-100 bg-gray-50/70 p-3">
                <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-indigo-100 text-[10px] font-bold text-indigo-700">2</span>
                <p className="pt-0.5 text-[11px] leading-5 text-gray-700">
                  {install.isIos
                    ? <>Select <strong>“Add to Home Screen”</strong>, then tap <strong>“Add”</strong>.</>
                    : <>Choose <strong>“Install Cadence”</strong> or <strong>“Add to Home screen”</strong>.</>}
                </p>
              </li>
            </ol>
            <button onClick={() => setGuideOpen(false)} className="mt-5 h-9 w-full rounded-lg bg-indigo-600 text-[11px] font-semibold text-white transition hover:bg-indigo-700">Got it</button>
          </section>
        </div>
      )}
    </>
  );
}
