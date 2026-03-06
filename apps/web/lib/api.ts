const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/v1';
const TENANT_ID = process.env.NEXT_PUBLIC_TENANT_ID ?? 'tenant_demo';
const VENUE_ID = process.env.NEXT_PUBLIC_VENUE_ID ?? 'venue_demo';
const ROLE = process.env.NEXT_PUBLIC_ROLE ?? 'admin';
const USER_ID = process.env.NEXT_PUBLIC_USER_ID;

function headers(extra?: HeadersInit): HeadersInit {
  return {
    'content-type': 'application/json',
    'x-tenant-id': TENANT_ID,
    'x-venue-id': VENUE_ID,
    'x-role': ROLE,
    ...(USER_ID ? { 'x-user-id': USER_ID } : {}),
    ...extra
  };
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'GET',
    headers: headers(),
    cache: 'no-store'
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json() as Promise<T>;
}

export async function apiPost<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, {
    method: 'POST',
    headers: headers({ 'x-idempotency-key': crypto.randomUUID() }),
    body: JSON.stringify(body)
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json() as Promise<T>;
}
