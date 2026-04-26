import type { ClassCode, Drug } from '@/types/drugs';

const BUILTIN_DRUGS: Drug[] = [
  {
    id: 'furosemide',
    name: 'Furosemide',
    classCode: 'other',
    className: 'Loop diuretic',
    fullClass: 'Loop diuretic · NKCC2 blocker',
    moa: 'Blocks NKCC2 transporter · acts in the thick ascending limb of the loop of Henle',
    image:
      'https://images.unsplash.com/photo-1506744038136-46273834b3fb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjY2NjV8MHwxfHNlYXJjaHwxfHxsb29wJTIwcm9hZHxlbnwwfHx8fDE3NzcxNDg0MTl8MA&ixlib=rb-4.1.0&q=85',
    hint: 'A giant loop in the road',
    sub: 'Twisting upward like the loop of Henle',
    cue: 'FURious LOOP = FUROsemide',
    color: '#3b82f6',
  },
];

const API_BASE_URL = (
  process.env.API_BASE_URL || 'http://localhost:3000'
).replace(/\/$/, '');
const DRUGS_ENDPOINT = `${API_BASE_URL}/api/drugs`;

type ApiDrug = {
  name: string;
  classCode: ClassCode;
};

type PostPayload = {
  name: string;
  classCode: ClassCode;
  image: string;
  hint: string;
  fullClass?: string;
  moa?: string;
  sub?: string;
  cue?: string;
  color?: string;
};

function drugKey(drug: ApiDrug): string {
  return `${drug.name.trim().toLowerCase()}::${drug.classCode}`;
}

async function getExistingKeys(): Promise<Set<string>> {
  const response = await fetch(DRUGS_ENDPOINT);
  if (!response.ok) {
    throw new Error(
      `GET ${DRUGS_ENDPOINT} failed: ${response.status} ${response.statusText}`,
    );
  }

  const data = (await response.json()) as { drugs?: ApiDrug[] };
  const existing = Array.isArray(data.drugs) ? data.drugs : [];
  return new Set(existing.map(drugKey));
}

async function postDrug(drug: PostPayload) {
  const response = await fetch(DRUGS_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(drug),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(
      `POST ${DRUGS_ENDPOINT} failed for ${drug.name}: ${response.status} ${response.statusText} :: ${body}`,
    );
  }
}

async function main() {
  const dryRun = process.argv.includes('--dry-run');
  const force = process.argv.includes('--force');

  const payloads: PostPayload[] = BUILTIN_DRUGS.map((drug) => ({
    name: drug.name,
    classCode: drug.classCode,
    image: drug.image,
    hint: drug.hint,
    fullClass: drug.fullClass,
    moa: drug.moa,
    sub: drug.sub,
    cue: drug.cue,
    color: drug.color,
  }));

  if (dryRun) {
    console.log(`[dry-run] API: ${DRUGS_ENDPOINT}`);
    console.log(`[dry-run] Force mode: ${force}`);
    console.log(`[dry-run] Would POST ${payloads.length} built-in drugs`);
    console.log(`[dry-run] Names: ${payloads.map((d) => d.name).join(', ')}`);
    return;
  }

  let toCreate = payloads;
  if (!force) {
    const existing = await getExistingKeys();
    toCreate = payloads.filter((drug) => !existing.has(drugKey(drug)));
  }

  for (const payload of toCreate) {
    await postDrug(payload);
  }

  console.log(
    `Done. Posted ${toCreate.length} built-in drugs to ${DRUGS_ENDPOINT}`,
  );
  if (!force) {
    console.log(`Skipped ${payloads.length - toCreate.length} existing drugs`);
  }
}

main().catch((error: unknown) => {
  console.error('Seed failed:', error);
  process.exitCode = 1;
});
