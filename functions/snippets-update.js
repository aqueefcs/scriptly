import { getDb } from './_mongo.js'
import { ObjectId } from 'mongodb'
import { requireUser } from './_auth.js'

export async function handler(event){
  if(event.httpMethod !== 'PUT' && event.httpMethod !== 'PATCH') return { statusCode: 405, body: 'Method not allowed' }
  const auth = await requireUser(event)
  if(auth.statusCode) return auth
  const user = auth.user

  const { id, title, language, code, stdin, visibility } = JSON.parse(event.body || '{}')
  if(!id) return { statusCode: 400, body: 'Missing id' }

  const db = await getDb()
  const coll = db.collection('snippets')
  const found = await coll.findOne({ _id: new ObjectId(id) })
  if(!found) return { statusCode: 404, body: 'Not found' }
  if(found.ownerId !== user.sub) return { statusCode: 403, body: 'Forbidden' }

  const upd = {
    ...(title!==undefined? {title}: {}),
    ...(language!==undefined? {language}: {}),
    ...(code!==undefined? {code}: {}),
    ...(stdin!==undefined? {stdin}: {}),
    ...(visibility!==undefined? {visibility}: {}),
    updatedAt: new Date()
  }
  await coll.updateOne({ _id: found._id }, { $set: upd })
  return { statusCode: 200, body: JSON.stringify({ ok: true }) }
}
