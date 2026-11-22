import Link from 'next/link';
import { OrderForm } from '@/components/forms';
import { BackLink, Empty, PageTitle } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { listCustomers, listVehicles, team } from '@/lib/data';
import { today } from '@/lib/model';

export const metadata = { title: 'Nova ordem' };

export default async function NewOrder() {
  const user = await requireUser();
  const manager = user.perfil === 'GERENTE';
  const [customers, vehicles, staff] = await Promise.all([listCustomers(user), listVehicles(), manager ? team() : []]);
  return <><BackLink href="/ordens">Ordens de serviço</BackLink><PageTitle title="Nova ordem de serviço" subtitle="Registre o veículo, o trabalho a executar e o prazo de entrega." />
    <section className="panel form-panel wide-form">{customers.length && vehicles.length ? <OrderForm manager={manager} customers={customers.map(({ id, nome }) => ({ id, nome }))} vehicles={vehicles} staff={staff} currentUser={user} day={today()} /> : <><Empty title="Cadastre o cliente e o veículo" subtitle="Cada ordem de serviço precisa de um veículo vinculado a um cliente." /><div className="empty-actions"><Link className="button primary" href={customers.length ? '/veiculos/novo' : '/clientes/novo'}>{customers.length ? 'Cadastrar veículo' : 'Cadastrar cliente'}</Link></div></>}</section>
  </>;
}
