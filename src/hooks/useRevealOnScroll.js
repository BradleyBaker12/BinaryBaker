import { useEffect } from "react";
import { useLocation } from "react-router-dom";

export default function useRevealOnScroll() {
  const { pathname } = useLocation();
  useEffect(() => {
    const root = document.querySelector(".marketing-site");
    if (!root) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const tracked = new Set();
    const show = (item) => { item.classList.remove("reveal-pending"); item.classList.add("in-view"); };
    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      root.querySelectorAll(".reveal").forEach(show);
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) { show(entry.target); observer.unobserve(entry.target); }
      });
    }, { threshold: 0.04, rootMargin: "0px 0px -16px 0px" });
    const register = () => {
      root.querySelectorAll(".reveal").forEach((item) => {
        if (tracked.has(item)) return;
        tracked.add(item);
        if (reducedMotion.matches) { show(item); return; }
        item.classList.add("reveal-pending");
        observer.observe(item);
      });
    };
    register();
    const mutations = new MutationObserver(register);
    mutations.observe(root, { childList: true, subtree: true });
    const handlePreference = () => { if (reducedMotion.matches) { tracked.forEach(show); observer.disconnect(); } };
    reducedMotion.addEventListener("change", handlePreference);
    return () => {
      observer.disconnect(); mutations.disconnect();
      reducedMotion.removeEventListener("change", handlePreference);
      tracked.forEach(show);
    };
  }, [pathname]);
}
