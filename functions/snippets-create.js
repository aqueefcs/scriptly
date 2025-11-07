import { getDb } from './_mongo.js'
import { requireUser } from './_auth.js'

export async function handler(event){
  if(event.httpMethod !== 'POST') return { statusCode: 405, body: 'Method not allowed' }
  const auth = await requireUser(event)
  if(auth.statusCode) return auth
  const user = auth.user

  const { title, language, code, stdin, visibility='public' } = JSON.parse(event.body || '{}')
  const doc = {
    title: title || '',
    language: language || 'javascript',
    code: code || '',
    stdin: stdin || '',
    visibility,
    ownerId: user.sub,
    ownerEmail: user.email || null,
    createdAt: new Date(),
    updatedAt: new Date()
  }

  const db = await getDb()
  const res = await db.collection('snippets').insertOne(doc)
  return { statusCode: 200, body: JSON.stringify({ id: str(res.insertedId), ...doc }) }
}

function str(id){ return (id && id.toString()) || null }
