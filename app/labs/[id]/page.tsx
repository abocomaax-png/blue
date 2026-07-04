import LabDetailClient from './LabDetailClient';

export function generateStaticParams() {
  return [{ id: 'demo-lab-1' }];
}

export default function LabDetailPage({ params }: { params: { id: string } }) {
  return <LabDetailClient labId={params.id} />;
}
