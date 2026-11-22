import { CustomerForm } from '@/components/forms';
import { BackLink, PageTitle } from '@/components/ui';
import { requireUser } from '@/lib/auth';

export const metadata = { title: 'Novo cliente' };

export default async function NewCustomer() {
  const user = await requireUser();
  return <><BackLink href="/clientes">Clientes</BackLink><PageTitle title="Novo cliente" subtitle="Cadastre a pessoa ou empresa responsável pelo veículo." /><section className="panel form-panel"><CustomerForm manager={user.perfil === 'GERENTE'} /></section></>;
}
