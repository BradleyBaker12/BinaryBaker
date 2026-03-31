import { signOut } from "firebase/auth";
import { Link, useNavigate } from "react-router-dom";
import { auth } from "../firebase.js";
import { brandLink, buttonGhost, pageHeader, pageShell } from "../styles/uiTokens.js";
import BrandLogo from "./BrandLogo.jsx";

export default function ClientLayout({ children }) {
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      navigate("/portal", { replace: true });
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  return (
    <div className={pageShell}>
      <header className={pageHeader}>
        <Link className={brandLink} to="/">
          <BrandLogo />
        </Link>
        <div className="flex flex-wrap gap-3">
          <button className={buttonGhost} type="button" onClick={handleSignOut}>
            Sign out
          </button>
          <Link className={buttonGhost} to="/">
            Back to site
          </Link>
        </div>
      </header>
      <main className="py-12">{children}</main>
    </div>
  );
}
