/**
 * Core types for the Commitment Watcher plugin.
 */

/** How to verify a commitment was fulfilled */
export type VerificationType = 'immediate' | 'progressive' | 'structural';

/** Current status of a commitment */
export type CommitmentStatus =
  | 'pending'      // Extracted, not yet due
  | 'in_progress'  // Due window open, partial progress detected
  | 'done'         // Verified complete
  | 'missed'       // Deadline passed, not done
  | 'nudged'       // Agent was reminded
  | 'escalated'    // Sent to group/human
  | 'cancelled';   // Manually dismissed

/** Where the commitment was extracted from */
export type SourceType = 'wa_search' | 'memory_file' | 'cron_output' | 'manual';

/** A single extracted commitment */
export interface Commitment {
  /** Unique ID (auto-generated) */
  id: string;

  /** What was committed to — the raw text */
  rawText: string;

  /** Normalized description of the task */
  task: string;

  /** When the commitment was made */
  extractedAt: string; // ISO timestamp

  /** Where it was extracted from */
  source: SourceType;

  /** Source detail (message ID, file path, cron name) */
  sourceRef: string;

  /** Who made the commitment (agent name) */
  agent: string;

  /** When it should be done by */
  deadline: string; // ISO timestamp

  /** How to verify completion */
  verificationType: VerificationType;

  /** Verification config — depends on type */
  verification: VerificationConfig;

  /** Current status */
  status: CommitmentStatus;

  /** Status history */
  history: StatusChange[];

  /** Tags for categorization */
  tags: string[];
}

/** Verification configuration per type */
export type VerificationConfig =
  | ImmediateVerification
  | ProgressiveVerification
  | StructuralVerification;

export interface ImmediateVerification {
  type: 'immediate';
  /** What to check: 'tweet_exists', 'file_changed', 'cron_ran', 'message_sent', 'custom' */
  checkMethod: string;
  /** Parameters for the check (tweet ID, file path, cron name, etc.) */
  checkParams: Record<string, string>;
}

export interface ProgressiveVerification {
  type: 'progressive';
  /** Metric to track: 'following_count', 'karma', 'post_count', etc. */
  metric: string;
  /** Target value */
  target: number;
  /** Starting value when commitment was made */
  baseline: number;
  /** Current value (updated each check) */
  current: number;
  /** Daily snapshots for trajectory analysis */
  snapshots: Array<{ date: string; value: number }>;
  /** Minimum daily delta to be "on track" */
  minDailyDelta: number;
}

export interface StructuralVerification {
  type: 'structural';
  /** What mechanism should exist: 'cron', 'script', 'config_change' */
  mechanismType: string;
  /** How to check it exists/works */
  checkMethod: string;
  /** Parameters */
  checkParams: Record<string, string>;
}

export interface StatusChange {
  from: CommitmentStatus;
  to: CommitmentStatus;
  at: string; // ISO timestamp
  reason: string;
}

/** Scanner configuration */
export interface ScannerConfig {
  /** How often to scan (minutes) */
  scanIntervalMinutes: number;

  /** Source configurations */
  sources: {
    waSearch: {
      enabled: boolean;
      /** Agent's sender name in WA archive */
      senderName: string;
      /** Also scan inbound messages for assigned tasks */
      scanInbound: boolean;
      /** Sender names that can assign tasks */
      taskAssigners: string[];
    };
    memoryFiles: {
      enabled: boolean;
      /** Path to memory directory */
      path: string;
    };
    cronOutputs: {
      enabled: boolean;
      /** Cron names whose outputs contain commitments */
      cronNames: string[];
    };
  };

  /** Where to send alerts */
  alertChannel: string;

  /** Verification timing */
  verification: {
    /** Minutes after deadline before nudging */
    nudgeAfterMinutes: number;
    /** Minutes after deadline before escalating to group */
    escalateAfterMinutes: number;
  };
}

/** Patterns that indicate a commitment in text */
export interface CommitmentPattern {
  /** Regex pattern */
  pattern: RegExp;
  /** Default verification type for this pattern */
  defaultVerificationType: VerificationType;
  /** Default deadline offset (minutes from now) */
  defaultDeadlineMinutes: number;
  /** Tags to auto-apply */
  tags: string[];
}

/** Result of a verification check */
export interface VerificationResult {
  commitmentId: string;
  checked: boolean;
  passed: boolean;
  evidence: string;
  /** For progressive: current metric value */
  currentValue?: number;
  /** For progressive: is the trajectory on track? */
  onTrack?: boolean;
  /** For structural: does the mechanism exist? */
  mechanismExists?: boolean;
  /** For structural: is it configured correctly? */
  mechanismHealthy?: boolean;
}
