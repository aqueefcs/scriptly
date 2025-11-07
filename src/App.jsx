import React, { useEffect, useMemo, useRef, useState } from 'react'
import EditorPane from './components/EditorPane.jsx'
import RunPanel from './components/RunPanel.jsx'
import SnippetList from './components/SnippetList.jsx'
import AuthBar from './components/AuthBar.jsx'
import { runPython } from './runners/python/pyRunner.js'
import { runJS } from './runners/js/index.js'
import { createSnippet, getSnippet, updateSnippet, deleteSnippet, listRecentSnippets } from './services/snippets'
import { initPresence } from './lib/presence'

const DEFAULTS = {
  javascript: `// JS Example\nfunction add(a,b){return a+b}\nconsole.log('sum:', add(2,3))`,
  python: `# Python Example\nprint('hello from Python')\n`,
  c: '#include <stdio.h>\nint main(){ printf("Hello C\\n"); return 0; }\n',
  cpp: '#include <iostream>\nint main(){ std::cout << "Hello C++\\n"; return 0; }\n',
  java: 'class Main{ public static void main(String[] args){ System.out.println("Hello Java"); }}\n'
}

const judge0LangMap = { c: 50, cpp: 54, java: 62 }

export default function App(){
  const [snippetId, setSnippetId] = useState(null)
  const [title, setTitle] = useState('')
  const [language, setLanguage] = useState('javascript')
  const [code, setCode] = useState(DEFAULTS.javascript)
  const [stdin, setStdin] = useState('')
  const [visibility, setVisibility] = useState('public')
  const [output, setOutput] = useState('')
  const [status, setStatus] = useState('Idle')
  const [shareMsg, setShareMsg] = useState('')
  const [peers, setPeers] = useState([])

  // Presence (realtime cursors)
  useEffect(()=>{
    const room = import.meta.env.VITE_REALTIME_ROOM || 'global'
    const p = initPresence(room)
    const name = 'User' + Math.floor(Math.random()*999)
    const color = '#'+Math.floor(Math.random()*16777215).toString(16).padStart(6,'0')
    p.setLocalState({ name, color, cursor: { line: 1, column: 1 } })
    p.onChange(setPeers)
    return () => p.shutdown()
  }, [])

  // Update presence cursor when editor changes (basic: when code changes or selection changes we emit fake cursor at start)
  function onEditorCursor(pos){
    // pos: { lineNumber, column }
    // presence handled in EditorPane via a prop callback
  }

  // Load by URL ?id=
  useEffect(()=>{
    const params = new URLSearchParams(location.search)
    const id = params.get('id')
    if(id) openSnippet(id)
  }, [])

  async function openSnippet(id){
    try{
      setStatus('Loading snippet...')
      const s = await getSnippet(id)
      setSnippetId(id)
      setTitle(s.title || '')
      setLanguage(s.language || 'javascript')
      setCode(s.code || '')
      setStdin(s.stdin || '')
      setVisibility(s.visibility || 'public')
      history.replaceState(null, '', `?id=${id}`)
    }catch(e){
      alert('Failed to open snippet: ' + (e.message || e))
    }finally{
      setStatus('Idle')
    }
  }

  const monacoLanguage = useMemo(() => {
    if(language==='cpp') return 'cpp'
    if(language==='c') return 'c'
    if(language==='java') return 'java'
    if(language==='python') return 'python'
    return 'javascript'
  }, [language])

  async function onRun(){
    setStatus('Running...')
    setOutput('')
    try {
      if(language === 'python'){
        const { stdout, stderr } = await runPython(code, stdin)
        setOutput(formatOut(stdout, stderr))
      } else if (language === 'javascript'){
        const { stdout, stderr } = await runJS(code, stdin)
        setOutput(formatOut(stdout, stderr))
      } else {
        const resp = await fetch('/.netlify/functions/run', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ source: code, language_id: judge0LangMap[language], stdin })
        })
        const result = await resp.json()
        const stdout = result.stdout || ''
        const stderr = result.stderr || result.compile_output || ''
        setOutput(formatOut(stdout, stderr, result.time, result.memory))
      }
      setStatus('Done')
    } catch (e){
      setStatus('Error')
      setOutput(String(e))
    }
  }

  function formatOut(stdout, stderr, time, memory){
    let s = ''
    if(stdout) s += `STDOUT\n${stdout}\n`
    if(stderr) s += `STDERR\n${stderr}\n`
    if(time!=null) s += `\nTime: ${time}s  Memory: ${memory} KB`
    return s || '(no output)'
  }

  function onLanguageChange(e){
    const lang = e.target.value
    setLanguage(lang)
    setCode(DEFAULTS[lang] ?? '')
  }

  async function onSave(){
    try{
      setStatus('Saving...')
      const payload = { title, language, code, stdin, visibility }
      if(snippetId){
        await updateSnippet({ id: snippetId, ...payload })
        setShareMsg('Updated ✓')
      }else{
        const data = await createSnippet(payload)
        setSnippetId(data.id)
        history.replaceState(null, '', `?id=${data.id}`)
        setShareMsg('Saved ✓')
      }
      setTimeout(()=>setShareMsg(''), 1500)
    }catch(e){
      alert('Save failed: ' + (e.message || e))
    }finally{
      setStatus('Idle')
    }
  }

  async function onDelete(){
    if(!snippetId) return
    if(!confirm('Delete this snippet?')) return
    try{
      setStatus('Deleting...')
      await deleteSnippet(snippetId)
      setSnippetId(null)
      setTitle('')
      setCode(DEFAULTS[language] || '')
      setStdin('')
      history.replaceState(null, '', location.pathname)
    }catch(e){
      alert('Delete failed: ' + (e.message || e))
    }finally{
      setStatus('Idle')
    }
  }

  return (
    <div style={{height:'100%', display:'grid', gridTemplateRows:'auto 1fr auto'}}>
      <div className="toolbar" style={{display:'flex', gap:12, padding:10, alignItems:'center', borderBottom:'1px solid #e5e7eb', flexWrap:'wrap'}}>
        <strong>Scriptly-Lite Starter</strong>

        <label>
          Language:&nbsp;
          <select value={language} onChange={onLanguageChange}>
            <option value="javascript">JavaScript (browser)</option>
            <option value="python">Python (Pyodide)</option>
            <option value="c">C (Judge0)</option>
            <option value="cpp">C++ (Judge0)</option>
            <option value="java">Java (Judge0)</option>
          </select>
        </label>

        <input value={title} onChange={(e)=>setTitle(e.target.value)} placeholder="Snippet title" style={{flex:'1 1 240px', padding:'8px', borderRadius:8, border:'1px solid #ddd'}} />
        <select value={visibility} onChange={(e)=>setVisibility(e.target.value)}>
          <option value="public">Public</option>
          <option value="private">Private</option>
        </select>
        <button onClick={onRun}>Run</button>
        <button onClick={onSave}>{snippetId ? 'Update' : 'Save'}</button>
        <button onClick={()=>{
          const url = location.origin + location.pathname + (snippetId ? `?id=${snippetId}` : '')
          navigator.clipboard.writeText(url).then(()=>setShareMsg('Link copied!'))
        }}>Share</button>
        <button onClick={onDelete} disabled={!snippetId}>Delete</button>

        <span className="status">{status}</span>
        <span style={{color:'#10b981', fontSize:12}}>{shareMsg}</span>

        <div style={{marginLeft:'auto'}}>
          <AuthBar />
        </div>
      </div>

      <EditorPane language={monacoLanguage} value={code} onChange={setCode} />

      <div className="panel" style={{padding:10, display:'grid', gridTemplateColumns:'1fr 320px', gap:10}}>
        <RunPanel output={output} />
        <div style={{display:'grid', gap:12}}>
          <div>
            <div style={{fontSize:12, marginBottom:6}}>STDIN</div>
            <textarea value={stdin} onChange={e=>setStdin(e.target.value)} rows={6} style={{width:'100%'}} placeholder="Optional program input..." />
          </div>
          <SnippetList onOpen={(id)=>openSnippet(id)} />
        </div>
      </div>

      {/* Peers display (basic) */}
      <div style={{padding:'6px 10px', fontSize:12, color:'#555', borderTop:'1px solid #eee'}}>
        Peers: {peers.map(p => p.name).join(', ') || '—'}
      </div>
    </div>
  )
}
