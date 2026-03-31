import { useEffect } from "react";
import { getInternalPageTitle } from "../utils/pageTitles.js";

export default function useInternalPageTitle(pathname) {
  useEffect(() => {
    const title = getInternalPageTitle(pathname);
    if (title) {
      document.title = title;
    }
  }, [pathname]);
}
