export type Phase = 'idle' | 'working' | 'done' | 'error'

export type View = {
  phase: Phase
  note: string
  target: string
  original: string | null
  isHidden: boolean
}

declare module 'claude-code' {
  interface PluginState {
    'prompt-master-band': { view: Shaped<View> }
  }
}
