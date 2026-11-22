import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Badge, DueDate, Empty, Plate } from './ui';
import { money, orderNumber, type Order } from '@/lib/model';

export function OrderTable({ orders, manager, compact = false }: { orders: Order[]; manager: boolean; compact?: boolean }) {
  if (!orders.length) return <Empty title="Nenhuma ordem encontrada" subtitle="Confira os filtros ou cadastre uma nova ordem de serviço." />;
  return <div className="table-scroll"><table className="data-table order-table">
    <thead><tr><th>Ordem / Serviço</th><th>Cliente / Veículo</th><th>Status</th><th>Prazo</th>{manager && <th className="align-right">Valor</th>}{!compact && <th>Responsável</th>}<th><span className="sr-only">Abrir</span></th></tr></thead>
    <tbody>{orders.map((order) => <tr key={order.id}>
      <td><Link className="order-id" href={`/ordens/${order.id}`}>#{orderNumber(order.id)}</Link><span className="cell-secondary order-description" title={order.descricao}>{order.descricao}</span></td>
      <td><span className="cell-primary">{order.cliente}</span><span className="cell-secondary vehicle-cell">{order.marca} {order.modelo}<Plate plate={order.placa} /></span></td>
      <td><Badge status={order.status} /></td>
      <td className="nowrap"><DueDate value={order.prazo} finished={order.status === 'FINALIZADA'} /></td>
      {manager && <td className="align-right nowrap amount">{order.orcamento_pendente ? <span className="muted">A definir</span> : money(order.total_centavos)}</td>}
      {!compact && <td className="nowrap">{order.responsavel}</td>}
      <td><Link className="table-open" href={`/ordens/${order.id}`} aria-label={`Abrir ${orderNumber(order.id)}`}><ChevronRight size={17} /></Link></td>
    </tr>)}</tbody>
  </table></div>;
}
