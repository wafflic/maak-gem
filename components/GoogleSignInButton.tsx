"use client";

import { useState } from "react";
import { useLang } from "../lib/i18n";
import { useBardySession } from "../lib/scrollStore";
import { GOOGLE_SYNC_PROFILES } from "../lib/personalBridges";

export function GoogleSignInButton() {
  const { t } = useLang();
  const { state, applyGoogleSyncProfile } = useBardySession();
  const [panelOpen, setPanelOpen] = useState(false);

  const isBlockedForMinor =
    !state.input.isAdult18Plus || state.input.groupChip === "rehla";

  return (
    <div className="space-y-3">
      <button
        type="button"
        disabled={isBlockedForMinor}
        onClick={() => setPanelOpen((o) => !o)}
        className="min-h-[48px] px-5 rounded-full bg-white text-obsidian border border-black/20 hover:border-obsidian shadow-xs text-sm font-semibold inline-flex items-center gap-3 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {/* Official Google G SVG */}
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.7-2.4 3.6v3h3.8c2.2-2.1 3.6-5.1 3.6-8.8Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.2 0 6-1.1 8-2.9l-3.8-3c-1.1.7-2.5 1.2-4.2 1.2-3.2 0-5.9-2.2-6.9-5.1H1.2v3.1C3.2 21.3 7.3 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.1 14.2c-.2-.7-.4-1.5-.4-2.2s.1-1.5.4-2.2V6.7H1.2C.4 8.3 0 10.1 0 12s.4 3.7 1.2 5.3l3.9-3.1Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4C17.9 1.2 15.2 0 12 0 7.3 0 3.2 2.7 1.2 6.7l3.9 3.1c1-2.9 3.7-5 6.9-5Z"
          />
        </svg>
        {isBlockedForMinor
          ? t("Google Disabled (Rehla / Under-18 PDPL)", "جوجل معطّل لرحلات المدارس")
          : t("Continue with Google", "المتابعة باستخدام جوجل")}
      </button>

      {panelOpen && !isBlockedForMinor && (
        <div className="animate-fade-soft rounded-2xl bg-white border border-black/15 shadow-md p-4 space-y-3 max-w-xl">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-black/8">
            <p className="text-xs font-bold text-obsidian">
              {t("Choose a Google account to continue to SESH (𓏞)", "اختر حساب جوجل للمتابعة إلى سِش (𓏞)")}
            </p>
            <button
              type="button"
              onClick={() => setPanelOpen(false)}
              className="text-xs text-stone hover:text-obsidian cursor-pointer"
            >
              ✕
            </button>
          </div>
          <div className="grid sm:grid-cols-3 gap-2.5">
            {GOOGLE_SYNC_PROFILES.map((prof) => (
              <button
                key={prof.id}
                type="button"
                onClick={() => {
                  applyGoogleSyncProfile(prof.id);
                  setPanelOpen(false);
                }}
                className="text-start rounded-xl bg-alabaster border border-black/10 hover:border-obsidian p-3 cursor-pointer"
              >
                <p className="text-sm font-bold text-obsidian">{prof.name}</p>
                <p className="text-[11px] text-stone mt-0.5">{t(prof.label_en, prof.label_ar)}</p>
                <p className="text-[10px] text-teal font-mono mt-1">
                  {prof.name.toLowerCase()}@gmail.com
                </p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
