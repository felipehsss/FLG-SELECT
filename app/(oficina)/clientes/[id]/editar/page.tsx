import { notFound } from 'next/navigation';
import { CustomerForm } from '@/components/forms';
import { BackLink, PageTitle } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { getCustomer } from '@/lib/data';
import { positiveId } from '@/lib/validation';

export const metadata = { title: 'Editar cliente' };

export default async function EditCustomer({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = positiveId((await params).id);
  if (!id || user.perfil !== 'GERENTE') notFound();
  const customer = await getCustomer(user, id);
  if (!customer) notFound();
  return <><BackLink href={`/clientes/${id}`}>Voltar para o cliente</BackLink><PageTitle title="Editar cliente" subtitle={customer.nome} /><section className="panel form-panel"><CustomerForm customer={customer} manager /></section></>;
}
