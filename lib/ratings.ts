import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { supabase } from './supabase';

// Story ratings. Saved to Supabase (rate_story / story_rating_summary in
// supabase/migrations/0003_story_ratings.sql). If the database can't be reached, the
// rating is kept on this device and counted in the averages shown here, so the widget
// always works.

export const REACTION_TAGS = ['Eye-Opening', 'Relatable', 'Well-Researched', 'Nostalgic'] as const;

export type Verdict = 'mistik' | 'logik';

export type MyRating = {
  stars: number;
  verdict: Verdict | null;
  tags: string[];
  comment: string;
  /** false when only saved on this device. */
  synced: boolean;
};

export type Summary = { avg: number; votes: number; logik: number; mistik: number; tags: Record<string, number> };

const DEVICE_KEY = 'inkspire.deviceId';
const MINE_KEY = 'inkspire.myRatings';

let deviceIdCache: string | null = null;
async function deviceId() {
  if (deviceIdCache) return deviceIdCache;
  let id = await AsyncStorage.getItem(DEVICE_KEY);
  if (!id) {
    id = `dev-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    await AsyncStorage.setItem(DEVICE_KEY, id);
  }
  deviceIdCache = id;
  return id;
}

async function loadMine(): Promise<Record<string, MyRating>> {
  try {
    return JSON.parse((await AsyncStorage.getItem(MINE_KEY)) ?? '{}');
  } catch {
    return {};
  }
}

async function saveMine(all: Record<string, MyRating>) {
  await AsyncStorage.setItem(MINE_KEY, JSON.stringify(all));
}

/** Saves (or changes) this reader's rating. Returns true if it reached the database. */
export async function rateStory(storyId: string, r: Omit<MyRating, 'synced'>): Promise<boolean> {
  let synced = false;
  try {
    const { error } = await supabase.rpc('rate_story', {
      p_story_id: storyId,
      p_device_id: await deviceId(),
      p_stars: r.stars,
      p_verdict: r.verdict,
      p_tags: r.tags,
      p_comment: r.comment,
    });
    synced = !error;
  } catch {
    synced = false;
  }
  const all = await loadMine();
  all[storyId] = { ...r, synced };
  await saveMine(all);
  notify();
  return synced;
}

type Row = { story_id: string; avg_stars: number | string; votes: number; logik: number; mistik: number; tags: Record<string, number> };

/** Averages for every story, plus this device's own ratings. Re-loads after any new rating. */
export function useRatings() {
  const [summaries, setSummaries] = useState<Record<string, Summary>>({});
  const [mine, setMine] = useState<Record<string, MyRating>>({});
  const [online, setOnline] = useState(true);

  const load = useCallback(async () => {
    const my = await loadMine();
    const out: Record<string, Summary> = {};
    let ok = true;
    try {
      const { data, error } = await supabase.rpc('story_rating_summary');
      if (error) throw error;
      for (const r of (data ?? []) as Row[])
        out[r.story_id] = { avg: Number(r.avg_stars), votes: Number(r.votes), logik: Number(r.logik), mistik: Number(r.mistik), tags: r.tags ?? {} };
    } catch {
      ok = false;
    }
    // Count ratings that only live on this device.
    for (const [id, r] of Object.entries(my)) {
      if (r.synced && ok) continue;
      const s = out[id] ?? { avg: 0, votes: 0, logik: 0, mistik: 0, tags: {} };
      const votes = s.votes + 1;
      out[id] = {
        avg: (s.avg * s.votes + r.stars) / votes,
        votes,
        logik: s.logik + (r.verdict === 'logik' ? 1 : 0),
        mistik: s.mistik + (r.verdict === 'mistik' ? 1 : 0),
        tags: r.tags.reduce((t, k) => ({ ...t, [k]: (t[k] ?? 0) + 1 }), { ...s.tags }),
      };
    }
    setSummaries(out);
    setMine(my);
    setOnline(ok);
  }, []);

  useEffect(() => {
    load();
    listeners.add(load);
    return () => {
      listeners.delete(load);
    };
  }, [load]);

  return { summaries, mine, online, reload: load };
}

/** Overall average across a set of stories (for the issue overview). */
export function issueSummary(summaries: Record<string, Summary>, storyIds: string[]) {
  let votes = 0;
  let total = 0;
  for (const id of storyIds) {
    const s = summaries[id];
    if (!s) continue;
    votes += s.votes;
    total += s.avg * s.votes;
  }
  return { votes, avg: votes ? total / votes : 0 };
}

const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((l) => l());
}

// ── Quiz results (kept on this device, ready for a future reader streak / badge in Me) ──

const QUIZ_KEY = 'inkspire.quizScores';

export async function saveQuizScore(storyId: string, score: number, total: number) {
  let all: Record<string, { best: number; total: number; at: string }> = {};
  try {
    all = JSON.parse((await AsyncStorage.getItem(QUIZ_KEY)) ?? '{}');
  } catch {}
  const prev = all[storyId]?.best ?? 0;
  all[storyId] = { best: Math.max(prev, score), total, at: new Date().toISOString() };
  await AsyncStorage.setItem(QUIZ_KEY, JSON.stringify(all));
}
