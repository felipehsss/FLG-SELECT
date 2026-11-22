import { notFound } from 'next/navigation';
import { VehicleForm } from '@/components/forms';
import { BackLink, PageTitle } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { getVehicle } from '@/lib/data';
import { positiveId } from '@/lib/validation';

export const metadata = { title: 'Editar veículo' };

export default async function EditVehicle({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = positiveId((await params).id);
  if (!id || user.perfil !== 'GERENTE') notFound();
  const vehicle = await getVehicle(id);
  if (!vehicle) notFound();
  return <><BackLink href={`/veiculos/${id}`}>Voltar para o veículo</BackLink><PageTitle title="Editar veículo" subtitle={`${vehicle.marca} ${vehicle.modelo}`} /><section className="panel form-panel"><VehicleForm vehicle={vehicle} customers={[]} /></section></>;
}
