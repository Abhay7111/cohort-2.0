import { useContext, useState } from "react";
import { useNavigate } from "react-router";
import { RiArrowDownSLine, RiLogoutBoxRLine, RiUser3Line } from "@remixicon/react";
import { Authcontext } from "../auth.context";
import { logout } from "../services/auth.api";
import "./user-menu.css";

function UserMenu() {
  const { user, setUser } = useContext(Authcontext);
  const navigate = useNavigate();
  const [loggingOut, setLoggingOut] = useState(false);
  const [error, setError] = useState("");

  async function handleLogout() {
    setLoggingOut(true);
    setError("");
    try {
      await logout();
      setUser(null);
      navigate("/login", { replace: true });
    } catch (logoutError) {
      setError(logoutError.response?.data?.message || "Could not log out. Please try again.");
    } finally {
      setLoggingOut(false);
    }
  }

  return (
    <details className="account-menu">
      <summary aria-label="Open account menu">
        <span className="account-avatar" aria-hidden="true">
          {user?.username ? user.username.charAt(0).toUpperCase() : <RiUser3Line />}
        </span>
        <span className="account-name">{user?.username || "Account"}</span>
        <RiArrowDownSLine className="account-chevron" aria-hidden="true" />
      </summary>
      <div className="account-panel">
        <div className="account-profile">
          <span className="account-avatar account-avatar-large" aria-hidden="true">
            {user?.username ? user.username.charAt(0).toUpperCase() : <RiUser3Line />}
          </span>
          <div>
            <strong>{user?.username || "Moodify user"}</strong>
            <span>{user?.email || "Signed in"}</span>
          </div>
        </div>
        {error && <p className="account-error" role="alert">{error}</p>}
        <button type="button" onClick={handleLogout} disabled={loggingOut}>
          <RiLogoutBoxRLine aria-hidden="true" />
          {loggingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </details>
  );
}

export default UserMenu;
