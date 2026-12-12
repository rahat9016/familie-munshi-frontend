import StyleColorwayDetail from "@/src/components/admin/StyleWorkspace/Colorways/ColorwayDetail/StyleColorwayDetail";

export default async function page({
  params,
}: {
  params: Promise<{
    seasonId: string;
    departmentId: string;
    categoryId: string;
    articleId: string;
    code: string;
  }>;
}) {
  const { code, ...route } = await params;
  return <StyleColorwayDetail route={route} code={decodeURIComponent(code)} />;
}
