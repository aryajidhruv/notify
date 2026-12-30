import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Round initial in the top right corner that opens the profile page
export default function ProfileButton({ className = "" }) {
  const { user } = useAuth();
  return (
    <Link
      to="/profile"
      aria-label="Your profile"
      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold uppercase focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
    >
      {user?.email?.charAt(0)}
    </Link>
  );
}
