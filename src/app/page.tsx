"use client";

import { useEffect, useState } from "react";
import Sidebar, { type NavLabel } from "@/components/Sidebar";
import YourMemory from "@/components/YourMemory";
import AskAfterScroll from "@/components/AskAfterScroll";
import IntelligenceEconomics from "@/components/IntelligenceEconomics";
import ScoutInsights from "@/components/ScoutInsights";
import SettingsPanel from "@/components/SettingsPanel";
import SourceConnect from "@/components/SourceConnect";
import CalendarPlan from "@/components/CalendarPlan";
import { socialMedoa, type Connections } from "@/lib/socialMedoa";

const disconnected: Connections = { x: false, instagram: false, youtube: false, google: false };

export default function Home() {
  const [active, setActive] = useState<NavLabel>("Home");
  const [connections, setConnections] = useState<Connections>(disconnected);
  const [connectionError, setConnectionError] = useState("");
  const [dataVersion, setDataVersion] = useState(0);

  const refreshConnections = async () => {
    try {
      setConnections(await socialMedoa.connections());
      setConnectionError("");
    } catch (error) {
      setConnections(disconnected);
      setConnectionError(error instanceof Error ? error.message : "Social-MeDoa is unavailable.");
    }
  };

  useEffect(() => {
    void refreshConnections();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar
        active={active}
        onNavChange={setActive}
        xConnected={connections.x}
      />

      <main className="mx-auto flex min-w-0 max-w-[1360px] flex-1 flex-col gap-6 p-4 sm:p-8">
        {active === "Home" && (
          <section className="mx-auto w-full max-w-[1160px] space-y-5 pt-2">
            <SourceConnect
              connections={connections}
              onConnectionsRefresh={refreshConnections}
              onDataChanged={() => setDataVersion((version) => version + 1)}
              backendError={connectionError}
              onOpenAsk={() => setActive("Ask")}
            />
            <ScoutInsights refreshKey={dataVersion} />
            <CalendarPlan
              calendarConnected={connections.google}
              refreshKey={dataVersion}
              onChanged={() => setDataVersion((version) => version + 1)}
            />
          </section>
        )}

        {active === "Saved" && <YourMemory fullPage refreshKey={dataVersion} />}
        {active === "Ask" && <AskAfterScroll />}
        {active === "Insights" && <IntelligenceEconomics />}
        {active === "Settings" && (
          <SettingsPanel
            connections={connections}
            onConnectionsRefresh={refreshConnections}
            backendError={connectionError}
          />
        )}
      </main>
    </div>
  );
}
