export async function handler(event) {
  try{
    const { source, language_id, stdin } = JSON.parse(event.body || '{}')
    const JUDGE0_BASE = process.env.JUDGE0_BASE || 'https://ce.judge0.com'
    // create submission
    const create = await fetch(`${JUDGE0_BASE}/submissions?base64_encoded=false&wait=false`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source_code: source, language_id, stdin })
    })
    const { token } = await create.json()

    // poll
    let result = null
    for(let i=0;i<20;i++){
      await new Promise(r=>setTimeout(r, 500))
      const res = await fetch(`${JUDGE0_BASE}/submissions/${token}?base64_encoded=false`)
      result = await res.json()
      if(result.status && result.status.id > 2) break; // >2 means finished/compiled/run
    }

    return { statusCode: 200, body: JSON.stringify(result || {}) }
  }catch(e){
    return { statusCode: 500, body: JSON.stringify({ error: String(e) }) }
  }
}
