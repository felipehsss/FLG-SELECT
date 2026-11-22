import { notFound } from 'next/navigation';
import { AccountForm, AccountToggle } from '@/components/forms';
import { PageTitle, PanelHeading } from '@/components/ui';
import { requireUser } from '@/lib/auth';
import { team } from '@/lib/data';
import { initials, roleLabel } from '@/lib/model';

export const metadata = { title: 'Equipe' };

export default async function Staff() {
  const user = await requireUser();
  if (user.perfil !== 'GERENTE') notFound();
  const staff = await team(true);
  return <><PageTitle title="Equipe" subtitle="Gerencie as contas de acesso à oficina." /><section className="panel recent-panel"><PanelHeading title="Usuários da oficina" /><div className="table-scroll"><table className="data-table"><thead><tr><th>Usuário</th><th>Perfil</th><th>Situação</th><th><span className="sr-only">Ações</span></th></tr></thead><tbody>{staff.map((account) => <tr key={account.id}><td><div className="cell-profile"><span className="avatar">{initials(account.nome)}</span><span><span className="cell-primary">{account.nome}</span><span className="cell-secondary">{account.email}</span></span></div></td><td>{roleLabel(account.perfil)}</td><td><span className={account.ativo ? 'received' : 'muted'}>{account.ativo ? 'Ativo' : 'Inativo'}</span></td><td>{account.id === user.id ? <span className="muted">Sua conta</span> : <AccountToggle id={account.id} active={account.ativo} />}</td></tr>)}</tbody></table></div></section><section className="panel form-panel"><h2 className="form-panel-title">Nova conta</h2><AccountForm /></section></>;
}
