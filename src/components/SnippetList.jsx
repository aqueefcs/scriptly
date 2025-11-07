import React, { useEffect, useState } from 'react'
import { listRecentSnippets } from '../services/snippets'

export default function SnippetList({ onOpen }){
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(()=>{
    (async ()=>{
      try{
        const data = await listRecentSnippets(10)
        setItems(data || [])
      }catch(e){
        setError(String(e.message || e))
      }finally{
        setLoading(false)
      }
    })()
  }, [])

  if(loading) return <div>Loading snippets...</div>
  if(error) return <div style={{color:'crimson'}}>Error: {error}</div>

  return (
    <div>
      <div style={{fontSize:12, marginBottom:6}}>Recent Snippets</div>
      <ul style={{listStyle:'none', padding:0, margin:0, maxHeight:200, overflow:'auto'}}>
        {items.map(s => (
          <li key={s.id} style={{display:'flex', justifyContent:'space-between', gap:8, padding:'6px 0', borderBottom:'1px solid #eee'}}>
            <div style={{overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap'}} title={s.title || '(untitled)'}>
              <strong>{s.title || '(untitled)'}</strong> <span style={{color:'#666'}}>· {s.language}</span>
            </div>
            <button onClick={()=>onOpen?.(s.id)}>Open</button>
          </li>
        ))}
      </ul>
    </div>
  )
}
