import jwksClient from 'jwks-rsa'
import jwt from 'jsonwebtoken'

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || process.env.SUPABASE_URL

if(!SUPABASE_URL){
  console.warn('SUPABASE_URL not set. Set VITE_SUPABASE_URL or SUPABASE_URL for function token verification.')
}

const client = jwksClient({
  jwksUri: `${SUPABASE_URL}/auth/v1/keys`,
  cache: true,
  cacheMaxEntries: 5,
  cacheMaxAge: 10 * 60 * 1000
})

function getKey(header, callback){
  client.getSigningKey(header.kid, function(err, key){
    if(err) return callback(err)
    const signingKey = key.getPublicKey()
    callback(null, signingKey)
  })
}

export async function requireUser(event){
  const auth = event.headers.authorization || event.headers.Authorization || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null
  if(!token) return { statusCode: 401, body: JSON.stringify({ error: 'Missing token' }) }

  try{
    const decoded = await new Promise((resolve, reject)=>{
      jwt.verify(token, getKey, { algorithms: ['RS256'] }, (err, decoded)=>{
        if(err) reject(err); else resolve(decoded)
      })
    })
    return { user: decoded }
  }catch(e){
    return { statusCode: 401, body: JSON.stringify({ error: 'Invalid token', details: String(e) }) }
  }
}
