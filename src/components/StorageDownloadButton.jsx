import { useState } from "react";
import { logDebug, logDebugError, logDebugWarn } from "../utils/debugLogger.js";
import { downloadStorageFile } from "../utils/storageDownloads.js";

export default function StorageDownloadButton({
  storagePath,
  filename,
  className = "",
  children = "Download",
  fallbackHref = ""
}) {
  const [downloading, setDownloading] = useState(false);

  const handleClick = async () => {
    if (downloading) return;

    if (!storagePath) {
      logDebugWarn("StorageDownloadButton", "Missing storage path, using fallback if available.", {
        filename,
        fallbackHref
      });
      if (fallbackHref) {
        window.open(fallbackHref, "_blank", "noopener,noreferrer");
      }
      return;
    }

    setDownloading(true);
    try {
      logDebug("StorageDownloadButton", "Starting download.", {
        filename,
        storagePath
      });
      await downloadStorageFile({ storagePath, filename });
      logDebug("StorageDownloadButton", "Download completed.", {
        filename,
        storagePath
      });
    } catch (error) {
      logDebugError("StorageDownloadButton", "Download failed.", error, {
        filename,
        storagePath,
        fallbackHref
      });
      if (fallbackHref) {
        window.open(fallbackHref, "_blank", "noopener,noreferrer");
      }
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={(!storagePath && !fallbackHref) || downloading}
      className={className}
    >
      {downloading ? "Downloading..." : children}
    </button>
  );
}
