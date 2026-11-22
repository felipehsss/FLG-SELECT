import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CarFront, Pencil, Plus } from 'lucide-react';
import { OrderTable } from '@/components/order-table';
import { BackLink, Empty, PageTitle, PanelHeading, Plate } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { getCustomer, listOrders, listVehicles } from '@/lib/data';
import { phoneLabel } from '@/lib/model';
import { positiveId } from '@/lib/validation';

export const metadata = { title: 'Cliente' };

export default async function CustomerDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = positiveId((await params).id);
  if (!id) notFound();
  const manager = user.perfil === 'GERENTE';
  const [customer, vehicles, orders] = await Promise.all([getCustomer(user, id), listVehicles({ customer: id }), listOrders(user, { customer: id })]);
  if (!customer) notFound();
  return <><BackLink href="/clientes">Clientes</BackLink><PageTitle title={customer.nome} subtitle="Cadastro do cliente">{manager && <Link className="button secondary" href={`/clientes/${id}/editar`}><Pencil size={16} />Editar cliente</Link>}<Link className="button primary" href={`/veiculos/novo?cliente=${id}`}><Plus size={17} />Cadastrar veículo</Link></PageTitle>
    <div className="detail-grid"><section className="panel detail-panel"><PanelHeading title="Contato" /><dl className="details"><div><dt>Telefone</dt><dd>{phoneLabel(customer.telefone)}</dd></div>{manager && <><div><dt>E-mail</dt><dd>{customer.email ?? '—'}</dd></div><div><dt>CPF/CNPJ</dt><dd>{customer.documento ?? '—'}</dd></div></>}</dl></section><section className="panel detail-panel"><PanelHeading title="Veículos" />{vehicles.length ? <ul className="related-list">{vehicles.map((vehicle) => <li key={vehicle.id}><Link className="inline-link" href={`/veiculos/${vehicle.id}`}><CarFront size={18} />{vehicle.marca} {vehicle.modelo}<Plate plate={vehicle.placa} /></Link></li>)}</ul> : <Empty title="Nenhum veículo cadastrado" icon={CarFront} />}</section></div>
    <section className="panel recent-panel"><PanelHeading title="Histórico de atendimentos" subtitle={manager ? undefined : 'Ordens atribuídas a você'} />{orders.length ? <OrderTable orders={orders} manager={manager} compact /> : <Empty title="Nenhum atendimento encontrado" />}</section>
  </>;
}
