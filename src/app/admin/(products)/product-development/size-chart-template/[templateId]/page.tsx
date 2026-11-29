import TemplateDetail from "@/src/components/admin/SizeChart/Templates/TemplateDetail/TemplateDetail";

export default async function page({
  params,
}: {
  params: Promise<{ templateId: string }>;
}) {
  const { templateId } = await params;
  return <TemplateDetail templateId={templateId} />;
}
