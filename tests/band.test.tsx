import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const BAND = {
  plugin: 'prompt-master-band',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 10,
    bodyColumns: 100,
    scroll: { offset: 0, bodyRows: 9 },
    view: {},
  },
} as const

const SURFACES = ['terminal', 'desktop', 'vscode'] as const

const USAGE = { input_tokens: 1, output_tokens: 1, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }

// A prompt box in memory, standing for the engine's.
const promptBox = (on: On, initial: string) => {
  const box = { text: initial }
  on('prompt.read', () => ({ value: { text: box.text, cursor: box.text.length } }))
  on('prompt.fill', (_, e) => {
    box.text = e.text

    return { isFilled: true, text: e.text, cursor: e.text.length }
  })

  return box
}

const answer = (text: string) => ({
  value: { isAnswered: true as const, text, usage: USAGE },
})

test('Improve replaces the draft and Undo restores it, on each surface', async ($, on) => {
  mock.store(on)
  const box = promptBox(on, 'make the diagrams nicer')
  const asked: string[] = []
  on('model.complete', (_, e) => {
    asked.push(String(e.system))

    return answer('{"prompt":"<task>Improve the diagrams.</task>","changes":"added task"}')
  })

  for (const surface of SURFACES) {
    box.text = 'make the diagrams nicer'
    const ui = await $.ui.mount({ ...BAND, surface })
    await ui.press({ key: 'improve' })
    expect(box.text).toBe('<task>Improve the diagrams.</task>')
    expect(await ui.find({ type: 'Text', text: /Improved/ })).toBeDefined()

    await ui.press({ key: 'undo' })
    expect(box.text).toBe('make the diagrams nicer')
    expect(await ui.find({ key: 'improve' })).toBeDefined()
    await ui.unmount()
  }
  expect(asked[0]).toContain('Target: Claude Code')
})

test('an empty draft is not sent to the model', async ($, on) => {
  mock.store(on)
  promptBox(on, '   ')
  let calls = 0
  on('model.complete', () => {
    calls += 1

    return answer('{"prompt":"x","changes":"y"}')
  })
  on('ui.toast', () => ({ value: undefined }))

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'improve' })
  expect(calls).toBe(0)
  expect(await ui.find({ key: 'improve' })).toBeDefined()
  await ui.unmount()
})

test('an API error leaves the draft unchanged', async ($, on) => {
  mock.store(on)
  const box = promptBox(on, 'fix the parser')
  on('model.complete', () => ({
    value: { isAnswered: false as const, reason: 'api-error' as const, status: 529, error: 'overloaded' as const, usage: USAGE },
  }))

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'improve' })
  expect(box.text).toBe('fix the parser')
  expect(await ui.find({ type: 'Text', text: /Not changed/ })).toBeDefined()
  expect(await ui.find({ key: 'retry' })).toBeDefined()
  await ui.unmount()
})

test('a reply that is not JSON leaves the draft unchanged', async ($, on) => {
  mock.store(on)
  const box = promptBox(on, 'fix the parser')
  on('model.complete', () => answer('Sure, here is a better prompt'))

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  await ui.press({ key: 'improve' })
  expect(box.text).toBe('fix the parser')
  await ui.unmount()
})

test('the chosen target is used and remembered', async ($, on) => {
  const stored: Record<string, unknown> = {}
  on('store.get', (_, e) => ({ value: stored[e.key] }))
  on('store.set', (_, e) => {
    stored[e.key] = e.value

    return { value: undefined }
  })
  promptBox(on, 'a cat on a roof')
  const asked: string[] = []
  on('model.complete', (_, e) => {
    asked.push(String(e.system))

    return answer('{"prompt":"cat, roof, sunset --ar 16:9","changes":"descriptors, parameters"}')
  })

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.select({ key: 'target', value: 'midjourney' })
  await ui.press({ key: 'improve' })
  expect(asked[0]).toContain('Target: Midjourney')
  expect(stored.target).toBe('midjourney')
  await ui.unmount()
})

test('the row steps aside for a survey and when hidden', async ($, on) => {
  mock.store(on)
  promptBox(on, '')
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)

    return <Text>engine</Text>
  })

  const survey = await $.ui.mount({
    ...BAND,
    props: { ...BAND.props, hasSurvey: true },
    surface: 'desktop',
  })
  expect(await survey.find({ key: 'improve' })).toBeUndefined()
  await survey.unmount()

  const ui = await $.ui.mount({ ...BAND, surface: 'desktop' })
  await ui.press({ key: 'hide' })
  expect(await ui.find({ key: 'improve' })).toBeUndefined()
  await ui.unmount()
})
