import Link from 'next/link';
import { Plus } from 'lucide-react';
import { OrderTable } from '@/components/order-table';
import { PageTitle, Pagination, pageNumber, SearchForm } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { listOrders } from '@/lib/data';
import { statusLabels } from '@/lib/model';

export const metadata = { title: 'Ordens de serviço' };

export default async function Orders({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; pagina?: string }> }) {
  const user = await requireUser();
  const manager = user.perfil === 'GERENTE';
  const params = await searchParams;
  const search = typeof params.q === 'string' ? params.q.slice(0, 100) : '';
  const status = typeof params.status === 'string' && Object.hasOwn(statusLabels, params.status) ? params.status : '';
  const page = pageNumber(params.pagina);
  const size = 20;
  const orders = await listOrders(user, { status, search, limit: size + 1, offset: (page - 1) * size });

  function filterHref(key: string) {
    const query = new URLSearchParams();
    if (search) query.set('q', search);
    if (key) query.set('status', key);
    return query.size ? `/ordens?${query}` : '/ordens';
  }

  return <><PageTitle title="Ordens de serviço" subtitle={manager ? 'Consulte e acompanhe os serviços da oficina.' : 'Consulte e acompanhe as ordens atribuídas a você.'}><Link href="/ordens/nova" className="button primary"><Plus size={18} />Nova ordem</Link></PageTitle>
    <section className="panel list-panel"><div className="list-controls"><SearchForm action="/ordens" value={search} placeholder="Nº, cliente, placa ou serviço" status={status} /><nav className="filter-tabs" aria-label="Filtrar por status">{[['', 'Todas'], ...Object.entries(statusLabels)].map(([key, label]) => <Link key={key} href={filterHref(key)} aria-current={status === key ? 'page' : undefined} className={status === key ? 'selected' : ''}>{label}</Link>)}</nav></div>
      <OrderTable orders={orders.slice(0, size)} manager={manager} /><Pagination path="/ordens" page={page} more={orders.length > size} search={search} status={status} />
    </section>
  </>;
}
