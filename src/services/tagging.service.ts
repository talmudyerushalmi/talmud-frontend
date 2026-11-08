import axiosInstance from './api';
import rabbiesJson from '../assets/rabbies2.json';

// ─── Data model interfaces ───

export interface CategoryConnection {
  type: 'subline' | 'external';
  sublineIndex?: number;
  text?: string;
}

export interface SublineCategory {
  categoryId: string;
  connections: CategoryConnection[];
  /** Present only for AI-suggested tags awaiting review. Absent = approved/regular. */
  status?: 'pending';
  /** AI-provided rationale, shown while pending and kept after approval. */
  reason?: string;
}

export interface RabbiAlternative {
  rabbiId: string;
  rabbiName: string;
}

export interface RabbiMention {
  rabbiId: string;
  rabbiName: string;
  startIndex: number;
  endIndex: number;
  text: string;
  doubt?: boolean;
  alternatives?: RabbiAlternative[];
}

export interface SublineComment {
  text: string;
  author: string;
  timestamp: string;
}

export interface TaggingSubline {
  index: number;
  text: string;
  lineNumber: string;
  /** Name of the sugya this subline belongs to ('' for the anonymous intro block). */
  sugiaName?: string;
  categories: SublineCategory[];
  rabbiMentions: RabbiMention[];
  comments: SublineComment[];
}

// ─── AI tagging (results-file upload) ───

/**
 * Shape of the local AI results JSON file the editor uploads per sugya.
 *
 * Produced by the external AI tagging pipeline (currently "v6"). Each file
 * covers ONE sugya and lists per-subline category suggestions with optional
 * cross-references ("connections") to other sublines or external sources.
 */
export interface AiTaggingFile {
  /** Human-readable sugya name — displayed in the editor; not used for lookup. */
  sugyaName?: string;
  annotations: AiTaggingFileAnnotation[];
}

export interface AiTaggingFileAnnotation {
  /** Global `SubLine.index` the suggestion applies to. */
  sublineIndex: number;
  /** Raw subline text — informational only, we don't persist it. */
  text?: string;
  categories: AiTaggingFileCategory[];
}

export interface AiTaggingFileCategory {
  /** Category id (e.g. `role_2`). Source of truth — `label` is ignored. */
  id: string;
  /** Hebrew label from the AI output. Not used — we resolve from `TAGGING_CATEGORIES`. */
  label?: string;
  /** AI rationale, surfaced to the editor during review. */
  reason?: string;
  /** Cross-references the AI drew between this subline and others. */
  connections?: AiTaggingFileConnection[];
}

export interface AiTaggingFileConnection {
  type: 'subline' | 'external';
  sublineIndex?: number;
  text?: string;
}

/** Normalized AI suggestions for one subline, sent to the apply endpoint. */
export interface AiSublineSuggestion {
  sublineIndex: number;
  categories: {
    categoryId: string;
    reason?: string;
    connections?: CategoryConnection[];
  }[];
}

export type ResolveAiAction =
  | 'approveCategory'
  | 'dismissCategory'
  | 'approveAll'
  | 'dismissAll';

export interface Rabbi {
  id: string;
  title: string | null;
  sortname: string;
  fullname: string | null;
  type: string;
  generation: string | null;
  location: string | null;
  city: string | null;
  displayName: string;
  fullnameVariants: string[];
}

export interface UpdateSublineTagsDto {
  categories?: SublineCategory[];
  rabbiMentions?: RabbiMention[];
  comments?: SublineComment[];
}

export const TAGGING_CATEGORIES = [
  { id: 'role_1', label: 'משנה', labelEn: 'Mishna', color: '#e53935' },
  { id: 'role_2', label: 'היגד', labelEn: 'Statement', color: '#8e24aa' },
  { id: 'role_3', label: 'ראיה', labelEn: 'Proof', color: '#1e88e5' },
  { id: 'role_4', label: 'פירוש', labelEn: 'Commentary', color: '#43a047' },
  { id: 'role_5', label: 'סיוע', labelEn: 'Support', color: '#00897b' },
  { id: 'role_6', label: 'שאלה', labelEn: 'Question', color: '#fb8c00' },
  { id: 'role_7', label: 'תשובה', labelEn: 'Answer', color: '#3949ab' },
  { id: 'role_8', label: 'קושיה', labelEn: 'Objection', color: '#d81b60' },
  { id: 'role_9', label: 'תירוץ', labelEn: 'Resolution', color: '#039be5' },
  { id: 'role_10', label: 'פסיקה', labelEn: 'Ruling', color: '#7cb342' },
  { id: 'role_11', label: 'דחייה', labelEn: 'Rejection', color: '#c62828' },
  { id: 'role_12', label: 'הערה', labelEn: 'Note', color: '#6d4c41' },
  { id: 'role_13', label: 'הדגמה', labelEn: 'Illustration', color: '#00acc1' },
  { id: 'role_14', label: 'מעשה', labelEn: 'Narrative', color: '#f4511e' },
  { id: 'role_15', label: 'סיכום', labelEn: 'Summary', color: '#546e7a' },
  { id: 'role_16', label: 'התאמה', labelEn: 'Adaptation', color: '#ab47bc' },
  { id: 'role_17', label: 'הגהה', labelEn: 'Emendation', color: '#5c6bc0' },
  { id: 'role_18', label: 'המשך', labelEn: 'Continuation', color: '#26a69a' },
  { id: 'role_19', label: 'הצעה', labelEn: 'Proposal', color: '#9e9d24' },
  { id: 'role_20', label: 'היסק או הסבר', labelEn: 'Inference or Explanation', color: '#7e57c2' },
  { id: 'role_28', label: 'שונות', labelEn: 'Miscellaneous', color: '#78909c' },
];

export const CONTINUATION_CATEGORY_ID = 'role_18';

export interface ContinuationBundleInfo {
  sourceIndex: number;
  sourceCategoryId: string;
  sourceColor: string;
}

export interface ContinuationBundle {
  sourceIndex: number;
  members: number[];
  sourceCategoryId: string;
  sourceColor: string;
  label: string;
  labelEn: string;
}

/**
 * Computes "continuation bundles" for sublines tagged with המשך without explicit connections.
 * Each such subline bundles back to the closest previous subline that has a non-המשך category.
 * The chain breaks if any in-between subline has no categories at all.
 *
 * Returns a Map keyed by subline index (both source and continuation members)
 * mapping to bundle info.
 */
export function computeContinuationBundles(taggingData: TaggingSubline[]): Map<number, ContinuationBundleInfo> {
  const sorted = [...taggingData].sort((a, b) => a.index - b.index);
  const byIndex = new Map<number, TaggingSubline>();
  sorted.forEach(t => byIndex.set(t.index, t));

  const result = new Map<number, ContinuationBundleInfo>();

  for (const t of sorted) {
    const continuation = t.categories.find(c => c.categoryId === CONTINUATION_CATEGORY_ID);
    if (!continuation) continue;
    if (continuation.connections && continuation.connections.length > 0) continue;
    if (t.categories.some(c => c.categoryId !== CONTINUATION_CATEGORY_ID)) continue;

    let sourceIndex: number | null = null;
    let sourceCategoryId: string | null = null;
    let cursor = t.index - 1;
    while (cursor >= 0) {
      const prev = byIndex.get(cursor);
      if (!prev || prev.categories.length === 0) break;
      const otherCat = prev.categories.find(c => c.categoryId !== CONTINUATION_CATEGORY_ID);
      if (otherCat) {
        sourceIndex = prev.index;
        sourceCategoryId = otherCat.categoryId;
        break;
      }
      const prevContinuation = prev.categories.find(c => c.categoryId === CONTINUATION_CATEGORY_ID);
      if (prevContinuation && (!prevContinuation.connections || prevContinuation.connections.length === 0)) {
        cursor--;
        continue;
      }
      break;
    }

    if (sourceIndex === null || sourceCategoryId === null) continue;
    const catDef = TAGGING_CATEGORIES.find(c => c.id === sourceCategoryId);
    if (!catDef) continue;

    const info: ContinuationBundleInfo = { sourceIndex, sourceCategoryId, sourceColor: catDef.color };
    result.set(t.index, info);
    if (!result.has(sourceIndex)) {
      result.set(sourceIndex, info);
    }
  }

  return result;
}

/**
 * Builds the list of continuation bundles (one entry per source subline).
 * Each bundle includes the source and all continuation members in ascending order.
 */
export function getContinuationBundlesList(taggingData: TaggingSubline[]): ContinuationBundle[] {
  const map = computeContinuationBundles(taggingData);
  const bySource = new Map<number, ContinuationBundle>();
  for (const [sublineIdx, info] of map.entries()) {
    let bundle = bySource.get(info.sourceIndex);
    if (!bundle) {
      const catDef = TAGGING_CATEGORIES.find(c => c.id === info.sourceCategoryId);
      bundle = {
        sourceIndex: info.sourceIndex,
        members: [],
        sourceCategoryId: info.sourceCategoryId,
        sourceColor: info.sourceColor,
        label: catDef?.label || '',
        labelEn: catDef?.labelEn || '',
      };
      bySource.set(info.sourceIndex, bundle);
    }
    if (!bundle.members.includes(sublineIdx)) bundle.members.push(sublineIdx);
  }
  for (const bundle of bySource.values()) {
    bundle.members.sort((a, b) => a - b);
  }
  return Array.from(bySource.values());
}

// ─── Rabbies data ───

const rabbiesData = rabbiesJson as unknown as Record<string, {
  title: string | null;
  sortname: string;
  fullname: string | null;
  type: string;
  generation: string | null;
  location: string | null;
  city: string | null;
}>;

function parseFullnameVariants(fullname: string | null): string[] {
  if (!fullname) return [];
  return fullname.split('/').map(s => s.trim()).filter(s => s.length > 0);
}

export const ALL_RABBIES: Rabbi[] = Object.entries(rabbiesData).map(([id, r]) => ({
  id,
  title: r.title,
  sortname: r.sortname,
  fullname: r.fullname,
  type: r.type,
  generation: r.generation,
  location: r.location,
  city: r.city,
  displayName: r.title ? `${r.title} ${r.sortname}` : r.sortname,
  fullnameVariants: parseFullnameVariants(r.fullname),
}));

// ─── Hebrew-aware matching ───

const TITLE_ABBREVIATIONS: [RegExp, string][] = [
  [/^ר׳\s*/g, 'רבי '],
  [/^ר'\s*/g, 'רבי '],
  [/^ר"\s*/g, 'רבי '],
  [/\bר׳\s*/g, 'רבי '],
  [/\bר'\s*/g, 'רבי '],
  [/\bר"\s*/g, 'רבי '],
];

function normalizeHebrew(text: string): string {
  let normalized = text.trim();
  for (const [pattern, replacement] of TITLE_ABBREVIATIONS) {
    normalized = normalized.replace(pattern, replacement);
  }
  normalized = normalized.replace(/\s*\[.*?\]\s*/g, ' ');
  normalized = normalized.replace(/\s+/g, ' ').trim();
  return normalized;
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function scoreRabbi(query: string, rabbi: Rabbi): number {
  const normalizedQuery = normalizeHebrew(query);
  if (!normalizedQuery) return 0;

  const normalizedDisplay = normalizeHebrew(rabbi.displayName);
  const normalizedSort = normalizeHebrew(rabbi.sortname);
  const normalizedVariants = rabbi.fullnameVariants.map(normalizeHebrew);

  let bestScore = 0;

  const candidates = [normalizedDisplay, normalizedSort, ...normalizedVariants];

  for (const candidate of candidates) {
    let score = 0;

    if (candidate === normalizedQuery) {
      score = 1000;
    } else if (candidate.startsWith(normalizedQuery)) {
      score = 900;
    } else if (normalizedQuery.includes(candidate) && candidate.length > 1) {
      score = 800;
    } else if (candidate.includes(normalizedQuery)) {
      score = 700;
    } else {
      const queryWords = normalizedQuery.split(' ').filter(w => w.length > 0);
      const candidateWords = candidate.split(' ').filter(w => w.length > 0);
      let wordMatches = 0;
      for (const qw of queryWords) {
        if (candidateWords.some(cw => cw.includes(qw) || qw.includes(cw))) {
          wordMatches++;
        }
      }
      if (wordMatches > 0) {
        score = 300 + (wordMatches / queryWords.length) * 200;
      }
    }

    bestScore = Math.max(bestScore, score);
  }

  if (bestScore === 0) {
    const dist = levenshtein(normalizedQuery, normalizedSort);
    const maxLen = Math.max(normalizedQuery.length, normalizedSort.length);
    if (maxLen > 0) {
      const similarity = 1 - dist / maxLen;
      if (similarity >= 0.5) {
        bestScore = similarity * 200;
      }
    }

    for (const variant of normalizedVariants) {
      const vDist = levenshtein(normalizedQuery, variant);
      const vMax = Math.max(normalizedQuery.length, variant.length);
      if (vMax > 0) {
        const vSim = 1 - vDist / vMax;
        if (vSim >= 0.5) {
          bestScore = Math.max(bestScore, vSim * 200);
        }
      }
    }
  }

  return bestScore;
}

export function searchRabbies(query: string, limit: number = 10): Rabbi[] {
  if (!query.trim()) return [];
  const scored = ALL_RABBIES
    .map(r => ({ rabbi: r, score: scoreRabbi(query, r) }))
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score);
  if (limit <= 0) return scored.map(item => item.rabbi);
  return scored.slice(0, limit).map(item => item.rabbi);
}

// ─── API service ───

export const taggingService = {
  /**
   * `opts.compose` opts into halacha-override processing so the returned tagging data
   * lines up with the override-aware mishna view (see `MishnaPage`'s tagged mode). The
   * admin TaggingPage omits it and gets the raw source mishna's sublines with their
   * original indices — that's the layer it edits against.
   *
   * `opts.part` is honoured only with `compose=true` and only for split halachas.
   */
  getSublines: async (
    tractate: string,
    chapter: string,
    mishna: string,
    opts: { compose?: boolean; part?: number } = {},
  ): Promise<TaggingSubline[]> => {
    const params = new URLSearchParams();
    if (opts.compose) params.set('compose', 'true');
    if (opts.part !== undefined) params.set('part', String(opts.part));
    const qs = params.toString();
    const url = `/tagging/${tractate}/${chapter}/${mishna}/sublines${qs ? `?${qs}` : ''}`;
    const response = await axiosInstance.get(url);
    return response.data;
  },

  updateSublineTags: async (
    tractate: string,
    chapter: string,
    mishna: string,
    sublineIndex: number,
    dto: UpdateSublineTagsDto,
  ): Promise<void> => {
    await axiosInstance.put(`/tagging/${tractate}/${chapter}/${mishna}/sublines/${sublineIndex}`, dto);
  },

  /**
   * Applies a batch of AI suggestions (one sugya) as pending categories.
   * Returns the refreshed subline list for the whole halacha.
   */
  applyAiTags: async (
    tractate: string,
    chapter: string,
    mishna: string,
    sublines: AiSublineSuggestion[],
  ): Promise<{ applied: number; sublines: TaggingSubline[] }> => {
    const response = await axiosInstance.put(
      `/tagging/${tractate}/${chapter}/${mishna}/ai/apply`,
      { sublines },
    );
    return response.data;
  },

  /**
   * Approves/dismisses pending AI categories on a single subline. Returns the
   * subline's resulting categories so the caller can update local state.
   */
  resolveAiTags: async (
    tractate: string,
    chapter: string,
    mishna: string,
    sublineIndex: number,
    action: ResolveAiAction,
    categoryId?: string,
  ): Promise<{ index: number; categories: SublineCategory[] }> => {
    const response = await axiosInstance.put(
      `/tagging/${tractate}/${chapter}/${mishna}/sublines/${sublineIndex}/ai/resolve`,
      { action, categoryId },
    );
    return response.data.subline;
  },

  /** Loads the single global AI instruction document. */
  getAiInstructions: async (): Promise<{ content: string; updatedAt?: string }> => {
    const response = await axiosInstance.get('/tagging/ai/instructions');
    return response.data;
  },

  /** Persists the global AI instruction document (Editor-only). */
  saveAiInstructions: async (
    content: string,
  ): Promise<{ content: string; updatedAt: string }> => {
    const response = await axiosInstance.put('/tagging/ai/instructions', { content });
    return response.data;
  },
};
