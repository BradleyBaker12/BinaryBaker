import { useLocation } from "react-router-dom";
import ClientLayout from "../components/ClientLayout.jsx";
import StorageDownloadButton from "../components/StorageDownloadButton.jsx";
import useInternalPageTitle from "../hooks/useInternalPageTitle.js";
import { useClientPortal } from "../hooks/useClientPortal.js";
import { cardBase, pillBase } from "../styles/uiTokens.js";
import { projectStatusStyles } from "./adminData.js";

export default function CustomerDashboard() {
  const location = useLocation();
  const { projects, documents, loading, error } = useClientPortal("customer");
  useInternalPageTitle(location.pathname);

  if (loading) {
    return (
      <ClientLayout>
        <p className="font-mono text-xs uppercase tracking-[0.35em] text-ink/40">Loading...</p>
      </ClientLayout>
    );
  }

  if (error) {
    return (
      <ClientLayout>
        <div className="rounded-[14px] border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      </ClientLayout>
    );
  }

  return (
    <ClientLayout>
      <p className="font-mono text-xs uppercase tracking-[0.35em] text-deep-blue">Customer portal</p>
      <h1 className="mt-4 font-serif text-4xl sm:text-5xl">Your projects.</h1>
      <p className="mt-4 max-w-2xl text-lg text-ink/80">
        Track your active projects, review deliverables, and keep progress moving.
      </p>

      <section className="mt-10">
        <h2 className="mb-4 text-xl font-semibold">Projects ({projects.length})</h2>
        {projects.length === 0 && (
          <div className={cardBase}>
            <p className="text-sm text-ink/60">No projects assigned yet.</p>
          </div>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <div key={project.id} className={cardBase}>
              <p className="text-xs uppercase tracking-[0.2em] text-ink/50">{project.service}</p>
              <h3 className="mt-2 text-lg font-semibold">{project.name}</h3>
              <p className="mt-1 text-sm text-ink/60">{project.stage}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className={`${pillBase} ${projectStatusStyles?.[project.status] || "bg-ink/5 text-ink/70"}`}>
                  {project.status}
                </span>
                {project.dueDate && <span className="text-xs text-ink/50">Due {project.dueDate}</span>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {documents.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl font-semibold">Shared documents ({documents.length})</h2>
          <div className="grid gap-3">
            {documents.map((docItem) => (
              <div key={docItem.id} className="flex items-center justify-between rounded-[10px] border border-cream/[0.12] bg-cream/[0.05] p-4">
                <div>
                  <p className="font-semibold">{docItem.name}</p>
                  <p className="mt-0.5 text-xs capitalize text-ink/50">{docItem.type}</p>
                </div>
                <StorageDownloadButton
                  storagePath={docItem.storagePath}
                  filename={docItem.name}
                  className="rounded-[8px] border border-ink/15 px-3 py-1.5 text-sm font-semibold text-ink hover:border-ink/30"
                >
                  Download
                </StorageDownloadButton>
              </div>
            ))}
          </div>
        </section>
      )}
    </ClientLayout>
  );
}
