import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Pencil, Wallet } from 'lucide-react';
import { ReceiveForm, StatusForm } from '@/components/forms';
import { BackLink, Badge, PageTitle, PanelHeading, Plate } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { getOrder } from '@/lib/data';
import { dateLabel, money, orderNumber, transitions } from '@/lib/model';
import { positiveId } from '@/lib/validation';

export const metadata = { title: 'Ordem de serviço' };

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const id = positiveId((await params).id);
  if (!id) notFound();
  const record = await getOrder(user, id);
  if (!record) notFound();
  const { order, items } = record;
  const manager = user.perfil === 'GERENTE';
  const options = transitions[order.status].filter((status) => manager || status !== 'FINALIZADA');

  return <><BackLink href="/ordens">Ordens de serviço</BackLink><PageTitle title={`Ordem ${orderNumber(id)}`} subtitle={`Aberta em ${dateLabel(order.abertura)}`}><Badge status={order.status} />{manager && order.status !== 'FINALIZADA' && <Link className="button secondary" href={`/ordens/${id}/editar`}><Pencil size={17} />Editar ordem</Link>}</PageTitle>
    <div className="detail-grid"><div className="detail-column"><section className="panel detail-panel"><PanelHeading title="Dados do serviço" /><dl className="details"><div><dt>Cliente</dt><dd><Link className="inline-link" href={`/clientes/${order.cliente_id}`}>{order.cliente}</Link></dd></div><div><dt>Veículo</dt><dd><Link className="inline-link" href={`/veiculos/${order.veiculo_id}`}>{order.marca} {order.modelo}</Link> <Plate plate={order.placa} /></dd></div><div><dt>Responsável</dt><dd>{order.responsavel}</dd></div><div><dt>Prazo de entrega</dt><dd>{dateLabel(order.prazo)}</dd></div></dl><div className="detail-description"><h3>Descrição do serviço</h3><p>{order.descricao}</p></div></section>
      <section className="panel"><PanelHeading title="Peças e mão de obra" /><div className="table-scroll"><table className="data-table detail-table"><thead><tr><th>Item</th><th>Tipo</th><th>Qtd.</th>{manager && <><th className="align-right">Unitário</th><th className="align-right">Subtotal</th></>}</tr></thead><tbody>{items.map((item) => <tr key={item.id}><td className="cell-primary">{item.descricao}</td><td>{item.tipo === 'SERVICO' ? 'Serviço' : 'Peça'}</td><td>{item.quantidade}</td>{manager && <><td className="align-right nowrap">{item.valor_centavos === null ? 'A definir' : money(item.valor_centavos)}</td><td className="align-right nowrap">{item.valor_centavos === null ? '—' : money(item.valor_centavos * item.quantidade)}</td></>}</tr>)}</tbody></table></div>{manager && <div className="order-total detail-total"><span>{order.orcamento_pendente ? 'Subtotal informado' : 'Total do orçamento'}</span><strong>{money(order.total_centavos)}</strong></div>}</section>
    </div><div className="detail-column">
      <section className="panel detail-panel"><PanelHeading title="Acompanhamento" /><div className="panel-body">{order.finalizada_em ? <p className="muted">Serviço finalizado em {dateLabel(order.finalizada_em)}.</p> : options.length ? <><StatusForm id={id} options={options} />{!manager && <p className="field-note">O gerente confere o orçamento e finaliza o serviço.</p>}</> : <p className="muted">Aguarde a revisão do gerente.</p>}</div></section>
      {manager && <section className="panel detail-panel"><PanelHeading title="Recebimento"><span className="metric-icon tint-blue"><Wallet size={19} /></span></PanelHeading><div className="panel-body">{order.recebida_em ? <><strong className="received">Pagamento recebido</strong><p className="field-note">Registrado em {dateLabel(order.recebida_em)}.</p></> : order.status === 'FINALIZADA' ? <><p className="muted">Recebimento integral pendente.</p><ReceiveForm id={id} /></> : <p className="muted">Disponível após a finalização do serviço.</p>}</div></section>}
    </div></div>
  </>;
}
