import { type Db, MongoClient, ServerApiVersion } from 'mongodb';

const MONGO_URL = process.env.MONGODB_URI || process.env.MONGO_URL;
const DB_NAME = process.env.DB_NAME || 'metadose-flashcards';

let cachedClient: MongoClient | null = null;

export async function getDb(): Promise<Db> {
  if (cachedClient) return cachedClient.db(DB_NAME);

  if (!MONGO_URL) {
    throw new Error('Missing Mongo connection string. Set MONGODB_URI or MONGO_URL.');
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

