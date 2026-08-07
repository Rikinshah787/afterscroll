"use client";

import { Home, Brain, Sparkles, BarChart3, Check, Settings2 } from "lucide-react";
import { XLogo } from "./icons";
import ThemeToggle from "./ThemeToggle";

export const navItems = [
  { label: "Home", icon: Home },
  { label: "Saved", icon: Brain },
  { label: "Ask", icon: Sparkles },
  { label: "Insights", icon: BarChart3 },
  { label: "Settings", icon: Settings2 },
] as const;

export type NavLabel = (typeof navItems)[number]["label"];

export default function Sidebar({
  active,
  onNavChange,
  xConnected,
}: {
  active: NavLabel;
  onNavChange: (label: NavLabel) => void;
  xConnected: boolean;
}) {
  return (
    <aside className="custom-scroll sticky top-0 flex h-screen w-[72px] shrink-0 flex-col gap-6 overflow-y-auto border-r border-border bg-card px-3 py-4 sm:w-[276px] sm:px-5 sm:py-6">
      {/* Brand */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[15px] font-bold text-white"
            style={{
              background:
                "linear-gradient(135deg, var(--primary) 0%, #8b6bff 100%)",
            }}
          >
            AS
          </span>
          <div className="hidden leading-tight sm:block">
            <p className="text-[15px] font-bold">AfterScroll</p>
            <p className="text-[11px] text-muted">Turn saves into action</p>
          </div>
        </div>
        <span className="hidden sm:inline-flex">
          <ThemeToggle />
        </span>
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1">
        {navItems.map(({ label, icon: Icon }) => (
          <button
            key={label}
            type="button"
            aria-current={active === label ? "page" : undefined}
            aria-label={label}
            onClick={() => onNavChange(label)}
            className={`flex items-center justify-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors sm:justify-start ${
              active === label
                ? "bg-primary text-white shadow-sm"
                : "text-muted hover:bg-primary-50 hover:text-primary"
            }`}
          >
            <Icon size={18} strokeWidth={2} />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto rounded-xl border border-border bg-card-muted p-2.5 sm:p-3">
        <div className="flex items-center justify-center gap-2 sm:justify-start">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-black text-white">
            <XLogo size={12} />
          </span>
          <div className="hidden min-w-0 sm:block">
            <p className="text-[11px] font-semibold">X</p>
            <p
              className="flex items-center gap-1 text-[10px] font-medium"
              style={{ color: xConnected ? "var(--success)" : "var(--muted)" }}
            >
              {xConnected && <Check size={10} strokeWidth={3} />}
              {xConnected ? "Connected" : "Not connected"}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
