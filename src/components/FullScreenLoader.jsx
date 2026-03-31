import { pageShell } from "../styles/uiTokens.js";

export default function FullScreenLoader() {
  return (
    <div className={pageShell}>
      <div className="flex min-h-screen items-center justify-center">
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-ink/40">Loading...</p>
      </div>
    </div>
  );
}
