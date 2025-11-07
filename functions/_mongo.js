import { MongoClient } from 'mongodb'

let client
let db

export async function getDb(){
  if(db) return db
  const uri = process.env.MONGODB_URI
  const dbName = process.env.MONGODB_DB
  if(!uri || !dbName) throw new Error('Missing MONGODB_URI or MONGODB_DB')
  client = new MongoClient(uri, { serverSelectionTimeoutMS: 5000 })
  await client.connect()
  db = client.db(dbName)
  return db
}
