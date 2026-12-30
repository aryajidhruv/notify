import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "./Button";
import ProfileButton from "./ProfileButton";
import Icon from "./app/Icon";

// links = [{ label, href }]; variant = "light" | "dark" | "glass"
// glass = see-through bar that blends into the page background (used on the Dashboard)
export default function Navbar({ links = [], variant = "light" }) {
  const { user, loading, logout } = useAuth();
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const glass = variant === "glass";
  const dark = variant === "dark" || glass; // glass reuses all the dark text styles

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
    } finally {
      setLoggingOut(false);
      navigate("/signin", { replace: true });
    }
  };

  // Style sets for each variant
  const header = glass
    ? "border-white/10 bg-neutral-800/60 text-white"
    : dark
    ? "border-white/10 bg-black/80 text-white"
    : "border-gray-200 bg-white/90 text-gray-900";
  const linkStyle = dark
    ? "text-white/60 hover:text-white"
    : "text-gray-600 hover:text-gray-900";
  const signIn = dark
    ? "rounded-full px-2.5 py-1 text-xs sm:px-3 sm:py-1.5 sm:text-sm text-white/70 hover:text-white whitespace-nowrap"
    : "rounded-lg px-2.5 py-1.5 text-xs sm:px-3 sm:py-2 sm:text-sm font-medium text-gray-700 hover:bg-gray-100 whitespace-nowrap";
  const getStarted = dark
    ? "rounded-full border border-white/30 px-3 py-1 text-xs sm:px-4 sm:py-1.5 sm:text-sm font-medium text-white hover:bg-white/10 whitespace-nowrap shrink-0"
    : "rounded-lg bg-blue-600 px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm font-medium text-white hover:bg-blue-700 whitespace-nowrap shrink-0";

  // Log out button: light text on the dark bars (the "!" makes it win over Button's own colours)
  const logoutStyle = dark
    ? "rounded-full! border-white/30! px-3! py-1.5! text-xs! text-white! hover:bg-white/10! sm:text-sm!"
    : "";

  return (
    <header className={`sticky top-0 z-40 border-b backdrop-blur ${header}`}>
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-3 px-4 sm:px-6"
      >
        <Link to="/" className="flex shrink-0 items-center gap-2 text-base font-semibold sm:text-lg">
          {/* Same logo as the dashboard sidebar */}
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-lg ${
              dark ? "bg-white text-black" : "bg-gray-900 text-white"
            }`}
          >
            <Icon name="pulse" className="h-4 w-4" />
          </span>
          Notify
        </Link>

        {links.length > 0 && (
          <ul className="hidden items-center gap-8 text-sm md:flex lg:absolute lg:left-1/2 lg:-translate-x-1/2">
            {links.map((link) => (
              <li key={link.href}>
                <a href={link.href} className={linkStyle}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        )}

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          {user ? (
            <>
              <Link to="/dashboard" className={signIn}>
                Dashboard
              </Link>
              <Button
                variant="secondary"
                loading={loggingOut}
                onClick={handleLogout}
                className={logoutStyle}
              >
                Log out
              </Button>
              <ProfileButton className={dark ? "bg-white text-black" : "bg-gray-900 text-white"} />
            </>
          ) : (
            !loading && (
              <>
                <Link to="/signin" className={signIn}>
                  Sign in
                </Link>
                <Link to="/signup" className={getStarted}>
                  Get started
                </Link>
              </>
            )
          )}
        </div>
      </nav>
    </header>
  );
}