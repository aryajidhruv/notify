import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { SourcesProvider } from "../../context/SourcesContext";
import useTheme from "../../hooks/useTheme";
import Backdrop from "../Backdrop";
import ProfileButton from "../ProfileButton";
import Icon from "./Icon";

const LINKS = [
  { to: "/dashboard", label: "Overview", icon: "grid" },
  { to: "/sources", label: "Sources", icon: "layers" },
  { to: "/alerts", label: "Alert history", icon: "clock" },
];

// Page names for the breadcrumb
const TITLES = {
  "/dashboard": "Overview",
  "/sources": "Sources",
  "/sources/new": "Add source",
  "/sources/detail": "Source detail",
  "/alerts": "Alert history",
  "/profile": "Profile",
};

// Sidebar contents, used by both the desktop sidebar and the mobile menu
function SidebarContent({ onNavigate }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      navigate("/signin", { replace: true });
    }
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto p-4">
      <Link to="/" onClick={onNavigate} className="flex items-center gap-2.5 text-xl font-semibold">
        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink text-inverse">
          <Icon name="pulse" className="h-5 w-5" />
        </span>
        Notify
      </Link>

      <p className="mt-8 px-3 text-xs tracking-widest text-ink/50 uppercase">Workspace</p>
      <nav aria-label="Main" className="mt-3 space-y-1">
        {LINKS.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium ${
                isActive ? "bg-ink text-inverse" : "text-ink/70 hover:bg-ink/10 hover:text-ink"
              }`
            }
          >
            <Icon name={link.icon} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-6">
        {/* Leaves the dashboard but stays signed in */}
        <Link
          to="/"
          onClick={onNavigate}
          className="mt-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/70 hover:bg-ink/10 hover:text-ink"
        >
          <Icon name="back" />
          Exit dashboard
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-ink/70 hover:bg-ink/10 hover:text-ink disabled:opacity-50"
        >
          <Icon name="logout" />
          {loggingOut ? "Logging out..." : "Log out"}
        </button>
      </div>
    </div>
  );
}

export default function AppLayout() {
  const { pathname } = useLocation();
  const [theme, toggleTheme] = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  return (
    <SourcesProvider>
      <div data-theme={theme} className="relative isolate min-h-dvh bg-page text-ink">
        {theme === "dark" && <Backdrop />}

        <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-ink/10 bg-panel/80 backdrop-blur lg:block">
          <SidebarContent />
        </aside>

        {menuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              className="absolute inset-0 bg-black/60"
            />
            <aside className="absolute inset-y-0 left-0 w-64 border-r border-ink/10 bg-panel">
              <SidebarContent onNavigate={() => setMenuOpen(false)} />
            </aside>
          </div>
        )}

        <div className="lg:pl-60">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-ink/10 bg-panel/70 px-4 backdrop-blur sm:px-6">
            <button
              type="button"
              aria-label="Open menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(true)}
              className="rounded-lg border border-ink/15 p-2 lg:hidden"
            >
              <Icon name="menu" />
            </button>
            <p className="min-w-0 truncate text-sm">
              <span className="text-ink/50">Workspace / </span>
              <span className="font-medium">{TITLES[pathname.replace(/\/$/, "")]}</span>
            </p>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
              className="ml-auto rounded-lg border border-ink/15 p-2 hover:bg-ink/10"
            >
              <Icon name={theme === "dark" ? "sun" : "moon"} />
            </button>
            <ProfileButton className="bg-ink text-inverse" />
          </header>

          <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
            <Outlet />
          </main>
        </div>
      </div>
    </SourcesProvider>
  );
}
