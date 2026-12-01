import CanvasEditor from "@/src/components/admin/StyleWorkspace/Canvas/CanvasEditor";

export default async function page({
  params,
}: {
  params: Promise<{
    seasonId: string;
    departmentId: string;
    categoryId: string;
    articleId: string;
    reviewId: string;
  }>;
}) {
  const { reviewId, ...route } = await params;
  return <CanvasEditor route={route} reviewId={reviewId} />;
}
