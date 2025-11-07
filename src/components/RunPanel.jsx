import React from 'react'

export default function RunPanel({ output }){
  return (
    <div>
      <div style={{fontSize:12, marginBottom:6}}>OUTPUT</div>
      <pre style={{background:'#111827', color:'#e5e7eb', padding:12, borderRadius:8, maxHeight:200, overflow:'auto'}}>{output}</pre>
    </div>
  )
}
