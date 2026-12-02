import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function requireAdminAuth(): Promise<NextResponse | null> {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session');
  if (!session || session.value !== 'authenticated_director') {
    return NextResponse.json({ error: 'Unauthorized: Admin session required.' }, { status: 401 });
  }
  return null;
}
