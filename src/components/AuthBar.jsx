import React, { useEffect, useState } from 'react'
import { supabase } from '../lib/supabaseClient'

export default function AuthBar(){
  const [user, setUser] = useState(null)

  useEffect(()=>{
    supabase.auth.getUser().then(({ data }) => setUser(data?.user || null))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user || null)
    })
    return () => sub?.subscription?.unsubscribe()
  }, [])

  const signInWith = async (provider) => {
    await supabase.auth.signInWithOAuth({ provider })
  }

  const signOut = async () => {
    await supabase.auth.signOut()
  }

  return (
    <div style={{display:'flex', alignItems:'center', gap:8}}>
      {user ? (
        <>
          <span style={{fontSize:12, color:'#555'}}>{user.email || user.user_metadata?.name}</span>
          <button onClick={signOut}>Logout</button>
        </>
      ) : (
        <>
          <button onClick={()=>signInWith('github')}>Login with GitHub</button>
          <button onClick={()=>signInWith('google')}>Login with Google</button>
        </>
      )}
    </div>
  )
}
