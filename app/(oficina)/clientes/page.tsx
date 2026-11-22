import Link from 'next/link';
import { Plus, UsersRound } from 'lucide-react';
import { Empty, PageTitle, Pagination, pageNumber, SearchForm } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { listCustomers } from '@/lib/data';
import { initials, phoneLabel } from '@/lib/model';

export const metadata = { title: 'Clientes' };

export default async function Customers({ searchParams }: { searchParams: Promise<{ q?: string; pagina?: string }> }) {
  const user = await requireUser();
  const params = await searchParams;
  const search = typeof params.q === 'string' ? params.q.slice(0, 100) : '';
  const page = pageNumber(params.pagina);
  const rows = await listCustomers(user, search, 21, (page - 1) * 20);
  const manager = user.perfil === 'GERENTE';
  return <><PageTitle title="Clientes" subtitle="Cadastros e histórico de atendimentos."><Link href="/clientes/novo" className="button primary"><Plus size={18} />Novo cliente</Link></PageTitle><section className="panel list-panel"><div className="list-controls"><SearchForm action="/clientes" value={search} placeholder={manager ? 'Buscar nome, telefone ou CPF/CNPJ' : 'Buscar nome ou telefone'} /></div>{rows.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Cliente</th><th>Telefone</th>{manager && <th>E-mail</th>}<th>Veículos</th><th><span className="sr-only">Abrir</span></th></tr></thead><tbody>{rows.slice(0, 20).map((customer) => <tr key={customer.id}><td><Link href={`/clientes/${customer.id}`} className="cell-profile"><span className="avatar">{initials(customer.nome)}</span><span className="cell-primary">{customer.nome}</span></Link></td><td className="nowrap">{phoneLabel(customer.telefone)}</td>{manager && <td>{customer.email ?? '—'}</td>}<td>{customer.veiculos}</td><td><Link className="inline-link" href={`/clientes/${customer.id}`}>Abrir</Link></td></tr>)}</tbody></table></div> : <Empty title="Nenhum cliente encontrado" icon={UsersRound} />}<Pagination path="/clientes" page={page} more={rows.length > 20} search={search} /></section></>;
}
