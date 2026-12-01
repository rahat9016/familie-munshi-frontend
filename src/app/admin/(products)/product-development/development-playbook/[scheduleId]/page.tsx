import MilestoneDetail from "@/src/components/admin/DevelopmentPlaybook/Milestones/MilestoneDetail/MilestoneDetail";

export default async function page({
  params,
}: {
  params: Promise<{ scheduleId: string }>;
}) {
  const { scheduleId } = await params;
  return <MilestoneDetail scheduleId={scheduleId} />;
}
