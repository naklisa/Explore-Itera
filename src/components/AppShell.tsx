"use client";

import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "./ThemeProvider";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import { FloatingKatingFab } from "./FloatingKatingFab";
import { VisitorTracker } from "./VisitorTracker";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A] antialiased transition-colors duration-200 selection:bg-[#F59E0B]/30 selection:text-[#0F172A] dark:bg-[#020617] dark:text-slate-100 dark:selection:text-white">
          <VisitorTracker />
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <FloatingKatingFab />
        </div>
      </MotionConfig>
    </ThemeProvider>
  );
}
