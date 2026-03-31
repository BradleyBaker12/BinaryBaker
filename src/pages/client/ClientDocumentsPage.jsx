import {
  DocumentList,
  EmptyCard,
  SectionHeading,
  useClientPortalPage
} from "../clientPortalShared.jsx";

export default function ClientDocumentsPage() {
  const { documents } = useClientPortalPage();

  return (
    <section>
      <SectionHeading>Documents & resources ({documents.length})</SectionHeading>
      {documents.length === 0 ? (
        <EmptyCard>No documents have been shared with you yet.</EmptyCard>
      ) : (
        <DocumentList documents={documents} />
      )}
    </section>
  );
}
