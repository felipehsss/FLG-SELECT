import Link from 'next/link';
import { VehicleForm } from '@/components/forms';
import { BackLink, Empty, PageTitle } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { listCustomers } from '@/lib/data';
import { positiveId } from '@/lib/validation';

export const metadata = { title: 'Novo veículo' };

export default async function NewVehicle({ searchParams }: { searchParams: Promise<{ cliente?: string }> }) {
  const user = await requireUser();
  const customers = await listCustomers(user);
  const requested = positiveId((await searchParams).cliente);
  const customerId = customers.find(({ id }) => id === requested)?.id;
  return <><BackLink href="/veiculos">Veículos</BackLink><PageTitle title="Novo veículo" subtitle="Vincule o veículo a um cliente da oficina." /><section className="panel form-panel">{customers.length ? <VehicleForm customerId={customerId} customers={customers.map(({ id, nome }) => ({ id, nome }))} /> : <><Empty title="Cadastre um cliente primeiro" /><div className="empty-actions"><Link className="button primary" href="/clientes/novo">Cadastrar cliente</Link></div></>}</section></>;
}
