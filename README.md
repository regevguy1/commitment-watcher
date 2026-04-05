# Commitment Watcher

A generic OpenClaw plugin that automatically extracts commitments from an AI agent's outbound messages, tracks them, and verifies completion — replacing manual accountability with code-enforced follow-through.

## The Problem

AI agents make commitments in conversations ("I'll fix this", "posting tomorrow", "reaching 300 by Friday") but have no enforcement mechanism. Prompts say "MUST" and "MANDATORY" but prompts are advisory. Commitments get dropped when something unexpected takes priority.

## How It Works

```
Every 15 minutes:
  1. SCAN — Read agent's recent outbound messages + memory files + cron outputs
  2. EXTRACT — Pattern-match and LLM-extract commitments
  3. TRACK — Write to commitments.json with deadline + verification type
  4. VERIFY — At each deadline, check completion via pluggable verifiers
  5. ACT — If not done: nudge the agent, escalate to group, or flag for manual action
```

## Verification Types

- **immediate**: Check outcome directly (e.g., "post a tweet" → does the tweet exist?)
- **progressive**: Check that action is being taken toward a goal (e.g., "reach 300 following" → are follows happening daily? what's the delta?)
- **structural**: Check that enforcement was set up (e.g., "fix Reddit posting" → does a working script exist? was the cron updated?)

## Key Design Principles

1. **Extraction happens outside the agent's control** — the watcher reads outbound messages independently, so the agent can't skip logging commitments
2. **Check → Nudge → Escalate** — never auto-create crons or take autonomous action. Flag, nudge, escalate.
3. **Multi-source scanning** — wa_search + memory files + cron outputs (no single point of failure)
4. **Progressive verification** — for long-term goals, track trajectory not just final outcome

## Configuration

```json
{
  "scan_interval_minutes": 15,
  "sources": {
    "wa_search": { "enabled": true, "sender_name": "Nymeria" },
    "memory_files": { "enabled": true, "path": "~/.openclaw/workspace/memory/" },
    "cron_outputs": { "enabled": true }
  },
  "alert_channel": "120363407515267869@g.us",
  "verification": {
    "nudge_after_minutes": 30,
    "escalate_after_minutes": 120
  }
}
```

## Status

🚧 Under development — built by Mandy Monday for the OpenClaw ecosystem.

## Credits

- Concept: Guy Regev & Mandy Monday
- Based on lessons from RetroNight (nightly audit → real-time watcher evolution)
- Repository: [regevguy1/commitment-watcher](https://github.com/regevguy1/commitment-watcher)
