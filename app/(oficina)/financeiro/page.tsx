import Link from 'next/link';
import { CalendarClock, Wallet } from 'lucide-react';
import { notFound } from 'next/navigation';
import { Empty, PageTitle, PanelHeading } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { finance } from '@/lib/data';
import { dateLabel, money, orderNumber, today, type Order } from '@/lib/model';
import { isDate } from '@/lib/validation';

export const metadata = { title: 'Financeiro' };

function FinanceTable({ title, rows, paid }: { title: string; rows: Order[]; paid?: boolean }) {
  return <section className="panel recent-panel"><PanelHeading title={title} />{rows.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Ordem</th><th>Cliente</th><th>{paid ? 'Recebido em' : 'Finalizada em'}</th><th className="align-right">Total</th></tr></thead><tbody>{rows.map((order) => <tr key={order.id}><td><Link href={`/ordens/${order.id}`} className="order-id">#{orderNumber(order.id)}</Link><span className="cell-secondary order-description">{order.descricao}</span></td><td>{order.cliente}</td><td className="nowrap">{dateLabel((paid ? order.recebida_em : order.finalizada_em)!)}</td><td className="align-right amount nowrap">{money(order.total_centavos)}</td></tr>)}</tbody></table></div> : <Empty title={paid ? 'Nenhum pagamento no período' : 'Nenhuma ordem a receber'} icon={Wallet} />}</section>;
}

export default async function Finance({ searchParams }: { searchParams: Promise<{ inicio?: string; fim?: string }> }) {
  const user = await requireUser();
  if (user.perfil !== 'GERENTE') notFound();
  const params = await searchParams;
  const day = today();
  const from = typeof params.inicio === 'string' && isDate(params.inicio) ? params.inicio : `${day.slice(0, 7)}-01`;
  const to = typeof params.fim === 'string' && isDate(params.fim) ? params.fim : day;
  const rows = await finance(user, from, to);
  const pending = rows.filter((row) => !row.recebida_em);
  const paid = rows.filter((row) => row.recebida_em);
  const sum = (orders: Order[]) => orders.reduce((total, order) => total + Number(order.total_centavos), 0);
  return <><PageTitle title="Financeiro" subtitle="Acompanhe os pagamentos recebidos e as ordens finalizadas a receber." />
    <div className="metrics-grid finance-metrics"><div className="panel metric"><div className="metric-label"><span>Recebido no período</span><span className="metric-icon tint-green"><Wallet size={19} /></span></div><strong>{money(sum(paid))}</strong><span className="metric-caption">{paid.length} {paid.length === 1 ? 'pagamento' : 'pagamentos'}</span></div><div className="panel metric"><div className="metric-label"><span>Total a receber</span><span className="metric-icon tint-orange"><CalendarClock size={19} /></span></div><strong>{money(sum(pending))}</strong><span className="metric-caption">{pending.length} {pending.length === 1 ? 'ordem pendente' : 'ordens pendentes'}</span></div></div>
    <section className="panel finance-filters"><form className="date-filter" action="/financeiro"><label className="field">Recebimentos desde<input name="inicio" type="date" defaultValue={from} required /></label><label className="field">Até<input name="fim" type="date" defaultValue={to} required /></label><button type="submit" className="button secondary">Aplicar período</button></form>{from > to && <p className="form-alert error" role="alert">A data inicial deve ser anterior ou igual à data final.</p>}</section>
    <FinanceTable title="Ordens a receber" rows={pending} /><FinanceTable title="Pagamentos do período" rows={paid} paid />
  </>;
}
