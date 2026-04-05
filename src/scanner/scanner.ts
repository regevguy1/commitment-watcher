/**
 * Multi-source commitment scanner.
 *
 * Scans the agent's outbound messages from multiple sources:
 * 1. wa_search — WhatsApp archive (partial coverage, being investigated)
 * 2. Memory files — daily notes the agent writes
 * 3. Cron outputs — morning plans, evening reports
 *
 * Returns raw text blocks with metadata for the extractor to process.
 */

import type { ScannerConfig, SourceType } from '../types.js';

export interface ScannedMessage {
  text: string;
  source: SourceType;
  sourceRef: string;
  timestamp: string; // ISO
  direction: 'outbound' | 'inbound';
  senderName?: string;
}

/**
 * Generate the cron prompt for the commitment-watcher scan job.
 *
 * This is the prompt that runs every 15 minutes as an isolated cron.
 * It uses OpenClaw tools (wa_search, read, cron) to gather messages,
 * then extracts and tracks commitments.
 */
export function generateScanPrompt(config: ScannerConfig): string {
  return `COMMITMENT WATCHER — Scan and extract commitments.

You are the Commitment Watcher, an independent accountability system. Your job:
1. Scan the agent's recent messages for commitments
2. Check existing commitments for completion
3. Nudge or escalate overdue items

STEP 0: Load state.
- Read ~/.openclaw/workspace/commitments.json (create if missing)
- Run session_status to get current time

STEP 1: SCAN for new commitments (last ${config.scanIntervalMinutes} minutes).

${config.sources.waSearch.enabled ? `Source A — wa_search:
- wa_search(query="will do OR fixing OR posting OR queuing OR building OR creating OR tomorrow", sender="${config.sources.waSearch.senderName}", from_date="<${config.scanIntervalMinutes} min ago>", limit=20)
${config.sources.waSearch.scanInbound ? `- Also: wa_search(query="<agent_name> can you OR please OR need you to", sender="${config.sources.waSearch.taskAssigners.join(' OR ')}", from_date="<${config.scanIntervalMinutes} min ago>", limit=10)` : ''}` : ''}

${config.sources.memoryFiles.enabled ? `Source B — Memory file:
- Read ${config.sources.memoryFiles.path}/YYYY-MM-DD.md (today)
- Check for new lines added since last scan (compare against lastScanLine in state)
- Look for commitment language: "will do", "fixing", "TODO", "queuing", etc.` : ''}

${config.sources.cronOutputs.enabled ? `Source C — Cron outputs:
- Check cron runs for: ${config.sources.cronOutputs.cronNames.join(', ')}
- Look at delivery/output for commitment language` : ''}

STEP 2: EXTRACT commitments from scanned text.

For each potential commitment found, determine:
- task: What was promised (normalize to action item)
- deadline: When it should be done (parse from context, default: ${config.scanIntervalMinutes * 2} min for "now" tasks, 24h for "tomorrow")
- verificationType: How to check completion
  - "immediate": Task has a clear done state (posted tweet, sent message, created file)
  - "progressive": Goal with a number target (reach 300 following, get 500 karma)
  - "structural": Set up a mechanism (create cron, build script, update config)
- verification: Specific check parameters (see types)

SKIP if:
- Commitment already exists in commitments.json (deduplicate by task similarity)
- Text is reporting past actions, not making new commitments
- Text is hypothetical or quoting someone else

STEP 3: CHECK existing commitments.

For each commitment in commitments.json with status "pending" or "in_progress":

If PAST DEADLINE:
- immediate: Check if the outcome exists (use tools: browser, exec, social_get_posts, cron list)
- progressive: Check current metric value vs trajectory
  - On track: metric is >= expected value for this point in time
  - Behind: metric is below expected, flag it
- structural: Check if mechanism exists and is healthy
  - For crons: list crons, check if relevant one exists + not erroring
  - For scripts: check if file exists
  - For config: check if config was updated
  DO NOT create new crons or scripts. Only CHECK and REPORT.

If OVERDUE > ${config.verification.nudgeAfterMinutes} min:
- Update status to "nudged"
- Send system event to main session: "⚠️ COMMITMENT OVERDUE: <task> (due <deadline>). Status: <evidence>"

If OVERDUE > ${config.verification.escalateAfterMinutes} min:
- Update status to "escalated"  
- Send alert to group chat ${config.alertChannel}: "🚨 DROPPED COMMITMENT: <task> — committed <when>, due <deadline>, still not done. Evidence: <what was checked>"

STEP 4: UPDATE commitments.json.
- Add new commitments
- Update statuses of checked ones
- Write the file back

STEP 5: Brief summary of what was found/updated. If nothing new, reply WATCHER_OK.

RULES:
- NEVER auto-create crons, scripts, or take autonomous action
- ONLY check, track, nudge, escalate
- Dedup aggressively — same task worded differently = same commitment
- Progressive goals: check TRAJECTORY not just current value
- For structural tasks: verify the mechanism EXISTS and IS HEALTHY, don't create it`;
}

/**
 * Generate the initial commitments.json structure.
 */
export function generateEmptyCommitmentsFile(): string {
  return JSON.stringify(
    {
      version: '1.0.0',
      agent: '',
      lastScanAt: null,
      lastScanLine: 0, // For memory file incremental scanning
      commitments: [],
      config: {
        scanIntervalMinutes: 15,
        nudgeAfterMinutes: 30,
        escalateAfterMinutes: 120,
      },
    },
    null,
    2,
  );
}
