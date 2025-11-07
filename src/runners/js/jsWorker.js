// A very small sandbox: executes code in a worker scope, captures console.log, supports basic stdin via prompt()
self.onmessage = (e)=>{
  const { id, code, stdin } = e.data
  let stdout = '', stderr = ''

  const print = (...args)=>{ stdout += args.map(a => typeof a==='string'? a : JSON.stringify(a)).join(' ') + '\n' }
  const originalConsole = console.log
  console.log = print

  // Basic stdin via prompt() override
  const inputs = (stdin || '').split(/\r?\n/)
  let inputIdx = 0
  const prompt = ()=> inputs[inputIdx++] ?? ''

  try{
    const wrapped = `(function(){ 'use strict'; const prompt = ${prompt.toString()}; const print = ${print.toString()}; \n${code}\n })()`
    // eslint-disable-next-line no-eval
    eval(wrapped)
  }catch(err){
    stderr = String(err && err.stack || err)
  } finally {
    console.log = originalConsole
  }

  postMessage({ id, payload: { stdout, stderr } })
}
