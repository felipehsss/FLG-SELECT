'use client';

import { useActionState, useState } from 'react';
import { Eye, EyeOff, LogIn } from 'lucide-react';
import { login } from '@/app/actions';

export function LoginForm({ demo }: { demo: boolean }) {
  const [state, action, pending] = useActionState(login, {});
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [visible, setVisible] = useState(false);
  function fill(role: string) {
    setEmail(`${role}@flgselect.local`);
    setPassword('Oficina2026');
  }
  return <><form action={action} className="form-stack">
    <label className="field">E-mail<input name="email" type="email" autoComplete="username" placeholder="nome@exemplo.com" required value={email} onChange={(event) => setEmail(event.target.value)} /></label>
    <label className="field">Senha<span className="password-field"><input name="senha" type={visible ? 'text' : 'password'} autoComplete="current-password" placeholder="Sua senha" required value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" className="icon-button" onClick={() => setVisible(!visible)} aria-label={visible ? 'Ocultar senha' : 'Mostrar senha'}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</button></span></label>
    {state.error && <p className="form-alert error" role="alert">{state.error}</p>}
    <button className="button primary login-submit" type="submit" disabled={pending}><LogIn size={18} />{pending ? 'Entrando…' : 'Entrar'}</button>
  </form>{demo && <div className="demo-access"><p>Acessos de demonstração</p><div><button type="button" className="button secondary compact" onClick={() => fill('gerente')}>Gerente</button><button type="button" className="button secondary compact" onClick={() => fill('funcionario')}>Funcionário</button></div></div>}</>;
}
