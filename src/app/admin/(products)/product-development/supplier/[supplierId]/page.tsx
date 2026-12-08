import FactoryDetail from "@/src/components/admin/Suppliers/FactoryDetail/FactoryDetail";

export default async function page({ params }: { params: Promise<{ supplierId: string }> }) {
  const { supplierId } = await params;
  return <FactoryDetail supplierId={supplierId} />;
}
