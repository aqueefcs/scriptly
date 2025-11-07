import { supabase } from './supabaseClient'

/**
 * Presence manager for editor cursors.
 * API:
 *   const p = initPresence(roomId)
 *   p.setLocalState({ cursor: { line, column }, color, name })
 *   p.onChange(callback) // peers array
 *   p.shutdown()
 */
export function initPresence(roomId='global'){
  const channel = supabase.channel(`presence:${roomId}`, {
    config: { presence: { key: crypto.randomUUID() } }
  })

  let localState = {}
  const listeners = new Set()

  function setLocalState(state){
    localState = { ...localState, ...state }
    channel.track(localState)
  }

  function onChange(cb){
    listeners.add(cb)
    return () => listeners.delete(cb)
  }

  channel.on('presence', { event: 'sync' }, () => {
    const state = channel.presenceState()
    const peers = []
    for(const key in state){
      state[key].forEach(entry => peers.push({ id: key, ...entry }))
    }
    listeners.forEach(cb => cb(peers))
  })

  channel.subscribe(status => {
    if(status === 'SUBSCRIBED'){
      channel.track(localState)
    }
  })

  function shutdown(){
    supabase.removeChannel(channel)
  }

  return { setLocalState, onChange, shutdown }
}
