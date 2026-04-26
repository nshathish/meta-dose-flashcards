'use client';

import Link from 'next/link';
import {
  AlertCircle,
  CheckCircle2,
  ImageIcon,
  Loader2,
  Save,
  Sparkles,
  Wand2,
} from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';

import { DRUG_CLASS_OPTIONS } from '@/data/drugs';

import type { ClassCode, DrugFormState } from '@/types/drugs';

interface DrugFormProps {
  form: DrugFormState;
  loading?: boolean;
  submitting: boolean;
  isValid: boolean;
  error?: string;
  success?: boolean;
  successMessage: string;
  submitLabel: string;
  cancelHref?: string;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  onFieldChange: (field: keyof DrugFormState, value: string) => void;
  onClassCodeChange: (value: ClassCode) => void;
}

export default function DrugForm({
  form,
  loading = false,
  submitting,
  isValid,
  error,
  success = false,
  successMessage,
  submitLabel,
  cancelHref = '/',
  onSubmit,
  onFieldChange,
  onClassCodeChange,
}: DrugFormProps) {
  const cls =
    DRUG_CLASS_OPTIONS.find((option) => option.code === form.classCode) ||
    DRUG_CLASS_OPTIONS[0];
  const color = cls.color;

  return (
    <>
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
                  {cls.label.split(' \u00b7 ')[0]}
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

      <form
        onSubmit={onSubmit}
        className="px-5 mt-6 max-w-md mx-auto space-y-5"
      >
        {loading && (
          <div className="rounded-xl border border-border/60 bg-card/60 p-3 text-sm text-muted-foreground">
            Loading card...
          </div>
        )}

        <div className="space-y-2">
          <Label
            htmlFor="name"
            className="text-xs uppercase tracking-[0.15em] text-muted-foreground"
          >
            Drug name <span className="text-rose-400">*</span>
          </Label>
          <Input
            id="name"
            value={form.name}
            onChange={(e) => onFieldChange('name', e.target.value)}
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
            onValueChange={(value: string) =>
              onClassCodeChange(value as ClassCode)
            }
            disabled={loading || submitting}
          >
            <SelectTrigger className="h-12 rounded-xl bg-secondary/40 border-border">
              <SelectValue placeholder="Select class" />
            </SelectTrigger>
            <SelectContent>
              {DRUG_CLASS_OPTIONS.map((option) => (
                <SelectItem key={option.code} value={option.code}>
                  <span className="flex items-center gap-2">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-full"
                      style={{ background: option.color }}
                    />
                    {option.label}
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="image"
            className="text-xs uppercase tracking-[0.15em] text-muted-foreground"
          >
            Image URL <span className="text-rose-400">*</span>
          </Label>
          <Input
            id="image"
            value={form.image}
            onChange={(e) => onFieldChange('image', e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="h-12 rounded-xl bg-secondary/40 border-border"
            disabled={loading || submitting}
          />
          <p className="text-[11px] text-muted-foreground">
            Paste any public image URL (Unsplash, Pexels, Wikipedia, etc.)
          </p>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="hint"
            className="text-xs uppercase tracking-[0.15em] text-muted-foreground"
          >
            Front hint (no spoilers!) <span className="text-rose-400">*</span>
          </Label>
          <Input
            id="hint"
            value={form.hint}
            onChange={(e) => onFieldChange('hint', e.target.value)}
            placeholder="e.g. A slow-moving turtle"
            className="h-12 rounded-xl bg-secondary/40 border-border"
            disabled={loading || submitting}
          />
          <p className="text-[11px] text-muted-foreground">
            Describes the picture without revealing the drug name
          </p>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="sub"
            className="text-xs uppercase tracking-[0.15em] text-muted-foreground"
          >
            Front sub-hint (optional)
          </Label>
          <Input
            id="sub"
            value={form.sub}
            onChange={(e) => onFieldChange('sub', e.target.value)}
            placeholder="e.g. Steady wins the race"
            className="h-12 rounded-xl bg-secondary/40 border-border"
            disabled={loading || submitting}
          />
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="cue"
            className="text-xs uppercase tracking-[0.15em] text-muted-foreground"
          >
            Memory cue / wordplay <Wand2 className="inline h-3 w-3 ml-1" />
          </Label>
          <Input
            id="cue"
            value={form.cue}
            onChange={(e) => onFieldChange('cue', e.target.value)}
            placeholder="e.g. QUIN-idine \u2192 5 (Latin quintus)"
            className="h-12 rounded-xl bg-secondary/40 border-border"
            disabled={loading || submitting}
          />
          <p className="text-[11px] text-muted-foreground">
            Shown only on the back, alongside the drug name
          </p>
        </div>

        <div className="space-y-2">
          <Label
            htmlFor="moa"
            className="text-xs uppercase tracking-[0.15em] text-muted-foreground"
          >
            Mechanism of action (optional)
          </Label>
          <Textarea
            id="moa"
            value={form.moa}
            onChange={(e) => onFieldChange('moa', e.target.value)}
            placeholder={'e.g. Blocks Na\u207A channels \u00b7 prolongs AP'}
            rows={3}
            className="rounded-xl bg-secondary/40 border-border"
            disabled={loading || submitting}
          />
        </div>

        {!!error && (
          <div className="flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/30 p-3 text-rose-300 text-sm">
            <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-start gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 p-3 text-emerald-300 text-sm">
            <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 pt-2">
          <Link href={cancelHref} className="contents">
            <Button
              type="button"
              variant="secondary"
              size="lg"
              className="h-12 rounded-2xl w-full"
              disabled={submitting}
            >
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
                {submitLabel}
              </>
            )}
          </Button>
        </div>
      </form>
    </>
  );
}
