import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { auth } from "../firebase.js";
import WorkspaceFrame from "./WorkspaceFrame.jsx";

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

  return <WorkspaceFrame mode="customer" navGroups={[{ label: "Workspace", items: [{ to: "/customer", label: "Your projects", end: true }, { to: "/contact", label: "Contact the studio" }] }]} userLabel="Your account" onSignOut={handleSignOut}>{children}</WorkspaceFrame>;
}
