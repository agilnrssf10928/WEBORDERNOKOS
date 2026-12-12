import { OrderPoller } from '@/components/order/OrderPoller';

export default function OrderDetailPage({ params }: { params: { id: string } }) {
  return <OrderPoller orderId={params.id} />;
}
