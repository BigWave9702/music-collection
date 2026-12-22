import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

/** Run for each admin page: a valid session and admin role are required. */
export async function requireAdmin() {
  const token = (await cookies()).get('mcollection_session')?.value;
  if (!token || !/^[a-f0-9]{64}$/.test(token)) redirect('/login');
  const base =
    process.env.API_INTERNAL_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';
  const response = await fetch(`${base}/auth/me`, {
    headers: { cookie: `mcollection_session=${token}` },
    cache: 'no-store',
  });
  if (response.status === 401) redirect('/login');
  if (!response.ok) throw new Error('Cannot verify the current session');
  const data: { user: { id: string; displayName: string; email: string; roles: string[] } } =
    await response.json();
  if (!data.user.roles.some((role) => role.toLowerCase() === 'admin')) redirect('/user/sessions');
  return data.user;
}
