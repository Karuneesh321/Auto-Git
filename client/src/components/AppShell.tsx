import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Activity, Bot, Github, LayoutDashboard, LogOut, Moon, Settings, SlidersHorizontal, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { clearToken } from "../lib/auth";
import { GhostButton } from "./ui";

const links = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/repositories", label: "Repositories", icon: Github },
  { to: "/rules", label: "Rules", icon: SlidersHorizontal },
  { to: "/activity", label: "Activity", icon: Activity },
  { to: "/settings", label: "Settings", icon: Settings }
];

export const AppShell = () => {
  const navigate = useNavigate();
  const [dark, setDark] = useState(() => localStorage.theme === "dark");

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.theme = dark ? "dark" : "light";
  }, [dark]);

  return (
    <div className="min-h-screen md:flex">
      <aside className="border-b border-border bg-card md:fixed md:inset-y-0 md:w-64 md:border-b-0 md:border-r">
        <div className="flex h-16 items-center gap-3 px-5">
          <div className="grid size-9 place-items-center rounded-md bg-primary text-white"><Bot size={20} /></div>
          <div>
            <div className="font-semibold">GitHub Bot</div>
            <div className="text-xs text-foreground/60">Automation console</div>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:block md:space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex min-w-fit items-center gap-2 rounded-md px-3 py-2 text-sm ${isActive ? "bg-muted font-medium" : "text-foreground/70 hover:bg-muted"}`
              }
            >
              <Icon size={17} /> {label}
            </NavLink>
          ))}
        </nav>
        <div className="hidden border-t border-border p-3 md:absolute md:bottom-0 md:block md:w-full">
          <GhostButton className="w-full justify-start" onClick={() => setDark((value) => !value)}>
            {dark ? <Sun size={16} /> : <Moon size={16} />} Theme
          </GhostButton>
          <GhostButton className="mt-2 w-full justify-start" onClick={() => { clearToken(); navigate("/login"); }}>
            <LogOut size={16} /> Logout
          </GhostButton>
        </div>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:ml-64 md:p-6">
        <Outlet />
      </main>
    </div>
  );
};
