import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

import { json, sanitize } from '@/lib/api';
import { getDb } from '@/lib/db';

import { CLASS_FULL_MAP, CLASS_NAME_MAP } from '@/data/drugs';

import type { ClassCode, Drug } from '@/types/drugs';

export async function GET() {
  try {
    const db = await getDb();
    const docs = await db
      .collection<Drug>('drugs')
      .find({})
      .sort({ createdAt: -1 })
      .toArray();
    return json({ drugs: docs.map(sanitize) });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    console.error('GET error', e);
    return json({ error: msg }, 500);
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<Drug>;
    const required: Array<keyof Drug> = ['name', 'classCode', 'image', 'hint'];
    for (const f of required) {
      const v = body[f];
      if (!v || typeof v !== 'string' || !v.trim()) {
        return json({ error: `Missing field: ${f}` }, 400);
      }
    }

    const classCode = String(body.classCode).toLowerCase() as ClassCode;
    const drug: Drug = {
      id: uuidv4(),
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
      userAdded: true,
      createdAt: new Date().toISOString(),
    };

    const db = await getDb();
    await db.collection<Drug>('drugs').insertOne({ ...drug });
    return json({ drug }, 201);
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    console.error('POST error', e);
    return json({ error: msg }, 500);
  }
}

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
