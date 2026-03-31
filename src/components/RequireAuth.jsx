import { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../firebase.js";
import FullScreenLoader from "./FullScreenLoader.jsx";

export default function RequireAuth({ children }) {
  const [user, setUser] = useState(undefined); // undefined = still loading
  const location = useLocation();

  useEffect(() => {
    return onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
  }, []);

  if (user === undefined) {
    return <FullScreenLoader />;
  }

  if (!user) {
    return <Navigate to="/portal" state={{ from: location }} replace />;
  }

  return children;
}
