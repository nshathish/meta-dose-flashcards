'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState, type ChangeEvent, type SubmitEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  Sparkles,
  Save,
  Loader2,
  Wand2,
  ImageIcon,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import type { ClassCode, Drug } from '@/lib/drugs';

interface ClassDef {
  code: ClassCode;
  label: string;
  color: string;
}

const CLASS_OPTIONS: ClassDef[] = [
  { code: '1a', label: 'Class 1a · Na+ blocker (intermediate)', color: '#f59e0b' },
  { code: '1b', label: 'Class 1b · Na+ blocker (fast)', color: '#22c55e' },
  { code: '1c', label: 'Class 1c · Na+ blocker (slow)', color: '#38bdf8' },
  { code: '2', label: 'Class 2 · Beta blocker', color: '#a855f7' },
  { code: '3', label: 'Class 3 · K+ blocker', color: '#8b5cf6' },
  { code: '4', label: 'Class 4 · Ca2+ blocker', color: '#22c55e' },
  { code: 'other', label: 'Other', color: '#ec4899' },
];

interface FormState {
  name: string;
  classCode: ClassCode;
  moa: string;
  image: string;
  hint: string;
  sub: string;
  cue: string;
}

const initialForm: FormState = {
  name: '',
  classCode: '1a',
  moa: '',
  image: '',
  hint: '',
  sub: '',
  cue: '',
};

export default function EditDrugPage() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = String(params?.id || '');

  const [form, setForm] = useState<FormState>(initialForm);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let aborted = false;

    const loadDrug = async () => {
      if (!id) {
        setError('Missing drug id.');
        setLoading(false);
        return;
      }
      try {
        const res = await fetch('/api/drugs');
        if (!res.ok) {
          setError(`Failed to load drug (${res.status})`);
          return;
        }

        const data = (await res.json()) as { drugs?: Drug[] };
        if (aborted) return;
        const all = Array.isArray(data.drugs) ? data.drugs : [];
        const drug = all.find((d) => d.id === id);

        if (!drug) {
          setError('Drug not found.');
          return;
        }

        setForm({
          name: drug.name || '',
          classCode: drug.classCode,
          moa: drug.moa || '',
          image: drug.image || '',
          hint: drug.hint || '',
          sub: drug.sub || '',
          cue: drug.cue || '',
        });
      } catch (e: unknown) {
        if (aborted) return;
        setError(e instanceof Error ? e.message : 'Failed to load drug');
      } finally {
        if (!aborted) setLoading(false);
      }
    };

    void loadDrug();
    return () => {
      aborted = true;
    };
  }, [id]);

  const cls = useMemo(
    () => CLASS_OPTIONS.find((c) => c.code === form.classCode) || CLASS_OPTIONS[0],
    [form.classCode],
  );
  const color = cls.color;

  const updateField =
    <K extends keyof FormState>(key: K) =>
    (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | string) => {
      const val = typeof e === 'string' ? e : e.target.value;
      setForm((f) => ({ ...f, [key]: val }) as FormState);
    };

  const isValid = Boolean(
    form.name.trim() && form.classCode && form.image.trim() && form.hint.trim(),
  );

  const handleSubmit = async (e?: SubmitEvent<HTMLFormElement>) => {
    e?.preventDefault?.();
    setError('');
    if (!isValid) {
      setError('Please fill in name, class, image URL, and front hint.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/drugs?id=${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, color }),
      });

      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data?.error || 'Failed to save changes');
        return;
      }

      setSuccess(true);
      setTimeout(() => router.push('/'), 800);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Something went wrong';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-background text-foreground pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="px-5 pt-6 pb-3 flex items-center justify-between">
        <Link href="/">
          <Button variant="ghost" size="icon" className="h-9 w-9 rounded-full">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <div className="text-center">
          <h1 className="text-base font-semibold leading-none">Edit drug</h1>
          <p className="text-[11px] text-muted-foreground mt-1">Update your flashcard</p>
        </div>
        <div className="w-9" />
      </header>

      <section className="px-5 mt-2">
        <div className="w-full max-w-md mx-auto">
          <div className="relative w-full aspect-[3/4] rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl bg-card">
            {form.image ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img
                src={form.image}
                alt={form.hint || 'preview'}
                className="absolute inset-0 h-full w-full object-cover"
                onError={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'none';
                }}
                onLoad={(e) => {
                  (e.currentTarget as HTMLImageElement).style.display = 'block';
                }}
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                <div className="flex flex-col items-center gap-2 opacity-60">
                  <ImageIcon className="h-10 w-10" />
                  <span className="text-xs">Image preview</span>
                </div>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/85" />
            <div
              className="absolute inset-0 opacity-70"
              style={{
                background: `radial-gradient(120% 80% at 50% 110%, ${color}55 0%, transparent 60%)`,
              }}
            />
            <div className="relative h-full w-full flex flex-col p-6">
              <div className="flex items-center justify-between">
                <Badge className="bg-black/40 text-white border-white/20 backdrop-blur-md">
                  {cls.label.split(' · ')[0]}
                </Badge>
                <Badge className="bg-black/40 text-white/90 border-white/15 backdrop-blur-md">
                  <Sparkles className="h-3 w-3 mr-1" /> Mnemonic
                </Badge>
              </div>
              <div className="flex-1" />
              <div className="text-left">
                <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                  {form.hint || 'Your hint here'}
                </p>
                <p className="text-sm text-white/85 mt-2 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
                  {form.sub || 'Optional sub-hint'}
                </p>
              </div>
              <div className="mt-5 text-center text-[11px] text-white/70 tracking-[0.2em] uppercase">
                Live preview
              </div>
            </div>
          </div>
        </div>
      </section>

      <form onSubmit={handleSubmit} className="px-5 mt-6 max-w-md mx-auto space-y-5">
        {loading && (
          <div className="rounded-xl border border-border/60 bg-card/60 p-3 text-sm text-muted-foreground">
            Loading card...
          </div>
        )}

        <div className="space-y-2">
          <Label htmlFor="name" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Drug name <span className="text-rose-400">*</span>
          </Label>
          <Input
            id="name"
            value={form.name}
            onChange={updateField('name')}
            placeholder="e.g. Quinidine"
            className="h-12 rounded-xl bg-secondary/40 border-border"
            disabled={loading || submitting}
          />
        </div>

        <div className="space-y-2">
          <Label className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Class <span className="text-rose-400">*</span>
          </Label>
          <Select
            value={form.classCode}
            onValueChange={(v: string) => setForm((f) => ({ ...f, classCode: v as ClassCode }))}
            disabled={loading || submitting}
          >
            <SelectTrigger className="h-12 rounded-xl bg-secondary/40 border-border">
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              {CLASS_OPTIONS.map((c) => (
                <SelectItem key={c.code} value={c.code}>
                  <span className="flex items-center gap-2">
                    <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: c.color }} />
                    {c.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="image" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Image URL <span className="text-rose-400">*</span>
          </Label>
          <Input
            id="image"
            value={form.image}
            onChange={updateField('image')}
            placeholder="https://images.unsplash.com/..."
            className="h-12 rounded-xl bg-secondary/40 border-border"
            disabled={loading || submitting}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="hint" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Front hint (no spoilers!) <span className="text-rose-400">*</span>
          </Label>
          <Input
            id="hint"
            value={form.hint}
            onChange={updateField('hint')}
            placeholder="e.g. A slow-moving turtle"
            className="h-12 rounded-xl bg-secondary/40 border-border"
            disabled={loading || submitting}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="sub" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Front sub-hint (optional)
          </Label>
          <Input
            id="sub"
            value={form.sub}
            onChange={updateField('sub')}
            className="h-12 rounded-xl bg-secondary/40 border-border"
            disabled={loading || submitting}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="cue" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Memory cue / wordplay <Wand2 className="inline h-3 w-3 ml-1" />
          </Label>
          <Input
            id="cue"
            value={form.cue}
            onChange={updateField('cue')}
            className="h-12 rounded-xl bg-secondary/40 border-border"
            disabled={loading || submitting}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="moa" className="text-xs uppercase tracking-[0.15em] text-muted-foreground">
            Mechanism of action (optional)
          </Label>
          <Textarea
            id="moa"
            value={form.moa}
            onChange={updateField('moa')}
            rows={3}
            className="rounded-xl bg-secondary/40 border-border"
            disabled={loading || submitting}
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-rose-300 text-sm">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        {success && (
          <div className="flex items-start gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-emerald-300 text-sm">
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
            <span>Saved! Redirecting to your deck...</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 pt-2">
          <Link href="/" className="contents">
            <Button type="button" variant="secondary" size="lg" className="h-12 rounded-2xl w-full">
              Cancel
            </Button>
          </Link>
          <Button
            type="submit"
            size="lg"
            disabled={loading || !isValid || submitting}
            className="h-12 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {submitting ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                Save changes
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

