/**
 * Commitment Watcher — main entry point.
 *
 * This module exports everything needed to set up the commitment watcher
 * as an OpenClaw cron job or standalone scanner.
 */

export { COMMITMENT_PATTERNS, COMPLETION_PATTERNS, EXCLUSION_PATTERNS, extractCommitmentCandidates } from './scanner/patterns.js';
export { generateScanPrompt, generateEmptyCommitmentsFile } from './scanner/scanner.js';
export { DEFAULT_CONFIG } from './config/defaults.js';
export type {
  Commitment,
  CommitmentStatus,
  CommitmentPattern,
  VerificationType,
  VerificationConfig,
  ImmediateVerification,
  ProgressiveVerification,
  StructuralVerification,
  VerificationResult,
  ScannerConfig,
  SourceType,
  StatusChange,
} from './types.js';
