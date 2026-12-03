"use client";
import SettingsProvider from "./SettingsProvider";
import Sidebar from "./Sidebar";

export default function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <SettingsProvider>
      <Sidebar />
      <main className="min-h-dvh pb-20 md:pb-0 md:pl-60">{children}</main>
    </SettingsProvider>
  );
}
