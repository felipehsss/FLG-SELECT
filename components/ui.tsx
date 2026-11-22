import Link from 'next/link';
import { CarFront, ChevronLeft, ChevronRight, ClipboardList, Search } from 'lucide-react';
import type { ReactNode } from 'react';
import { shortDate, statusLabels, today, type Status } from '@/lib/model';

export function PageTitle({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return <div className="page-title"><div><h1>{title}</h1>{subtitle && <p>{subtitle}</p>}</div>{children && <div className="page-actions">{children}</div>}</div>;
}

export function PanelHeading({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return <div className="panel-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{children}</div>;
}

export function Badge({ status }: { status: Status }) {
  return <span className={`badge status-${status.toLowerCase()}`}><span aria-hidden="true" />{statusLabels[status]}</span>;
}

export function Plate({ plate }: { plate: string }) {
  return <span className="plate">{plate}</span>;
}

export function DueDate({ value, finished = false }: { value: string; finished?: boolean }) {
  return <time dateTime={value} className={!finished && value < today() ? 'overdue' : undefined}>{shortDate(value)}</time>;
}

export function Empty({ title, subtitle, icon: Icon = ClipboardList }: { title: string; subtitle?: string; icon?: typeof CarFront }) {
  return <div className="empty"><span className="empty-icon"><Icon size={23} /></span><strong>{title}</strong>{subtitle && <p>{subtitle}</p>}</div>;
}

export function SearchForm({ action, value, placeholder, status }: { action: string; value: string; placeholder: string; status?: string }) {
  return <form action={action} className="search-form"><label className="search-field"><Search size={18} /><input name="q" defaultValue={value} placeholder={placeholder} aria-label={placeholder} maxLength={100} /></label>{status && <input type="hidden" name="status" value={status} />}<button type="submit" className="button secondary">Buscar</button>{value && <Link href={status ? `${action}?status=${status}` : action} className="button text-button">Limpar</Link>}</form>;
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return <Link className="back-link" href={href}><ChevronLeft size={17} />{children}</Link>;
}

export function Pagination({ path, page, more, search, status }: { path: string; page: number; more: boolean; search?: string; status?: string }) {
  if (page === 1 && !more) return null;
  function url(number: number) {
    const params = new URLSearchParams({ pagina: String(number) });
    if (search) params.set('q', search);
    if (status) params.set('status', status);
    return `${path}?${params}`;
  }
  return <nav className="pagination" aria-label="Paginação">{page > 1 && <Link className="button secondary compact" href={url(page - 1)}><ChevronLeft size={15} />Anterior</Link>}<span>Página {page}</span>{more && <Link className="button secondary compact" href={url(page + 1)}>Próxima<ChevronRight size={15} /></Link>}</nav>;
}

export function pageNumber(value: unknown) {
  return typeof value === 'string' && /^[1-9]\d{0,4}$/.test(value) ? Number(value) : 1;
}
