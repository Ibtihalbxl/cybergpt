import {
  createFileRoute,
  Outlet,
  redirect,
  Link,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import {
  Shield,
  LayoutDashboard,
  AlertTriangle,
  Bot,
  LogOut,
  Network,
  FileText,
  Activity,
} from "lucide-react";
import { useEffect, useState } from "react";

type RouteUser = {
  id: string;
  email?: string;
  mode?: "demo";
};

function getDemoUser(): RouteUser | null {
  try {
    const raw = localStorage.getItem("cybergpt_demo_user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export const Route = createFileRoute("/_authenticated")({
  beforeLoad: async () => {
    const demoUser = getDemoUser();
    if (demoUser) return { user: demoUser };

    try {
      const { data, error } = await supabase.auth.getUser();
      if (error || !data.user) throw redirect({ to: "/auth" });
      return { user: data.user };
    } catch {
      throw redirect({ to: "/auth" });
    }
  },
  component: AuthedLayout,
});

function AuthedLayout() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const signOut = async () => {
    localStorage.removeItem("cybergpt_demo_user");
    localStorage.removeItem("cybergpt_demo_incidents");
    localStorage.removeItem("cybergpt_demo_chat");
    await supabase.auth.signOut().catch(() => undefined);
    navigate({ to: "/auth", replace: true });
  };

  const nav = [
    { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/incidents", label: "Incidents", icon: AlertTriangle },
    { to: "/reports", label: "Rapports", icon: FileText },
    { to: "/chat", label: "Chatbot IA", icon: Bot },
  ] as const;

  return (
    <div className="flex h-screen flex-col bg-background text-foreground overflow-hidden">
      <header className="flex h-12 flex-shrink-0 items-center justify-between border-b border-sidebar-border bg-sidebar px-5 gap-4">
        <div className="flex items-center gap-2.5">
          <div className="grid h-7 w-7 place-items-center rounded-md bg-gradient-ember shadow-ember">
            <Shield className="h-3.5 w-3.5 text-ember-foreground" />
          </div>
          <span className="font-mono text-[13px] font-bold tracking-wider">
            CYBER<span className="text-ember">GPT</span>
          </span>
          <span className="hidden md:inline font-mono text-[9px] uppercase tracking-widest text-muted-foreground border border-border rounded px-1.5 py-0.5">
            v2.0 - SOC
          </span>
          {user.mode === "demo" && (
            <span className="hidden md:inline font-mono text-[9px] uppercase tracking-widest text-info border border-info/30 rounded px-1.5 py-0.5">
              demo local
            </span>
          )}
        </div>

        <div className="hidden md:flex items-center gap-5 text-xs">
          <div className="flex items-center gap-2">
            <span className="live-dot" />
            <span className="font-mono text-[10px] text-ok uppercase tracking-widest">
              Systeme actif
            </span>
          </div>
          <div className="flex items-center gap-2 bg-destructive/10 border border-destructive/30 rounded px-2 py-1">
            <Activity className="h-3 w-3 text-red-400 blink" />
            <span className="font-mono text-[10px] text-red-400 uppercase tracking-wider threat-pulse">
              Niveau menace: eleve
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4 ml-auto">
          <span className="hidden md:inline font-mono text-[11px] text-muted-foreground">
            {time.toLocaleTimeString("fr-FR", { hour12: false })} UTC
          </span>
          <div className="hidden md:flex items-center gap-2 rounded-md bg-surface border border-border px-2.5 py-1">
            <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Operateur
            </span>
            <span className="font-mono text-[10px] text-foreground truncate max-w-[140px]">
              {user.email ?? "demo@local"}
            </span>
          </div>
          <button
            onClick={signOut}
            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Deconnexion</span>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        <aside className="hidden md:flex w-52 flex-shrink-0 flex-col border-r border-sidebar-border bg-sidebar">
          <nav className="flex-1 space-y-0.5 px-2 py-4">
            <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted-foreground px-3 pb-2">
              Modules SOC
            </p>
            {nav.map((item) => {
              const active = pathname.startsWith(item.to);
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-3 rounded-md px-3 py-2 text-xs font-medium transition-all ${
                    active
                      ? "bg-ember/15 text-ember border border-ember/25"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground border border-transparent"
                  }`}
                >
                  <item.icon className="h-3.5 w-3.5 flex-shrink-0" />
                  {item.label}
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-ember blink" />}
                </Link>
              );
            })}

            <p className="font-mono text-[9px] uppercase tracking-[0.15em] text-muted-foreground px-3 pt-4 pb-2">
              Outils
            </p>
            {[
              { icon: Network, label: "Topologie reseau" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-md px-3 py-2 text-xs text-muted-foreground/40 border border-transparent cursor-not-allowed"
              >
                <item.icon className="h-3.5 w-3.5" />
                {item.label}
                <span className="ml-auto font-mono text-[8px] uppercase tracking-widest opacity-50">
                  bientot
                </span>
              </div>
            ))}
          </nav>

          <div className="border-t border-sidebar-border p-3">
            <div className="rounded-md bg-sidebar-accent/60 border border-sidebar-border p-2.5 text-[10px]">
              <p className="font-mono uppercase tracking-widest text-muted-foreground">
                CyberGPT v2
              </p>
              <p className="mt-0.5 text-muted-foreground/60">
                Moteur IA: Claude / demo
              </p>
            </div>
          </div>
        </aside>

        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex border-t border-border bg-sidebar px-2 py-1.5 gap-1">
          {nav.map((item) => {
            const active = pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex-1 flex flex-col items-center gap-0.5 rounded-md py-1.5 text-[10px] font-medium transition ${
                  active ? "bg-ember/15 text-ember" : "text-muted-foreground"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </div>

        <main className="flex-1 overflow-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
