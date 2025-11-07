  let pyodideReadyPromise = null;

  async function load(){
    if(!pyodideReadyPromise){
      pyodideReadyPromise = (async () => {
        const { loadPyodide } = await import('https://cdn.jsdelivr.net/pyodide/v0.23.4/full/pyodide.mjs')
        const py = await loadPyodide()
        return py
      })()
    }
    return pyodideReadyPromise
  }

  export async function runPython(code, stdin=''){
    const py = await load()
    // Redirect input and capture stdout/stderr
    let stdout = ''
    let stderr = ''
    py.setStdout({ batched: (s)=>{ stdout += s } })
    py.setStderr({ batched: (s)=>{ stderr += s } })
    // Provide input via a simple generator
    if(stdin){
      py.globals.set('___stdin_data', stdin)
      await py.runPythonAsync(`
import sys, io
_sys_stdin = io.StringIO(___stdin_data)
sys.stdin = _sys_stdin
`)
    }
    try{
      await py.runPythonAsync(code)
      return { stdout, stderr }
    }catch(e){
      return { stdout, stderr: (stderr + '\n' + e).trim() }
    }
  }
