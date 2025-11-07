import React from 'react'
import Editor from '@monaco-editor/react'

export default function EditorPane({ language, value, onChange }){
  return (
    <div style={{minHeight:0}}>
      <Editor
        height="60vh"
        defaultValue={value}
        value={value}
        language={language}
        theme="vs-dark"
        onChange={(v)=>onChange(v ?? '')}
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          scrollBeyondLastLine: false,
          wordWrap: 'on'
        }}
      />
    </div>
  )
}
