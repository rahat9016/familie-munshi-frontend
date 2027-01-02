import BranchPortfolio from "@/src/components/admin/BranchPortfolio/BranchPortfolio";

export default async function page({ params }: { params: Promise<{ branchId: string }> }) {
  const { branchId } = await params;
  return <BranchPortfolio branchId={branchId} />;
}
