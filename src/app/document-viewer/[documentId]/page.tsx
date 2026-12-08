import DocumentViewer from "@/src/components/admin/Documents/DocumentViewer/DocumentViewer";

interface PageProps {
  params: Promise<{ documentId: string }>;
}

export default async function page({ params }: PageProps) {
  const { documentId } = await params;

  return <DocumentViewer documentId={documentId} />;
}
