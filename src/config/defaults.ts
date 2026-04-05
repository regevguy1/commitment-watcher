/**
 * Default configuration for the Commitment Watcher.
 * Agents override these in their commitment-watcher.config.json.
 */

import type { ScannerConfig } from '../types.js';

export const DEFAULT_CONFIG: ScannerConfig = {
  scanIntervalMinutes: 15,

  sources: {
    waSearch: {
      enabled: true,
      senderName: 'Nymeria', // Agent's name in WA archive
      scanInbound: true,     // Also scan for tasks assigned TO the agent
      taskAssigners: [],     // Names of people who can assign tasks (e.g., "Guy Regev")
    },
    memoryFiles: {
      enabled: true,
      path: '~/.openclaw/workspace/memory/',
    },
    cronOutputs: {
      enabled: true,
      cronNames: [
        'x-daily-morning-plan',
        'x-daily-evening-report',
        'x-feedback-loop',
      ],
    },
  },

  alertChannel: '', // Group chat ID for escalations

  verification: {
    nudgeAfterMinutes: 30,
    escalateAfterMinutes: 120,
  },
};
