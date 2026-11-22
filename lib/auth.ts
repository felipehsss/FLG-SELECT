import { createHash, randomBytes } from 'node:crypto';
import { compare } from 'bcryptjs';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { cache } from 'react';
import { query, transaction } from './database';
import type { User } from './model';

const cookieName = 'flg_session';
const fallbackHash = '$2b$12$jKCkLm5usR/RF8eQ8RVRrO7Y0BIKxVhzvIdrPpNmk.Atvg6Aaaayu';
const digest = (value: string) => createHash('sha256').update(value).digest('hex');

export const getUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  const result = await query<User>(`
    UPDATE sessoes s SET expira_em = now() + interval '8 hours'
    FROM usuarios u
    WHERE s.usuario_id = u.id AND u.ativo AND s.token_hash = $1 AND s.expira_em > now()
    RETURNING u.id, u.nome, u.email, u.perfil`, [digest(token)]);
  return result.rows[0] ?? null;
});

export async function requireUser() {
  const user = await getUser();
  if (!user) redirect('/entrar');
  return user;
}

export async function authenticate(email: string, password: string) {
  const token = randomBytes(32).toString('base64url');
  const outcome = await transaction(async (client) => {
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [email]);
    const attempts = await client.query<{ falhas: number; wait: number | null }>(`
      SELECT falhas, ceil(EXTRACT(epoch FROM (bloqueado_ate - now())) / 60)::int AS wait
      FROM tentativas_login WHERE email = $1`, [email]);
    const previous = attempts.rows[0];
    if (previous?.wait && previous.wait > 0) return { error: `Muitas tentativas. Tente novamente em ${previous.wait} min.` };

    const match = await client.query<User & { senha_hash: string; ativo: boolean }>(`
      SELECT id, nome, email, perfil, senha_hash, ativo FROM usuarios WHERE email = $1`, [email]);
    const account = match.rows[0];
    const valid = await compare(password, account?.senha_hash ?? fallbackHash);
    if (!valid || !account?.ativo) {
      const failures = (previous?.wait == null ? previous?.falhas ?? 0 : 0) + 1;
      await client.query(`
        INSERT INTO tentativas_login (email, falhas, bloqueado_ate)
        VALUES ($1, $2, CASE WHEN $2 >= 3 THEN now() + interval '5 minutes' END)
        ON CONFLICT (email) DO UPDATE SET falhas = EXCLUDED.falhas, bloqueado_ate = EXCLUDED.bloqueado_ate`, [email, failures]);
      return { error: failures >= 3 ? 'Muitas tentativas. Tente novamente em 5 min.' : 'E-mail ou senha incorretos.' };
    }

    await client.query('DELETE FROM tentativas_login WHERE email = $1', [email]);
    await client.query('DELETE FROM sessoes WHERE expira_em <= now()');
    await client.query(`INSERT INTO sessoes (token_hash, usuario_id, expira_em) VALUES ($1, $2, now() + interval '8 hours')`, [digest(token), account.id]);
    return { error: '' };
  });
  if (outcome.error) return outcome.error;
  (await cookies()).set(cookieName, token, { httpOnly: true, sameSite: 'lax', path: '/', secure: process.env.FLG_SECURE_COOKIE === '1' });
  return '';
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(cookieName)?.value;
  if (token) await query('DELETE FROM sessoes WHERE token_hash = $1', [digest(token)]);
  jar.delete(cookieName);
}
