import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { View } from '../types'
import {
  DEFAULT_TARGET,
  SCHEMA,
  TARGETS,
  parseRewrite,
  systemFor,
  targetOf,
  userFor,
} from './instructions'

const COMMAND = 'prompt-master-band'
const MODEL = 'sonnet'
const STORE_TARGET = 'target'

const INITIAL: View = {
  phase: 'idle',
  note: '',
  target: DEFAULT_TARGET,
  original: null,
  isHidden: false,
}

// Change the shape tag when View's fields change: it declines what an
// earlier version stored, which outlives a reload.
const view = atom({ plugin: 'prompt-master-band', key: 'view' } as const, INITIAL, {
  shape: 'view-1',
})

function set($: EngineInterface, patch: Partial<View>) {
  return update($, view, current => ({ ...current, ...patch }))
}

let stop: AbortController | null = null

async function improve($: EngineInterface) {
  const current = await read($, view)
  if (current.phase === 'working') return

  const box = await $.prompt.read()
  const draft = box.text.trim()
  if (draft === '') {
    $.ui.toast('Type a draft in the prompt box first')
    return
  }

  const target = targetOf(current.target)
  stop = new AbortController()
  await set($, { phase: 'working', note: '' })

  const reply = await $.model.complete(
    {
      model: MODEL,
      system: systemFor(target),
      prompt: userFor(draft),
      schema: SCHEMA,
      maxTokens: 4096,
    },
    { signal: stop.signal },
  )
  stop = null

  if (!reply.isAnswered) {
    if (reply.reason === 'aborted') {
      await set($, { phase: 'idle', note: '' })
    } else {
      await set($, {
        phase: 'error',
        note: `Rewrite failed (${reply.reason}). Your draft is unchanged.`,
      })
    }
    return
  }

  const rewrite = parseRewrite(reply.text)
  if (rewrite === null) {
    await set($, {
      phase: 'error',
      note: 'The reply could not be read. Your draft is unchanged.',
    })
    return
  }

  const now = await $.prompt.read()
  if (now.text !== box.text) {
    await set($, {
      phase: 'error',
      note: 'You edited the draft during the rewrite, so your text was kept.',
    })
    return
  }

  const filled = await $.prompt.fill({ text: rewrite.prompt, mode: 'replace' })
  if (!filled.isFilled) {
    await set($, {
      phase: 'error',
      note: 'The prompt box did not take the text. Your draft is unchanged.',
    })
    return
  }

  await set($, { phase: 'done', note: rewrite.changes, original: box.text })
}

async function undo($: EngineInterface) {
  const { original } = await read($, view)
  if (original !== null) {
    await $.prompt.fill({ text: original, mode: 'replace' })
  }
  await set($, { phase: 'idle', note: '', original: null })
}

function cancel() {
  stop?.abort()
}

async function pickTarget($: EngineInterface, value: string) {
  const target = targetOf(value).value
  await set($, { target })
  await $.store.set(STORE_TARGET, target)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: COMMAND,
      description: 'Show or hide the Prompt Master row above the prompt box',
    })
    const saved = await $.store.get(STORE_TARGET)
    if (typeof saved === 'string') {
      await set($, { target: targetOf(saved).value })
    }

    return next(e)
  })

  on('command.run', { command: COMMAND }, async $ => {
    const { isHidden } = await read($, view)
    await set($, { isHidden: !isHidden })

    return {
      text: isHidden
        ? 'Prompt Master row shown above the prompt box.'
        : 'Prompt Master row hidden. Run /prompt-master-band to show it again.',
    }
  })

  // Once a rewritten prompt is sent, Undo no longer applies.
  on('prompt.submit', async ($, e, next) => {
    const { phase } = await read($, view)
    if (phase === 'done' || phase === 'error') {
      await set($, { phase: 'idle', note: '', original: null })
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const state = await read($, view)
    if (e.props.hasSurvey || state.isHidden) {
      return next(e)
    }

    const { Box, Button, Select, Text } = $.ui.resolve(e)
    const isNarrow = e.props.bodyColumns < 70
    const target = targetOf(state.target)
    const hide = (
      <Button key="hide" label="✕" role="dismiss" onPress={() => set($, { isHidden: true })} />
    )

    if (state.phase === 'working') {
      return (
        <Box flexDirection="row" justifyContent="space-between">
          <Text>
            <Text color="#c96442">✦ Prompt Master </Text>
            <Text dimColor>· {target.label} · rewriting your draft...</Text>
          </Text>
          <Button key="cancel" label="Cancel" hotkey="3" onPress={cancel} />
        </Box>
      )
    }

    if (state.phase === 'done' || state.phase === 'error') {
      const isDone = state.phase === 'done'

      return (
        <Box flexDirection={isNarrow ? 'column' : 'row'} justifyContent="space-between">
          <Text>
            {isDone ? (
              <Text color="green">✓ Improved </Text>
            ) : (
              <Text color="red">✗ Not changed </Text>
            )}
            <Text dimColor>
              · {target.label}
              {state.note === '' ? '' : ` · ${state.note}`}
            </Text>
          </Text>
          <Box flexDirection="row" gap={1}>
            {isDone ? (
              <Button key="undo" label="Undo" hotkey="4" onPress={() => undo($)} />
            ) : (
              <Button key="retry" label="Try again" hotkey="1" onPress={() => improve($)} />
            )}
            {hide}
          </Box>
        </Box>
      )
    }

    return (
      <Box flexDirection={isNarrow ? 'column' : 'row'} justifyContent="space-between">
        <Box flexDirection="row" gap={1}>
          <Text color="#c96442">✦ Prompt Master</Text>
          <Select
            key="target"
            label="Target"
            value={target.value}
            options={TARGETS.map(one => ({ value: one.value, label: one.label }))}
            onSelect={value => pickTarget($, value)}
          />
        </Box>
        <Box flexDirection="row" gap={1}>
          <Button
            key="improve"
            label="Improve prompt"
            variant="primary"
            hotkey="1"
            onPress={() => improve($)}
          />
          {hide}
        </Box>
      </Box>
    )
  })
}
