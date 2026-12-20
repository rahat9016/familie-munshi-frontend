import BranchBoxes from "@/src/components/admin/BranchBoxes/BranchBoxes";

export default async function page({ params }: { params: Promise<{ branchId: string }> }) {
  const { branchId } = await params;
  return <BranchBoxes branchId={branchId} />;
}
