import SizeRangeDetail from "@/src/components/admin/SizeChart/SizeRanges/SizeRangeDetail/SizeRangeDetail";

export default async function page({
  params,
}: {
  params: Promise<{ rangeId: string }>;
}) {
  const { rangeId } = await params;
  return <SizeRangeDetail rangeId={rangeId} />;
}
