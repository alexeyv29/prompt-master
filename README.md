# Prompt Master band

A Claude Code mod that adds a row above the prompt box. You type a rough request, pick the target AI tool and press Improve prompt. The mod rewrites your draft into an optimized prompt for that tool and puts it back in the prompt box. Nothing is sent until you press Enter. Undo brings your original text back.

The rewrite rules come from the prompt-master skill by Nidhin Joseph Nelson (MIT License, see LICENSE).

## What the row does

- Target dropdown: Claude Code (default), Claude, ChatGPT, Gemini, Antigravity, Cursor, Midjourney. Your choice is remembered across sessions.
- Improve prompt: reads the draft, sends it to the model once (Sonnet) and replaces the draft with the rewritten prompt.
- Cancel: stops a rewrite that is running.
- Undo: puts your original draft back.
- ✕: hides the row. Type `/prompt-master-band` to show it again.

Your draft is never lost. If the rewrite fails, or you edit the draft while it runs, your text stays as it was.

Each press of Improve prompt is one model call and counts toward your usage.

## Install

At the prompt of a Claude Code terminal session:

```
/plugin install prompt-master-band --marketplace alexeyv29/prompt-master
```

Answer `y` to add the marketplace, then press Enter to install at the user scope.

From a shell:

```
claude plugin install prompt-master-band --marketplace alexeyv29/prompt-master
```

In the Claude Code Desktop application: click + next to the prompt box, then Plugins, Add marketplace with `alexeyv29/prompt-master`, then Add plugin.

This repository is private. The install works only on a computer that can read it on GitHub and already holds a git credential for github.com (an SSH key, or `gh auth login` then `gh auth setup-git`). The install does not ask for one.

## Files

- `hooks/register.tsx`: the row and its logic.
- `hooks/instructions.ts`: the rewrite rules for each target.
- `types/index.d.ts`: the values the mod keeps.
- `tests/band.test.tsx`: tests, run with `claude plugin test .`
