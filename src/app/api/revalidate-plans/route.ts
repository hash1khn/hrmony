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
 * pricing pages refresh immediately. The caller's session cookies are checked
 * against the backend and must belong to a super admin.
 */
export async function POST(request: Request) {
  // CSRF: only our own pages may trigger this
  // (host comparison: behind a proxy request.url may carry an internal scheme)
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  if (origin && new URL(origin).host !== host) {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  const cookie = request.headers.get('cookie');
  if (!cookie) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  let role: string | undefined;
  try {
    const res = await fetch(`${backendUrl()}/auth/me`, {
      method: 'GET',
      headers: { cookie },
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    role = ((await res.json()) as { data?: { role?: string } }).data?.role;
  } catch {
    return NextResponse.json({ message: 'Could not verify session' }, { status: 502 });
  }

  if (role !== 'super_admin') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  revalidateTag(PLANS_CACHE_TAG);
  revalidatePath('/');
  revalidatePath('/pricing');
  return NextResponse.json({ revalidated: true });
}
