import { QrisViewer } from '@/components/deposit/QrisViewer';

export default function DepositDetailPage({ params }: { params: { id: string } }) {
  return <QrisViewer depositId={params.id} />;
}
