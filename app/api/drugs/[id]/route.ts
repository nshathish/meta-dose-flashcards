import { NextRequest, NextResponse } from 'next/server';

import { json, sanitize } from '@/lib/api';
import { getDb } from '@/lib/db';

import { CLASS_FULL_MAP, CLASS_NAME_MAP } from '@/data/drugs';

import type { ClassCode, Drug } from '@/types/drugs';

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const db = await getDb();
    const drug = await db.collection<Drug>('drugs').findOne({ id });

    if (!drug) {
      return json({ error: 'Drug not found' }, 404);
    }

    return json({ drug: sanitize(drug) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    console.error('GET /api/drugs/[id] error', e);
    return json({ error: msg }, 500);
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as Partial<Drug>;
    const required: Array<keyof Drug> = ['name', 'classCode', 'image', 'hint'];
    for (const f of required) {
      const v = body[f];
      if (!v || typeof v !== 'string' || !v.trim()) {
        return json({ error: `Missing field: ${f}` }, 400);
      }
    }

    const db = await getDb();
    const collection = db.collection<Drug>('drugs');
    const existing = await collection.findOne({ id });
    if (!existing) {
      return json({ error: 'Drug not found' }, 404);
    }

    const classCode = String(body.classCode).toLowerCase() as ClassCode;
    const updated: Drug = {
      ...existing,
      name: body.name!.trim(),
      classCode,
      className: CLASS_NAME_MAP[classCode] || 'Other',
      fullClass: body.fullClass?.trim() || CLASS_FULL_MAP[classCode] || 'Other',
      moa: body.moa?.trim() || '',
      image: body.image!.trim(),
      hint: body.hint!.trim(),
      sub: body.sub?.trim() || '',
      cue: body.cue?.trim() || '',
      color: body.color?.trim() || '#38bdf8',
    };

    await collection.updateOne({ id }, { $set: updated });
    return json({ drug: sanitize(updated) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    console.error('PUT /api/drugs/[id] error', e);
    return json({ error: msg }, 500);
  }
}

export async function DELETE(_request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    const db = await getDb();
    const r = await db.collection<Drug>('drugs').deleteOne({ id });
    return json({ deleted: r.deletedCount });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    console.error('DELETE /api/drugs/[id] error', e);
    return json({ error: msg }, 500);
  }
}

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
