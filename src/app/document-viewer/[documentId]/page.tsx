import DocumentViewer from "@/src/components/admin/Documents/DocumentViewer/DocumentViewer";

interface PageProps {
  params: Promise<{ documentId: string }>;
  /** `?view=image` → the document's preview picture. */
  searchParams: Promise<{ view?: string }>;
}

export default async function page({ params, searchParams }: PageProps) {
  const { documentId } = await params;
  const { view } = await searchParams;

  return (
    <DocumentViewer
      documentId={documentId}
      mode={view === "image" ? "image" : "file"}
    />
  );
}
