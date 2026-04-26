'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  HeartPulse,
  Pencil,
  Plus,
  RotateCcw,
  Shuffle,
  Sparkles,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

import { cn } from '@/lib/utils';

import { CLASS_FILTERS } from '@/data/drugs';

import type { ClassCode, Drug } from '@/types/drugs';

type Filter = ClassCode | 'all';

const shuffleArr = <T,>(arr: T[]): T[] => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export default function HomePage() {
  const [filter, setFilter] = useState<Filter>('all');
  const [allDrugs, setAllDrugs] = useState<Drug[]>([]);
  const [order, setOrder] = useState<string[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Record<string, boolean>>({});
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let aborted = false;

    const loadDrugs = async () => {
      try {
        const r = await fetch('/api/drugs');
        if (!r.ok) {
          if (!aborted) setLoadError(`Failed to load drugs (${r.status})`);
          return;
        }
        const data = (await r.json()) as { drugs?: Drug[] };
        if (aborted) return;
        const fetched = Array.isArray(data?.drugs) ? data.drugs : [];
        setAllDrugs(fetched);
        setOrder(fetched.map((d) => d.id));
        setIndex(0);
        setLoadError(null);
      } catch (e: unknown) {
        if (aborted) return;
        setLoadError(e instanceof Error ? e.message : 'Failed to load drugs');
      } finally {
        if (!aborted) setIsLoading(false);
      }
    };

    void loadDrugs();
    return () => {
      aborted = true;
    };
  }, []);

  const filtered = useMemo<Drug[]>(() => {
    const list = order
      .map((id) => allDrugs.find((d) => d.id === id))
      .filter((x): x is Drug => Boolean(x));
    return filter === 'all' ? list : list.filter((d) => d.classCode === filter);
  }, [order, filter, allDrugs]);

  const total = filtered.length;
  const current: Drug | undefined = filtered[index] || filtered[0];
  const knownCount = filtered.filter((d) => known[d.id]).length;
  const hasCards = Boolean(current);
  const cardNumber = total ? index + 1 : 0;

  const applyFilter = (nextFilter: Filter) => {
    setFilter(nextFilter);
    setIndex(0);
    setFlipped(false);
  };

  const next = () => {
    if (!total) return;
    setDirection('next');
    setFlipped(false);
    setIndex((i) => (i + 1) % total);
  };

  const prev = () => {
    if (!total) return;
    setDirection('prev');
    setFlipped(false);
    setIndex((i) => (i - 1 + total) % total);
  };

  const onShuffle = () => {
    setDirection('next');
    setFlipped(false);
    setOrder(shuffleArr(order));
    setIndex(0);
  };

  const onReset = () => {
    setFlipped(false);
    setOrder(allDrugs.map((d) => d.id));
    setKnown({});
    setIndex(0);
  };

  const markKnown = (val: boolean) => {
    if (!current) return;
    setKnown((k) => ({ ...k, [current.id]: val }));
    next();
  };

  // Touch swipe
  const touchStartX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current == null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(dx) > 60) {
      if (dx < 0) next();
      else prev();
    }
    touchStartX.current = null;
  };

  // Keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') next();
      else if (e.key === 'ArrowLeft') prev();
      else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        setFlipped((f) => !f);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  return (
    <div className="min-h-[100dvh] bg-background text-foreground flex flex-col">
      {/* Header */}
      <header className="px-5 pt-6 pb-3 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <div className="h-9 w-9 shrink-0 rounded-xl bg-gradient-to-br from-sky-400 to-fuchsia-500 grid place-items-center shadow-lg shadow-sky-500/20">
            <HeartPulse className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="text-base font-semibold leading-none">MetaDose</h1>
            <p className="text-[11px] text-muted-foreground mt-1 truncate">
              {'Vaughan-Williams \u00b7 Anti-dysrhythmics'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {current && (
            <Link href={`/edit/${current.id}`}>
              <Button
                variant="ghost"
                size="icon"
                className="h-9 w-9 rounded-full"
                aria-label="Edit card"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            </Link>
          )}
          <Button
            variant="ghost"
            size="icon"
            onClick={onShuffle}
            disabled={!hasCards}
            className="h-9 w-9 rounded-full"
            aria-label="Shuffle"
          >
            <Shuffle className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={onReset}
            disabled={!hasCards}
            className="h-9 w-9 rounded-full"
            aria-label="Reset"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
          <Link href="/add">
            <Button
              size="sm"
              className="h-9 px-3 rounded-full bg-primary text-primary-foreground hover:bg-primary/90 ml-1"
              aria-label="Add new drug"
            >
              <Plus className="h-4 w-4 mr-1" />
              Add
            </Button>
          </Link>
        </div>
      </header>

      {/* Class chips */}
      <div className="px-5">
        <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1 no-scrollbar">
          {CLASS_FILTERS.map((c) => {
            const active = filter === c.code;
            return (
              <button
                key={c.code}
                onClick={() => applyFilter(c.code as Filter)}
                className={cn(
                  'shrink-0 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all',
                  active
                    ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/30'
                    : 'bg-secondary/50 text-muted-foreground border-border hover:text-foreground',
                )}
              >
                {c.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Progress */}
      <div className="px-5 mt-2 mb-3">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1.5">
          <span>
            Card{' '}
            <span className="text-foreground font-semibold">{cardNumber}</span>{' '}
            / {total}
          </span>
          <span>
            Known:{' '}
            <span className="text-foreground font-semibold">{knownCount}</span>{' '}
            / {total}
          </span>
        </div>
        <Progress
          value={total ? ((index + 1) / total) * 100 : 0}
          className="h-1.5"
        />
      </div>

      {/* Card area */}
      <main
        className="flex-1 px-5 pb-4 flex items-center justify-center"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        <div className="w-full max-w-md perspective">
          {isLoading && (
            <div className="w-full aspect-[3/4] rounded-[2rem] border border-border/60 bg-card/60 grid place-items-center text-sm text-muted-foreground">
              Loading drugs...
            </div>
          )}

          {!isLoading && loadError && (
            <div className="w-full aspect-[3/4] rounded-[2rem] border border-rose-500/40 bg-rose-500/10 grid place-items-center text-center px-6">
              <p className="text-sm text-rose-200">{loadError}</p>
            </div>
          )}

          {!isLoading && !loadError && !hasCards && (
            <div className="w-full aspect-[3/4] rounded-[2rem] border border-border/60 bg-card/60 grid place-items-center text-center px-6">
              <p className="text-sm text-muted-foreground">
                No drugs found. Add one to get started.
              </p>
            </div>
          )}

          {hasCards && current && (
            <div
              key={current.id}
              className={cn(
                'w-full',
                direction === 'next'
                  ? 'animate-card-next'
                  : 'animate-card-prev',
              )}
            >
              <div
                className={cn(
                  'relative w-full aspect-[3/4] preserve-3d flip-transition cursor-pointer no-select',
                  flipped && 'rotate-y-180',
                )}
                onClick={() => setFlipped((f) => !f)}
              >
                {/* FRONT */}
                <div className="absolute inset-0 backface-hidden rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl bg-card">
                  {current.image && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      key={current.id}
                      src={current.image}
                      alt={current.hint}
                      className="absolute inset-0 h-full w-full object-cover"
                      draggable={false}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/10 to-black/85" />
                  <div
                    className="absolute inset-0 opacity-70"
                    style={{
                      background: `radial-gradient(120% 80% at 50% 110%, ${current.color}55 0%, transparent 60%)`,
                    }}
                  />
                  <div className="relative h-full w-full flex flex-col p-6">
                    <div className="flex items-center justify-between">
                      <Badge
                        variant="secondary"
                        className="bg-black/40 text-white border-white/20 backdrop-blur-md"
                      >
                        {current.className}
                      </Badge>
                      <Badge className="bg-black/40 text-white/90 border-white/15 backdrop-blur-md">
                        <Sparkles className="h-3 w-3 mr-1" /> Mnemonic
                      </Badge>
                    </div>

                    <div className="flex-1" />

                    <div className="text-left">
                      <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.85)]">
                        {current.hint}
                      </p>
                      {current.sub && (
                        <p className="text-sm text-white/85 mt-2 drop-shadow-[0_1px_6px_rgba(0,0,0,0.8)]">
                          {current.sub}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 text-center text-[11px] text-white/70 tracking-[0.2em] uppercase">
                      Tap to reveal drug {'\u2192'}
                    </div>
                  </div>
                </div>

                {/* BACK */}
                <div className="absolute inset-0 rotate-y-180 backface-hidden rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800">
                  <div
                    className="absolute -top-24 -right-24 h-72 w-72 rounded-full opacity-30 blur-3xl"
                    style={{ background: current.color }}
                  />
                  <div
                    className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full opacity-20 blur-3xl"
                    style={{ background: current.color }}
                  />
                  <div className="relative h-full w-full flex flex-col p-7">
                    <div className="flex items-center justify-between">
                      <Badge
                        style={{
                          backgroundColor: current.color + '22',
                          color: current.color,
                          borderColor: current.color + '55',
                        }}
                        className="border"
                      >
                        {current.fullClass}
                      </Badge>
                      {known[current.id] && (
                        <Badge className="bg-emerald-500/20 text-emerald-300 border-emerald-500/40">
                          <Check className="h-3 w-3 mr-1" /> Known
                        </Badge>
                      )}
                      {!known[current.id] && (
                        <Badge className="bg-rose-500/20 text-rose-300 border-rose-500/40">
                          <X className="h-3 w-3 mr-1" /> Review
                        </Badge>
                      )}
                    </div>

                    <div className="flex-1 flex flex-col items-center justify-center text-center">
                      <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-3">
                        The Drug
                      </p>
                      <h2
                        className="text-5xl sm:text-6xl font-extrabold tracking-tight"
                        style={{ color: current.color }}
                      >
                        {current.name}
                      </h2>
                      {current.moa && (
                        <div className="mt-8 max-w-xs">
                          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-2">
                            Mechanism
                          </p>
                          <p className="text-sm text-foreground/90 leading-relaxed">
                            {current.moa}
                          </p>
                        </div>
                      )}
                      {(current.cue || current.sub) && (
                        <div className="mt-6 max-w-xs">
                          <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-1">
                            Memory cue
                          </p>
                          <p className="text-sm text-foreground/80 italic">
                            {'\u201C'}
                            {current.cue || current.hint}
                            {'\u201D'}
                            {current.sub
                              ? ` \u2014 ${current.sub.toLowerCase()}`
                              : ''}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="text-center text-[11px] text-muted-foreground tracking-wide uppercase">
                      Tap to flip back
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Bottom controls */}
      <footer className="px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-2">
        <div className="grid grid-cols-4 gap-2 max-w-md mx-auto">
          <Button
            variant="secondary"
            size="lg"
            onClick={prev}
            disabled={!hasCards}
            className="h-12 rounded-2xl"
            aria-label="Previous"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button
            onClick={() => markKnown(false)}
            size="lg"
            variant="outline"
            disabled={!hasCards}
            className="h-12 rounded-2xl border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300"
          >
            <X className="h-5 w-5" />
          </Button>
          <Button
            onClick={() => markKnown(true)}
            size="lg"
            variant="outline"
            disabled={!hasCards}
            className="h-12 rounded-2xl border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300"
          >
            <Check className="h-5 w-5" />
          </Button>
          <Button
            size="lg"
            onClick={next}
            disabled={!hasCards}
            className="h-12 rounded-2xl bg-primary text-primary-foreground hover:bg-primary/90"
            aria-label="Next"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
        <p className="text-center text-[10.5px] text-muted-foreground mt-3">
          {
            'Tap card to flip \u00b7 Swipe left/right to navigate \u00b7 \u2190/\u2192 keys also work'
          }
        </p>
      </footer>
    </div>
  );
}
