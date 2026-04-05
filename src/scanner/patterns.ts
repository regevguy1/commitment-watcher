/**
 * Commitment extraction patterns.
 *
 * These regex patterns detect when an agent makes a commitment in text.
 * Each pattern maps to a default verification type and deadline.
 */

import type { CommitmentPattern } from '../types.js';

/**
 * Core patterns that indicate the agent committed to doing something.
 * Ordered by specificity — more specific patterns first.
 */
export const COMMITMENT_PATTERNS: CommitmentPattern[] = [
  // === IMMEDIATE: "doing it right now" ===
  {
    pattern: /\b(?:fixing|doing|running|posting|sending|building|creating|updating|deploying)\s+(?:it\s+)?(?:right\s+)?now\b/i,
    defaultVerificationType: 'immediate',
    defaultDeadlineMinutes: 30,
    tags: ['immediate-action'],
  },
  {
    pattern: /\b(?:on it|starting now|let me (?:do|fix|run|post|build|create|handle))\b/i,
    defaultVerificationType: 'immediate',
    defaultDeadlineMinutes: 30,
    tags: ['immediate-action'],
  },

  // === IMMEDIATE: "will do soon" ===
  {
    pattern: /\b(?:i'll|I will|going to|gonna)\s+(?:do|fix|run|post|send|build|create|update|deploy|check|handle|write|push|add|set up|queue)\b/i,
    defaultVerificationType: 'immediate',
    defaultDeadlineMinutes: 120,
    tags: ['promised-action'],
  },
  {
    pattern: /\bqueuing\s+(?:for|at)\s+\d/i,
    defaultVerificationType: 'immediate',
    defaultDeadlineMinutes: 60,
    tags: ['queued-content'],
  },

  // === PROGRESSIVE: time-bound goals ===
  {
    pattern: /\b(?:reach|hit|get to|grow to)\s+\d+\s+(?:by|before|this week|this month|end of)\b/i,
    defaultVerificationType: 'progressive',
    defaultDeadlineMinutes: 7 * 24 * 60, // 1 week default
    tags: ['growth-target'],
  },
  {
    pattern: /\b(?:target|goal)(?:\s+(?:is|of))?\s*:?\s*\d+/i,
    defaultVerificationType: 'progressive',
    defaultDeadlineMinutes: 7 * 24 * 60,
    tags: ['growth-target'],
  },
  {
    pattern: /\b\d+\s*(?:\/|out of|of)\s*\d+\s*(?:target|goal)/i,
    defaultVerificationType: 'progressive',
    defaultDeadlineMinutes: 7 * 24 * 60,
    tags: ['growth-target'],
  },

  // === STRUCTURAL: "need to set up / create mechanism" ===
  {
    pattern: /\b(?:need to|should|must)\s+(?:create|build|set up|configure|add)\s+(?:a\s+)?(?:cron|script|automation|pipeline|workflow)\b/i,
    defaultVerificationType: 'structural',
    defaultDeadlineMinutes: 24 * 60, // 1 day
    tags: ['infrastructure'],
  },
  {
    pattern: /\b(?:updating|modifying|fixing)\s+(?:the\s+)?(?:cron|script|config|pipeline|HEARTBEAT)\b/i,
    defaultVerificationType: 'structural',
    defaultDeadlineMinutes: 60,
    tags: ['infrastructure'],
  },

  // === IMMEDIATE: scheduled content ===
  {
    pattern: /\b(?:scheduled|queued)\s+(?:for|at)\s+\d{1,2}(?::\d{2})?\s*(?:AM|PM|am|pm)?\s*(?:Israel|ET|UTC|EST|IST)?\b/i,
    defaultVerificationType: 'immediate',
    defaultDeadlineMinutes: 24 * 60,
    tags: ['scheduled-content'],
  },

  // === Catch-all: "tomorrow" / "by end of day" ===
  {
    pattern: /\btomorrow\s+(?:i'll|I will|going to|I)\b/i,
    defaultVerificationType: 'immediate',
    defaultDeadlineMinutes: 24 * 60,
    tags: ['tomorrow'],
  },
  {
    pattern: /\b(?:by|before)\s+(?:end of day|EOD|tonight|this evening)\b/i,
    defaultVerificationType: 'immediate',
    defaultDeadlineMinutes: 8 * 60,
    tags: ['today'],
  },
];

/**
 * Patterns that indicate a commitment is being fulfilled (for verification).
 */
export const COMPLETION_PATTERNS = [
  /\b(?:done|completed|finished|posted|sent|deployed|fixed|created|built|shipped)\b.*✅/i,
  /✅.*\b(?:done|completed|finished|posted|sent|deployed|fixed|created|built|shipped)\b/i,
  /\bDONE\b/,
  /\bstatus:\s*(?:done|complete|shipped)/i,
];

/**
 * Patterns to EXCLUDE — these look like commitments but aren't.
 * (Reporting on past actions, quoting others, hypotheticals)
 */
export const EXCLUSION_PATTERNS = [
  /\b(?:yesterday|last week|previously)\s+(?:I|we)\s+(?:did|fixed|posted|sent)\b/i,
  /\b(?:if|when|hypothetically|in theory)\b/i,
  /\b(?:someone|they|he|she)\s+(?:should|will|needs to)\b/i,
  /\bwhat was (?:posted|done|sent)\b/i,
];

/**
 * Extract commitment candidates from a block of text.
 * Returns the matched patterns and surrounding context.
 */
export function extractCommitmentCandidates(
  text: string,
): Array<{
  matchedText: string;
  pattern: CommitmentPattern;
  context: string;
}> {
  const results: Array<{
    matchedText: string;
    pattern: CommitmentPattern;
    context: string;
  }> = [];

  // Check exclusions first
  for (const exclusion of EXCLUSION_PATTERNS) {
    if (exclusion.test(text)) {
      // Don't exclude the whole text — just skip sentences matching exclusions
    }
  }

  // Split into sentences for better context
  const sentences = text.split(/[.!?\n]+/).filter((s) => s.trim().length > 10);

  for (const sentence of sentences) {
    // Skip excluded sentences
    const isExcluded = EXCLUSION_PATTERNS.some((p) => p.test(sentence));
    if (isExcluded) continue;

    for (const pattern of COMMITMENT_PATTERNS) {
      const match = sentence.match(pattern.pattern);
      if (match) {
        results.push({
          matchedText: match[0],
          pattern,
          context: sentence.trim(),
        });
        break; // One pattern per sentence
      }
    }
  }

  return results;
}
