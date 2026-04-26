import { NextRequest, NextResponse } from 'next/server';
import { type Db, MongoClient, ServerApiVersion } from 'mongodb';
import { v4 as uuidv4 } from 'uuid';

import { ClassCode, Drug } from '@/lib/drugs';

const MONGO_URL = process.env.MONGODB_URI!;
const DB_NAME = process.env.DB_NAME || 'metadose-flashcards';

let cachedClient: MongoClient | null = null;

async function getDb(): Promise<Db> {
  if (cachedClient) return cachedClient.db(DB_NAME);
  if (!MONGO_URL) {
    throw new Error(
      'Missing Mongo connection string. Set MONGO_URL or MONGODB_URI.',
    );
  }

  const client = new MongoClient(MONGO_URL, {
    serverApi: {
      version: ServerApiVersion.v1,
      strict: true,
      deprecationErrors: true,
    },
  });
  await client.connect();
  cachedClient = client;
  return client.db(DB_NAME);
}

const json = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: {
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    },
  });

const sanitize = <T extends object>(d: T | null): Omit<T, '_id'> | null => {
  if (!d) return null;
  const rest = { ...(d as Record<string, unknown>) };
  delete (rest as { _id?: unknown })._id;
  return rest as Omit<T, '_id'>;
};

const classMap: Record<ClassCode, string> = {
  '1a': 'Class 1a',
  '1b': 'Class 1b',
  '1c': 'Class 1c',
  '2': 'Class 2',
  '3': 'Class 3',
  '4': 'Class 4',
  other: 'Other',
};

const classFullMap: Record<ClassCode, string> = {
  '1a': 'Class 1a \u00b7 Sodium channel blocker (intermediate)',
  '1b': 'Class 1b \u00b7 Sodium channel blocker (fast on-off)',
  '1c': 'Class 1c \u00b7 Sodium channel blocker (slow on-off)',
  '2': 'Class 2 \u00b7 Beta blocker',
  '3': 'Class 3 \u00b7 Potassium channel blocker',
  '4': 'Class 4 \u00b7 Calcium channel blocker',
  other: 'Other \u00b7 Anti-dysrhythmic',
};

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
      className: classMap[classCode] || 'Other',
      fullClass: body.fullClass?.trim() || classFullMap[classCode] || 'Other',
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

export async function PUT(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get('id')?.trim();
    if (!id) {
      return json({ error: 'Missing query param: id' }, 400);
    }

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
      className: classMap[classCode] || 'Other',
      fullClass: body.fullClass?.trim() || classFullMap[classCode] || 'Other',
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
    console.error('PUT error', e);
    return json({ error: msg }, 500);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const id = request.nextUrl.searchParams.get('id')?.trim();
    if (!id) {
      return json({ error: 'Missing query param: id' }, 400);
    }
    const db = await getDb();
    const r = await db.collection<Drug>('drugs').deleteOne({ id });
    return json({ deleted: r.deletedCount });
  } catch (e) {
    const msg = e instanceof Error ? e.message : 'Unknown error';
    return json({ error: msg }, 500);
  }
}

export function OPTIONS() {
  return new NextResponse(null, {
    status: 204,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}
