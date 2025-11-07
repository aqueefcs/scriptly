let worker;

function ensureWorker(){
  if(worker) return worker;
  worker = new Worker(new URL('./jsWorker.js', import.meta.url), { type: 'module' })
  return worker
}

export function runJS(code, stdin=''){
  const w = ensureWorker()
  return new Promise((resolve) => {
    const id = Math.random().toString(36).slice(2)
    const listener = (e) => {
      if(e.data?.id !== id) return
      w.removeEventListener('message', listener)
      resolve(e.data.payload)
    }
    w.addEventListener('message', listener)
    w.postMessage({ id, code, stdin })
  })
}
