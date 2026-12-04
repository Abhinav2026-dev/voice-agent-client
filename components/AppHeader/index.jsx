'use client';

import { logout } from '#/lib/auth';

function AppHeader() {
  return (
    <header className="sticky top-0 z-20 flex items-center justify-between border-b border-primary-900/20 bg-gradient-to-r from-primary-800 via-primary-600 to-cyan-600 px-6 py-4 text-white shadow-md">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15 text-xl font-bold ring-1 ring-white/30">
          N
        </div>
        <div>
          <h1 className="text-xl font-semibold leading-tight tracking-tight">Nexsales Voice Agent Dashboard</h1>
          <p className="text-xs text-primary-100/80">Live call monitoring &amp; conversation history</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-300 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-300" />
          </span>
          Live
        </div>
        <button
          type="button"
          onClick={logout}
          className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold ring-1 ring-white/20 hover:bg-white/20"
        >
          Log out
        </button>
      </div>
    </header>
  );
}

export default AppHeader;
