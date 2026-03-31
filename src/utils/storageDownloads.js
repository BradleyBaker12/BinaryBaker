import { getBlob, ref } from "firebase/storage";
import { storage } from "../firebase.js";

const sanitizeFilename = (value) => {
  const normalized = String(value || "").trim();
  return normalized || "download";
};

export const downloadStorageFile = async ({ storagePath, filename }) => {
  if (!storagePath) {
    throw new Error("Missing storage path.");
  }

  const blob = await getBlob(ref(storage, storagePath));
  const objectUrl = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = objectUrl;
  anchor.download = sanitizeFilename(filename);
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(objectUrl);
};
