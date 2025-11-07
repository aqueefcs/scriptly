import { getDb } from './_mongo.js'
import { requireUser } from './_auth.js'

export async function handler(event){
  if(event.httpMethod !== 'GET') return { statusCode: 405, body: 'Method not allowed' }
  const auth = await requireUser(event)
  const user = auth.statusCode ? null : auth.user

  const mode = event.queryStringParameters?.mode || 'public' // 'public' or 'mine'
  const limit = Math.min(parseInt(event.queryStringParameters?.limit || '10', 10), 50)

  const db = await getDb()
  const coll = db.collection('snippets')
  let query = { visibility: 'public' }
  if(mode === 'mine'){
    if(!user) return { statusCode: 401, body: 'Login required' }
    query = { ownerId: user.sub }
  }

  const docs = await coll.find(query).sort({ createdAt: -1 }).limit(limit).toArray()
  return { statusCode: 200, body: JSON.stringify(docs.map(d => ({ id: d._id.toString(), title: d.title, language: d.language, createdAt: d.createdAt, visibility: d.visibility }))) }
}
