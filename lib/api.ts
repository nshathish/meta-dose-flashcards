import { NextResponse } from 'next/server';

export const json = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    },
  });

export const sanitize = <T extends object>(doc: T | null): Omit<T, '_id'> | null => {
  if (!doc) return null;
  const rest = { ...(doc as Record<string, unknown>) };
  delete (rest as { _id?: unknown })._id;
  return rest as Omit<T, '_id'>;
};

