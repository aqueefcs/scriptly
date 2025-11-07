import { getDb } from './_mongo.js'
import { ObjectId } from 'mongodb'
import { requireUser } from './_auth.js'

export async function handler(event){
  if(event.httpMethod !== 'GET') return { statusCode: 405, body: 'Method not allowed' }
  const id = event.queryStringParameters?.id
  if(!id) return { statusCode: 400, body: 'Missing id' }

  const auth = await requireUser(event) // optional: allow anon reads for public
  const user = auth.statusCode ? null : auth.user

  const db = await getDb()
  const doc = await db.collection('snippets').findOne({ _id: new ObjectId(id) })
  if(!doc) return { statusCode: 404, body: 'Not found' }

  const isOwner = user && user.sub === doc.ownerId
  if(doc.visibility !== 'public' && !isOwner){
    return { statusCode: 403, body: 'Forbidden' }
  }

  return { statusCode: 200, body: JSON.stringify(normalize(doc)) }
}

function normalize(doc){
  return {
    id: doc._id.toString(),
    title: doc.title,
    language: doc.language,
    code: doc.code,
    stdin: doc.stdin,
    visibility: doc.visibility,
    ownerId: doc.ownerId,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt
  }
}
