import { useState, useCallback, useRef } from 'react';
import type { BirthFormState } from './types';

const STORAGE_KEY = 'ziwei_history';
const MAX_ENTRIES = 12;

export interface HistoryEntry {
  id: string;
  label: string;
  form: BirthFormState;
  savedAt: number;
}

export function upsertHistoryEntry(prev: HistoryEntry[], form: BirthFormState): HistoryEntry[] {
  const label = [
    form.name,
    `${form.year}年${form.month}月${form.day}日`,
    form.city || form.province || '',
    form.gender === 'male' ? '男' : '女',
  ].filter(Boolean).join(' · ');

  const entry: HistoryEntry = {
    id: Date.now().toString(),
    label,
    form,
    savedAt: Date.now(),
  };

  const deduped = prev.filter(e =>
    !(e.form.year === form.year &&
      e.form.month === form.month &&
      e.form.day === form.day &&
      e.form.gender === form.gender &&
      e.form.clockHour === form.clockHour &&
      e.form.clockMinute === form.clockMinute)
  );
  return [entry, ...deduped].slice(0, MAX_ENTRIES);
}

export function useHistory() {
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as HistoryEntry[]) : [];
    } catch {
      return [];
    }
  });
  const historyRef = useRef<HistoryEntry[]>(history);

  const commit = useCallback((updated: HistoryEntry[]) => {
    historyRef.current = updated;
    setHistory(updated);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(updated)); } catch {}
    return updated;
  }, []);

  const save = useCallback((form: BirthFormState) => {
    const updated = upsertHistoryEntry(historyRef.current, form);
    return commit(updated);
  }, [commit]);

  const remove = useCallback((id: string) => {
    const updated = historyRef.current.filter(e => e.id !== id);
    return commit(updated);
  }, [commit]);

  const clear = useCallback(() => {
    historyRef.current = [];
    setHistory([]);
    try { localStorage.removeItem(STORAGE_KEY); } catch {}
    return [] as HistoryEntry[];
  }, []);

  const replaceAll = useCallback((entries: HistoryEntry[]) => {
    return commit(entries.slice(0, MAX_ENTRIES));
  }, [commit]);

  return { history, save, remove, clear, replaceAll };
}
