import SupplierDocumentViewer from "@/src/components/admin/Suppliers/FactoryDetail/Documents/Viewer/SupplierDocumentViewer";

export default async function page({ params }: { params: Promise<{ supplierId: string; documentId: string }> }) {
  const { supplierId, documentId } = await params;
  return <SupplierDocumentViewer supplierId={supplierId} documentId={documentId} />;
}
