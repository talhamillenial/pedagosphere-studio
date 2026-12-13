import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Compass,
  Sparkles,
  ClipboardCheck,
  ShieldAlert,
  PenLine,
  BarChart3,
  Menu,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLesson } from "@/lib/lesson-store";

const NAV = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/studio", label: "Instructional Design Studio", icon: Compass },
  { to: "/designer", label: "AI Lesson Designer", icon: Sparkles },
  { to: "/evaluation", label: "TRACE–R Evaluation Engine", icon: ClipboardCheck },
  { to: "/critical-errors", label: "Critical-Error Review", icon: ShieldAlert },
  { to: "/review", label: "Teacher Review & Revision", icon: PenLine },
  { to: "/reports", label: "Reassessment & Reports", icon: BarChart3 },
] as const;

function Brand() {
  return (
    <div className="px-2">
      <div className="font-display text-2xl font-semibold text-sidebar-accent-foreground">
        Pedago<span className="text-sidebar-primary">Sphere</span>
      </div>
      <p className="mt-1 text-[11px] uppercase tracking-[0.16em] text-sidebar-foreground/70">
        Powered by TRACE–R
      </p>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { storageError } = useLesson();
  const nav = (
    <nav aria-label="Main" className="mt-8 flex flex-col gap-1">
      {NAV.map(({ to, label, icon: Icon }, i) => (
        <Link
          key={to}
          to={to}
          onClick={() => setOpen(false)}
          activeOptions={{ exact: to === "/" }}
          className="group flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-2 focus-visible:outline-sidebar-ring"
          activeProps={{
            className: "bg-sidebar-accent text-sidebar-accent-foreground font-semibold",
          }}
        >
          <Icon className="h-4 w-4 shrink-0" aria-hidden />
          <span className="flex-1">{label}</span>
          {i > 0 && <span className="text-[10px] text-sidebar-foreground/50">{i}</span>}
        </Link>
      ))}
    </nav>
  );
  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[18rem_1fr]">
      <aside className="hidden bg-sidebar p-5 lg:sticky lg:top-0 lg:block lg:h-screen">
        <Brand />
        {nav}
        <p className="absolute bottom-5 left-5 right-5 text-[11px] leading-relaxed text-sidebar-foreground/60">
          Instructional design across all disciplines · Grades 5–10
        </p>
      </aside>
      <div className="flex items-center justify-between bg-sidebar px-4 py-3 lg:hidden">
        <Brand />
        <button
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="rounded-md p-2 text-sidebar-accent-foreground hover:bg-sidebar-accent"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      {open && <div className={cn("bg-sidebar px-4 pb-4 lg:hidden")}>{nav}</div>}
      <main className="mx-auto w-full max-w-6xl px-5 py-8 md:px-10 md:py-12">
        {storageError && (
          <div
            role="alert"
            className="mb-6 rounded-lg border border-destructive bg-card p-4 text-sm text-destructive"
          >
            {storageError}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
