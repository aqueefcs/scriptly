import { supabase } from '../lib/supabaseClient'

async function authHeader(){
  const { data } = await supabase.auth.getSession()
  const token = data?.session?.access_token
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export async function createSnippet({ title, language, code, stdin, visibility='public' }){
  const headers = { 'Content-Type': 'application/json', ...(await authHeader()) }
  const res = await fetch('/api/snippets/create', {
    method: 'POST',
    headers,
    body: JSON.stringify({ title, language, code, stdin, visibility })
  })
  if(!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function getSnippet(id){
  const headers = { ...(await authHeader()) }
  const res = await fetch(`/api/snippets/get?id=${encodeURIComponent(id)}`, { headers })
  if(!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function updateSnippet(payload){
  const headers = { 'Content-Type': 'application/json', ...(await authHeader()) }
  const res = await fetch('/api/snippets/update', {
    method: 'PUT',
    headers,
    body: JSON.stringify(payload)
  })
  if(!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function deleteSnippet(id){
  const headers = { ...(await authHeader()) }
  const res = await fetch(`/api/snippets/delete?id=${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers
  })
  if(!res.ok) throw new Error(await res.text())
  return res.json()
}

export async function listRecentSnippets(limit=10, mode='public'){
  const headers = { ...(await authHeader()) }
  const res = await fetch(`/api/snippets/list?limit=${limit}&mode=${mode}`, { headers })
  if(!res.ok) throw new Error(await res.text())
  return res.json()
}
