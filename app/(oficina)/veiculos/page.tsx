import Link from 'next/link';
import { CarFront, Plus } from 'lucide-react';
import { Empty, PageTitle, Pagination, pageNumber, Plate, SearchForm } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { listVehicles } from '@/lib/data';

export const metadata = { title: 'Veículos' };

export default async function Vehicles({ searchParams }: { searchParams: Promise<{ q?: string; pagina?: string }> }) {
  await requireUser();
  const params = await searchParams;
  const search = typeof params.q === 'string' ? params.q.slice(0, 100) : '';
  const page = pageNumber(params.pagina);
  const rows = await listVehicles({ search, limit: 21, offset: (page - 1) * 20 });
  return <><PageTitle title="Veículos" subtitle="Consulte os veículos cadastrados e seus proprietários."><Link className="button primary" href="/veiculos/novo"><Plus size={18} />Novo veículo</Link></PageTitle><section className="panel list-panel"><div className="list-controls"><SearchForm action="/veiculos" value={search} placeholder="Buscar placa, marca, modelo ou cliente" /></div>{rows.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Veículo</th><th>Placa</th><th>Proprietário</th><th>Ano</th><th><span className="sr-only">Abrir</span></th></tr></thead><tbody>{rows.slice(0, 20).map((vehicle) => <tr key={vehicle.id}><td><Link href={`/veiculos/${vehicle.id}`} className="cell-profile"><span className="avatar"><CarFront size={18} /></span><span><span className="cell-primary">{vehicle.marca} {vehicle.modelo}</span><span className="cell-secondary">{vehicle.cor ?? '—'}</span></span></Link></td><td><Plate plate={vehicle.placa} /></td><td><Link href={`/clientes/${vehicle.cliente_id}`} className="inline-link">{vehicle.cliente}</Link></td><td>{vehicle.ano ?? '—'}</td><td><Link className="inline-link" href={`/veiculos/${vehicle.id}`}>Abrir</Link></td></tr>)}</tbody></table></div> : <Empty title="Nenhum veículo encontrado" icon={CarFront} />}<Pagination path="/veiculos" page={page} more={rows.length > 20} search={search} /></section></>;
}
