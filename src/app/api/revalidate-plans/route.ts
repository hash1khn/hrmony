import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { PLANS_CACHE_TAG } from '@/lib/plans-server';

function backendUrl(): string {
  return (
    process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/$/, '') ||
    process.env.BACKEND_URL?.trim().replace(/\/$/, '') ||
    'http://127.0.0.1:8080'
  );
}

/**
 * Called by the superadmin Plans page after a save so the cached landing and
 * pricing pages refresh immediately. The caller's bearer token is verified
 * against the backend and must belong to a super admin.
 */
export async function POST(request: Request) {
  const token = request.headers.get('authorization')?.replace(/^Bearer\s+/i, '').trim();
  if (!token) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  let role: string | undefined;
  try {
    const res = await fetch(`${backendUrl()}/auth/verify-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token }),
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    role = ((await res.json()) as { data?: { role?: string } }).data?.role;
  } catch {
    return NextResponse.json({ message: 'Could not verify token' }, { status: 502 });
  }

  if (role !== 'super_admin') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  revalidateTag(PLANS_CACHE_TAG);
  revalidatePath('/');
  revalidatePath('/pricing');
  return NextResponse.json({ revalidated: true });
}
