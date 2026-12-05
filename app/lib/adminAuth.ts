import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function requireAdminAuth(): Promise<NextResponse | null> {
  const cookieStore = await cookies();
  const authCookie = cookieStore.get('admin_auth');
  const sessionCookie = cookieStore.get('admin_session');
  const isAuthed =
    authCookie?.value === 'authenticated' ||
    sessionCookie?.value === 'authenticated_director';
  if (!isAuthed) {
    return NextResponse.json({ error: 'Unauthorized: Admin session required.' }, { status: 401 });
  }
  return null;
}
