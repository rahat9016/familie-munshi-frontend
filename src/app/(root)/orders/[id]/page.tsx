import OrderDetails from "@/src/components/home/MyOrders/OrderDetails/OrderDetails";

export default async function page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <OrderDetails id={id} />;
}
