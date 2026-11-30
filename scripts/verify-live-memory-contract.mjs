#!/usr/bin/env node
const BASE='https://ima-915m.onrender.com';

async function get(path, headers={}){
  const r=await fetch(BASE+path,{headers:{'Accept':'application/json'},cache:'no-store'});
  const body=await r.json().catch(()=>({}));
  if(!r.ok) throw new Error(`${path}: HTTP ${r.status} ${JSON.stringify(body)}`);
  return body;
}

const health=await get('/health');
if(health.status!=='ok') throw new Error('health check did not return status=ok');

const session=await get('/ima-api/session');
if(!session.token) throw new Error('session endpoint did not return a token');

const auth={Authorization:`Bearer ${session.token}`};
const consent=await get('/ima-api/memory/consent',auth);
const exported=await get('/ima-api/memory/export',auth);

if(consent.scope!=='user') throw new Error('memory consent scope is not user');
if(exported.scope!=='user' || !Array.isArray(exported.records)) throw new Error('memory export is not user-scoped');

console.log(JSON.stringify({
  check:'ima-live-memory-contract',
  health:'ok',
  session_scope:session.scope,
  consent_scope:consent.scope,
  consent_status:consent.consent?.status || null,
  export_scope:exported.scope,
  record_count:exported.records.length,
  write_operations:false
},null,2));
