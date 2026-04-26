'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@/components/ui/button';

import DrugForm from '@/components/shared/DrugForm';

import { DRUG_CLASS_OPTIONS } from '@/data/drugs';

import type { ClassCode, Drug, DrugFormState } from '@/types/drugs';

const initialForm: DrugFormState = {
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

  const [form, setForm] = useState<DrugFormState>(initialForm);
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
        const res = await fetch(`/api/drugs/${encodeURIComponent(id)}`);
        if (!res.ok) {
          setError(`Failed to load drug (${res.status})`);
          return;
        }

        const data = (await res.json()) as { drug?: Drug };
        if (aborted) return;
        const drug = data.drug;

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

  const selectedClass =
    DRUG_CLASS_OPTIONS.find((option) => option.code === form.classCode) ||
    DRUG_CLASS_OPTIONS[0];
  const color = selectedClass.color;

  const updateField = (key: keyof DrugFormState, value: string) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const updateClassCode = (classCode: ClassCode) => {
    setForm((current) => ({ ...current, classCode }));
  };

  const isValid = Boolean(
    form.name.trim() && form.classCode && form.image.trim() && form.hint.trim(),
  );

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (!isValid) {
      setError('Please fill in name, class, image URL, and front hint.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/drugs/${encodeURIComponent(id)}`, {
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
          <p className="text-[11px] text-muted-foreground mt-1">
            Update your flashcard
          </p>
        </div>
        <div className="w-9" />
      </header>

      <DrugForm
        form={form}
        loading={loading}
        submitting={submitting}
        isValid={isValid}
        error={error}
        success={success}
        successMessage="Saved! Redirecting to your deck..."
        submitLabel="Save changes"
        onSubmit={handleSubmit}
        onFieldChange={updateField}
        onClassCodeChange={updateClassCode}
      />
    </div>
  );
}
