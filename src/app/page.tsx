"use client";

import { useState } from "react";
import Sidebar, { type NavLabel } from "@/components/Sidebar";
import YourMemory from "@/components/YourMemory";
import AskAfterScroll from "@/components/AskAfterScroll";
import IntelligenceEconomics from "@/components/IntelligenceEconomics";
import ScoutInsights from "@/components/ScoutInsights";
import SettingsPanel from "@/components/SettingsPanel";
import SourceConnect from "@/components/SourceConnect";

export default function Home() {
  const [active, setActive] = useState<NavLabel>("Home");
  const [xConnected, setXConnected] = useState(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar
        active={active}
        onNavChange={setActive}
        xConnected={xConnected}
      />

      <main className="mx-auto flex min-w-0 max-w-[1360px] flex-1 flex-col gap-6 p-4 sm:p-8">
        {active === "Home" && (
          <section className="mx-auto w-full max-w-[1160px] space-y-5 pt-2">
            <SourceConnect
              xConnected={xConnected}
              onConnectionChange={setXConnected}
              onOpenAsk={() => setActive("Ask")}
            />
            <ScoutInsights />
          </section>
        )}

        {active === "Saved" && <YourMemory fullPage />}
        {active === "Ask" && <AskAfterScroll />}
        {active === "Insights" && <IntelligenceEconomics />}
        {active === "Settings" && (
          <SettingsPanel
            xConnected={xConnected}
            onConnectionChange={setXConnected}
          />
        )}
      </main>
    </div>
  );
}
