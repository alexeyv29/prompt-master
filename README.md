# Prompt Master band

A Claude Code mod that rewrites your rough draft into a clear, structured prompt before you send it. It adds a row above the prompt box with a target picker, an Improve prompt button and Undo.

The rewrite rules come from the prompt-master skill by Nidhin Joseph Nelson (MIT License, see `LICENSE`).

## Contents

1. What it is
2. Example
3. Requirements
4. Install
5. First use
6. Buttons and hotkeys
7. Update and uninstall
8. Troubleshooting
9. Privacy and limits
10. Customize
11. Credits

## 1. What it is

A mod is a Claude Code plugin that changes Claude Code itself: its screen, its prompt box or how it reacts to events. A skill works differently. A skill is a set of instructions Claude reads when you call it. Its answer appears in the chat.

This mod puts one row directly above the prompt box:

```
✦ Prompt Master   Target [Claude Code ▾]          [1 Improve prompt]  [✕]
> make the app show nicer diagrams of the traffic
```

When you press Improve prompt, the mod does the following:

1. Reads the text you typed in the prompt box.
2. Sends it to the Claude Sonnet model once, together with the rewrite rules for the target you picked.
3. Replaces your draft with the rewritten prompt.
4. Keeps your original text, so Undo can put it back.

The mod never sends anything to the conversation. You read the new prompt, edit it if you want and press Enter yourself.

How it relates to the prompt-master skill:

| | prompt-master skill | Prompt Master band (this mod) |
| --- | --- | --- |
| How you start it | `/anthropic-skills:prompt-master` plus your idea | Type a draft, press Improve prompt |
| Where the result goes | A code block in the chat; you copy it | Straight into the prompt box, replacing your draft |
| Clarifying questions | Up to 3 | None; it rewrites in one step |
| Best for | A prompt for another tool, built with questions | Tightening a request you are about to send to Claude Code |

You can use both. They do not depend on each other.

## 2. Example

This example is illustrative. The real output changes with each draft and target.

Your draft, target Claude Code:

```
make the app show nicer diagrams of the traffic
```

After Improve prompt:

```
<task>Improve the Mermaid.js network diagrams the app generates from parsed capture files.</task>
<context>Locate the diagram generation code first. Do not assume file names.</context>
<constraints>
- Only make changes directly requested.
- Group hosts by subnet and label each edge with protocol and port.
- Stop and ask before deleting any file, adding any dependency or changing the database schema.
</constraints>
<done_when>The diagram for a sample capture renders with grouped hosts and labeled edges. The existing tests pass.</done_when>
```

The row then shows `✓ Improved · Claude Code · added task, constraints, stop condition` with an Undo button.

## 3. Requirements

- Claude Code 2.1.337 or newer. The mod was built and tested on 2.1.337. Older versions may not load mods. Check your version with `claude --version` in a shell.
- A Claude account signed in to Claude Code. Each press of Improve prompt is one model call and counts toward your usage.
- Git installed on the computer.
- Read access to this GitHub repository. It is private, so the owner must invite you and Git on your computer must hold a GitHub sign-in. Section 4, step 1 shows how.

## 4. Install

Install once per computer. A user-scope install covers every project on that computer.

### Step 1. Give the computer access to the private repository

Skip this step if the repository has been made public.

1. The repository owner opens https://github.com/alexeyv29/prompt-master, goes to Settings, then Collaborators, then Add people. There the owner invites your GitHub account.
2. You accept the invitation from the GitHub email or from https://github.com/notifications.
3. Install the GitHub CLI on your computer:
   - Windows, in PowerShell: `winget install --id GitHub.cli`
   - macOS: `brew install gh`
   - Linux: follow https://github.com/cli/cli#installation
4. Close and reopen the shell, then sign in. Choose GitHub.com, HTTPS and "Login with a web browser" when asked:

   ```
   gh auth login
   ```

5. Let Git use that sign-in:

   ```
   gh auth setup-git
   ```

6. Check the access. This command must print one line that ends with `refs/heads/main`. An error means step 1 is not complete:

   ```
   git ls-remote https://github.com/alexeyv29/prompt-master main
   ```

### Step 2. Install the mod

Option A, in a Claude Code CLI session. Type this in the Claude Code prompt box:

```
/plugin install prompt-master-band --marketplace alexeyv29/prompt-master
```

Claude Code asks `Add marketplace?`. Answer `y`. Then it shows the plugin details with the scopes. Keep the user scope and press Enter. It answers `Installed prompt-master-band. Plugin is now active.`

Option B, from a shell, with the same result:

```
claude plugin install prompt-master-band --marketplace alexeyv29/prompt-master
```

Option C, in the Claude Code Desktop application, where `/plugin` does not run: click + next to the prompt box, then Plugins, then Add marketplace. Enter `alexeyv29/prompt-master`. Then click Add plugin and pick prompt-master-band.

Antigravity with the Claude Code extension: install with option A or B first. The extension runs Claude Code with the same settings folder, so a user-scope install is expected to load there too. This path has not been tested yet. If the row does not appear in Antigravity, see Troubleshooting.

### Step 3. Check that it works

1. Start a new Claude Code session, or run `/reload-plugins` in the current one.
2. Run `/plugin list`, or `claude plugin list` in a shell. The list must include `prompt-master-band@prompt-master`.
3. Look above the prompt box. The row `✦ Prompt Master` must be there.

## 5. First use

1. Pick the target tool in the Target dropdown. Claude Code is the default. Your choice is remembered across sessions.
2. Type a rough request in the prompt box. Do not press Enter.
3. Press Improve prompt, or press 1 while the row has focus. The row shows `rewriting your draft...`.
4. Read the rewritten prompt in the box. Edit it if needed.
5. Press Enter to send it, or press Undo to get your original text back.

To write a prompt for another tool, such as Midjourney or ChatGPT, pick that target and press Improve prompt. Then copy the result from the prompt box and clear the box. Do not send it to Claude Code.

## 6. Buttons and hotkeys

| Row state | Buttons | What they do |
| --- | --- | --- |
| Idle | Target, 1 Improve prompt, ✕ | Pick the tool, start a rewrite, hide the row |
| Working | 3 Cancel | Stop the rewrite; your draft stays as it was |
| Improved | 4 Undo, ✕ | Put your original draft back, hide the row |
| Not changed | 1 Try again, ✕ | Run the rewrite again after an error |

Notes:

- In the Claude Code CLI, the number hotkeys work after you move focus to the row: click it, or press Ctrl+X then Tab. Esc returns to the prompt box.
- In the CLI, `[-]` at the right end of the row collapses it. Ctrl+X then Ctrl+A does the same.
- ✕ hides the row for the current session. Type `/prompt-master-band` to show it again. The same command hides it.
- In the Claude Code Desktop application and Antigravity, the buttons and the dropdown are drawn as the app's own controls.

Targets: Claude Code, Claude, ChatGPT, Gemini, Antigravity, Cursor, Midjourney.

## 7. Update and uninstall

Update to the latest version in this repository:

```
claude plugin update prompt-master-band@prompt-master
```

Then restart Claude Code, or run `/reload-plugins` in an open session.

Turn the mod off without removing it:

```
claude plugin disable prompt-master-band@prompt-master
```

Turn it back on:

```
claude plugin enable prompt-master-band@prompt-master
```

Uninstall:

```
claude plugin uninstall prompt-master-band@prompt-master
```

Remove the marketplace as well, if you no longer need it:

```
claude plugin marketplace remove prompt-master
```

## 8. Troubleshooting

| What you see | Cause | Fix |
| --- | --- | --- |
| The install stops with a GitHub or authentication error | The computer cannot read the private repository | Repeat section 4, step 1. Check that `git ls-remote` prints a line |
| `Marketplace file not found` | Wrong repository name | Use exactly `alexeyv29/prompt-master` |
| `Plugin "prompt-master-band" not found in marketplace` | Wrong mod name | Use exactly `prompt-master-band` |
| The row does not appear | The session started before the install, the mod is disabled or ✕ hid it | Run `/reload-plugins`, check `claude plugin list`, type `/prompt-master-band` |
| `/plugin` is not available | The Desktop application does not run it | Use option C, or option B from a shell |
| `Type a draft in the prompt box first` | The prompt box is empty | Type a draft, then press Improve prompt |
| `✗ Not changed · Rewrite failed (api-error)` | The model call failed, for example the service was busy | Wait a moment and press Try again. Your draft is unchanged |
| `You edited the draft during the rewrite` | You typed while the rewrite was running | Press Improve prompt again and wait for it to finish |
| The row is missing in Antigravity only | The extension may not show mods yet | Use the Claude Code CLI or Desktop application. Report it as an issue in this repository |

For more detail, start Claude Code with `claude --debug`. The debug log names the mod and the reason when one of its parts fails.

## 9. Privacy and limits

- Your draft is sent to the Claude Sonnet model through your own Claude account, as a chat message would be. Nothing is sent anywhere else.
- The mod sees only the text in the prompt box. It does not read the conversation, your files or your project. It cannot add facts it does not have, so it tells the agent to find missing details instead of inventing them.
- It does not ask clarifying questions. A very vague draft gets a structured prompt built on general assumptions. Read it before you send it.
- The mod stores only your chosen target, on your computer, in Claude Code's plugin storage.

## 10. Customize

All rewrite rules are in `hooks/instructions.ts`:

- `TARGETS` is the dropdown list. Each entry has a `value`, a `label` and the `rules` text for that tool. Add, remove or edit entries there.
- `BASE` holds the rules that apply to every target.
- The model is set by `MODEL` in `hooks/register.tsx`. It is `sonnet` by default.

After a change, run the checks from the repository folder:

```
claude plugin validate .
```

```
claude plugin test .
```

Then raise `version` in `.claude-plugin/plugin.json`, commit and push. Run the update command from section 7 on each computer.

## 11. Credits

- Rewrite rules: the prompt-master skill by Nidhin Joseph Nelson, MIT License. See `LICENSE`.
- Mod: alexeyv29, built with Claude Code.
