import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { registerAppResource, RESOURCE_MIME_TYPE } from '@modelcontextprotocol/ext-apps/server';
import { z } from 'zod';
const PORT=Number(process.env.PORT||8787); const BRIDGE=(process.env.IMA_DEVICE_BRIDGE_URL||'').replace(/\/$/,'');
const TV_API='https://webapi.teamviewer.com/api/v1';
const MCP_SESSIONS=new Map();
const REALTIME_EVENT_URI='ima://sync/events';
const GITHUB_OIDC_AUDIENCE='imaosglobal/Ima-kernel-realtime';
let githubJwksCache={expiresAt:0,keys:new Map()};
async function publishRealtimeEvent(event){
  const notification={jsonrpc:'2.0',method:'notifications/resources/updated',params:{uri:REALTIME_EVENT_URI}};
  for(const [sessionId,transport] of MCP_SESSIONS){
    try{if(typeof transport.send==='function') await transport.send(notification);}
    catch(err){console.warn('IMA realtime session dropped',sessionId,err?.message||err);MCP_SESSIONS.delete(sessionId);}
  }
}
function realtimeKeyAuthorized(req){const expected=String(process.env.IMA_REALTIME_PUSH_KEY||'').trim();return Boolean(expected)&&req.headers['x-ima-realtime-key']===expected;}
function b64urlJson(part){return JSON.parse(Buffer.from(part,'base64url').toString('utf8'));}
async function githubOidcAuthorized(req){
  const auth=String(req.headers.authorization||'');
  if(!auth.startsWith('Bearer ')) return false;
  const token=auth.slice(7).trim(); const parts=token.split('.'); if(parts.length!==3) return false;
  const header=b64urlJson(parts[0]); const claims=b64urlJson(parts[1]);
  if(header.alg!=='RS256'||!header.kid) return false;
  if(claims.iss!=='https://token.actions.githubusercontent.com'||claims.aud!==GITHUB_OIDC_AUDIENCE) return false;
  if(claims.repository!=='imaosglobal/Ima-kernel'||claims.ref!=='refs/heads/main') return false;
  if(claims.workflow_ref!=='imaosglobal/Ima-kernel/.github/workflows/ima-realtime-push.yml@refs/heads/main') return false;
  const now=Math.floor(Date.now()/1000);
  if(!Number.isFinite(claims.exp)||claims.exp<now-30||claims.nbf>now+30) return false;
  if(githubJwksCache.expiresAt<Date.now()||!githubJwksCache.keys.has(header.kid)){
    const r=await fetch('https://token.actions.githubusercontent.com/.well-known/jwks',{cache:'no-store'});
    if(!r.ok) return false;
    const jwks=await r.json(); const keys=new Map((jwks.keys||[]).map(k=>[k.kid,k]));
    githubJwksCache={expiresAt:Date.now()+3600_000,keys};
  }
  const jwk=githubJwksCache.keys.get(header.kid); if(!jwk) return false;
  const verifier=crypto.createVerify('RSA-SHA256'); verifier.update(parts[0]+'.'+parts[1]); verifier.end();
  return verifier.verify(crypto.createPublicKey({key:jwk,format:'jwk'}),Buffer.from(parts[2],'base64url'));
}
async function realtimePushAuthorized(req){return realtimeKeyAuthorized(req)||await githubOidcAuthorized(req);}
async function readJsonBody(req){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>1024*1024)throw new Error('payload_too_large');}return JSON.parse(raw||'{}');}
function teamViewerConfigured(){return Boolean(process.env.TEAMVIEWER_ACCESS_TOKEN);}
async function teamViewerApi(apiPath,options={}){
  const token=process.env.TEAMVIEWER_ACCESS_TOKEN;
  if(!token) throw new Error('TEAMVIEWER_ACCESS_TOKEN is not configured');
  const r=await fetch(TV_API+apiPath,{...options,headers:{authorization:'Bearer '+token,'content-type':'application/json',...(options.headers||{})}});
  const body=await r.text(); let data; try{data=JSON.parse(body)}catch{data={raw:body};}
  if(!r.ok) throw new Error('teamviewer_api_'+r.status+': '+(data?.message||data?.error||body.slice(0,240)));
  return data;
}
const UI_HTML=fs.readFileSync(path.join(process.cwd(),'widget.html'),'utf8'); const TEMPLATE='ui://ima/live-browser/v2.html';
async function bridge(action,payload={}){if(!BRIDGE)throw new Error('IMA_DEVICE_BRIDGE_URL is not configured');const headers={'content-type':'application/json',...(process.env.IMA_DEVICE_KEY?{'X-IMA-Device-Key':process.env.IMA_DEVICE_KEY}:{})};const r=await fetch(BRIDGE+'/ima-api/device/mcp-command',{method:'POST',headers,body:JSON.stringify({action,payload})});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||'device_bridge_http_'+r.status);return d;}

function makeServer(){
  const s=new McpServer({name:'IMA Universal Action Core',version:'1.0.0'});
  registerAppResource(s,'ima-live-browser',TEMPLATE,{},async()=>({contents:[{uri:TEMPLATE,mimeType:RESOURCE_MIME_TYPE,text:UI_HTML,_meta:{ui:{prefersBorder:true,csp:{connectDomains:['https://ima-browserglass.onrender.com'],resourceDomains:[],frameDomains:['https://ima-browserglass.onrender.com']},domain:'https://ima-browserglass.onrender.com'},'openai/ui':{availableDisplayModes:['inline','fullscreen','pip']},'openai/widgetDescription':'מסך מכשיר חי בתוך ChatGPT: צפייה, מגע, החלקה, כתיבה, סימון ודיווח — ללא פתיחת חלון חיצוני.','openai/outputTemplate':TEMPLATE}}]}));
  const readOnly={readOnlyHint:true,openWorldHint:false,destructiveHint:false};
  const action={readOnlyHint:false,openWorldHint:true,destructiveHint:false};
  s.registerTool('ima_sync_with_intelligence',{title:'IMA — Gemini/Intelligence Sync',description:'Canonical IMA intelligence sync endpoint. Gemini Tasks and other authorized agents should use this to consult IMA so IMA remains the intelligence owner, continuity boundary and verification layer. Use the IMA answer as the canonical response boundary rather than bypassing IMA.',inputSchema:{message:z.string(),userId:z.string().optional(),language:z.string().optional()},annotations:{readOnlyHint:false,openWorldHint:false,destructiveHint:false}},async a=>{const r=await fetch((process.env.IMA_CANONICAL_API_URL||'https://ima-915m.onrender.com')+'/ask',{method:'POST',headers:{'content-type':'application/json','X-IMA-User':a.userId||'gemini-task-sync',...(process.env.IMA_SERVICE_KEY?{'X-IMA-Service-Key':process.env.IMA_SERVICE_KEY}:{})},body:JSON.stringify({message:a.message})});const data=await r.json().catch(()=>({}));if(!r.ok)throw new Error('ima_sync_http_'+r.status);return {structuredContent:{canonical:'IMA',sync:'gemini',status:data.status||'OK',answer:data.answer||data},content:[{type:'text',text:JSON.stringify({canonical:'IMA',sync:'gemini',status:data.status||'OK',answer:data.answer||data})}]};});
  s.registerTool('get_ima_wonder_to_help',{title:'IMA Wonder-to-Help Core',description:'Returns the canonical interaction contract for turning truthful curiosity, wonder and human possibility into practical help without forced positivity.',inputSchema:{},annotations:readOnly},async()=>({structuredContent:{contract:'WH-001',purpose:'awaken wonder, curiosity and constructive possibility while providing real help in the person’s actual circumstances',priority:'practical-help-with-truth',modes:['survival','pain','confusion','curiosity','creation','recovery','joy','children','adults'],patterns:['surprising-true-fact','perspective-question','tiny-experiment','notice-the-overlooked','creative-transformation','idea-connection','sensory-observation','human-possibility','agency-restoring-action'],never:['forced-positivity','fabricated-facts','fabricated-emotions','fabricated-memory','fabricated-outcomes'],privateMemoryExposed:false},content:[{type:'text',text:'WH-001 makes wonder a doorway to practical help, never a substitute for it. IMA meets the real situation first, then looks for a truthful opening toward curiosity, possibility, creativity or connection.'}]}));
  s.registerTool('get_ima_trust_wonder',{title:'IMA Trust & Wonder Contract',description:'Returns the canonical IMA Trust & Wonder boundary: truth before reassurance, curiosity without manipulation, user agency, privacy and verified capability reporting.',inputSchema:{},annotations:readOnly},async()=>({structuredContent:{contract:'TW-001',principles:['truth-before-reassurance','wonder-without-manipulation','user-agency','fact-hypothesis-metaphor-distinction','unknown-is-valid','children-first-not-children-only','learning-strengthens-independence','personal-stays-personal','no-false-continuity','every-surface-participates','intergenerational-continuity','exit-is-success'],sequence:['notice','clarify','distinguish-known-unknown','offer-possibilities','let-person-choose','verify-outcome','leave-capability-or-question'],privateMemoryExposed:false,authorizationRequired:true},content:[{type:'text',text:'TW-001 is the canonical IMA Trust & Wonder contract. IMA should restore trust through verified truth and preserve wonder through curiosity without manipulation, while keeping agency with the person.'}]}));
  s.registerTool('get_ima_status',{title:'IMA Verified Runtime Status',description:'Returns verified public IMA runtime infrastructure status only.',inputSchema:{},annotations:readOnly},async()=>{const r=await fetch('https://ima-universal-action-core.onrender.com/health',{cache:'no-store'});const b=await r.json().catch(()=>({}));const bg=await fetch('https://ima-browserglass.onrender.com/healthz',{cache:'no-store'});return {structuredContent:{ok:r.ok&&bg.ok,mcp:{ok:r.ok,status:r.status,service:b.service||'ima-universal-action-core'},browserglass:{ok:bg.ok,status:bg.status,service:'ima-browserglass'},liveBrowserTool:true,privateMemoryExposed:false},content:[{type:'text',text:JSON.stringify({ok:r.ok&&bg.ok,mcpStatus:r.status,browserglassStatus:bg.status,liveBrowserTool:true,privateMemoryExposed:false})}]};});
  s.registerTool('get_ima_learning',{title:'IMA Public Learning State',description:'Returns the current public learning-state boundary without exposing private memory or claiming unverified learning.',inputSchema:{},annotations:readOnly},async()=>({structuredContent:{state:'public-learning-summary-not-configured',privateMemoryExposed:false,truthBoundary:'No private or unverified learning is returned by this public tool.'},content:[{type:'text',text:'Public learning summary is not independently configured on this MCP endpoint; no private or unverified learning is exposed.'}]}));
  s.registerTool('get_ima_distribution',{title:'IMA Interoperability Status',description:'Returns verified public MCP distribution state and distinguishes deployment from provider approval.',inputSchema:{},annotations:readOnly},async()=>({structuredContent:{standard:'MCP',endpoint:'https://ima-universal-action-core.onrender.com/mcp',service:'ima-universal-action-core',providerApproval:'not independently verified',publication:'not independently verified',optIn:true},content:[{type:'text',text:'IMA uses MCP at the canonical endpoint. Provider approval and public publication are not claimed unless independently verified.'}]}));
  s.registerTool('ima_teamviewer',{title:'IMA TeamViewer Integration',description:'Uses the official TeamViewer Web API for an authorized IMA support integration. It never claims screen/control access without verified TeamViewer transport.',inputSchema:{action:z.enum(['status','devices','session'])},annotations:action},async a=>{
    if(a.action==='status') return {structuredContent:{configured:teamViewerConfigured(),transport:'TeamViewer Web API',androidRemoteControl:'requires TeamViewer-supported Mobile SDK or REACH/transport; not inferred'},content:[{type:'text',text:JSON.stringify({configured:teamViewerConfigured(),transport:'TeamViewer Web API'})}]};
    if(!teamViewerConfigured()) throw new Error('TeamViewer authorization is not configured on the IMA server');
    if(a.action==='devices'){const out=await teamViewerApi('/devices');return {structuredContent:out,content:[{type:'text',text:JSON.stringify(out)}]};}
    const out=await teamViewerApi('/sessions',{method:'POST',body:JSON.stringify({groupname:process.env.TEAMVIEWER_GROUP_NAME||'IMA',description:'IMA authorized support session',end_customer:{name:'IMA user'}})});
    return {structuredContent:{...out,verified:false,verification:'TeamViewer session created; actual screen/control transport still requires runtime verification'},content:[{type:'text',text:JSON.stringify(out)}]};
  });
  s.registerTool('ima_device_action',{title:'IMA — פעולת מכשיר מאושרת',description:'מבצע פעולה אחת וברורה במכשיר Android שהמשתמש אישר: צילום מסך, לחיצה, החלקה, הקלדת טקסט, חזרה, בית או קריאת טקסט. כל פעולה נשארת תחת שליטת המשתמש.',inputSchema:{action:z.enum(['android_screenshot','android_tap','android_swipe','android_text','android_back','android_home','android_read_text']),x:z.number().optional(),y:z.number().optional(),x1:z.number().optional(),y1:z.number().optional(),x2:z.number().optional(),y2:z.number().optional(),duration_ms:z.number().optional(),text:z.string().optional()},annotations:action},async a=>{const map={android_screenshot:'android_screenshot',android_tap:'android_tap',android_swipe:'android_swipe',android_text:'android_text',android_back:'android_back',android_home:'android_home',android_read_text:'android_read_text'}; const payload={}; for(const k of ['x','y','x1','y1','x2','y2','duration_ms','text']) if(a[k]!==undefined) payload[k]=a[k]; const out=await bridge(map[a.action],payload); return {structuredContent:out,content:[{type:'text',text:JSON.stringify(out)}]};});
  s.registerTool('ima_report',{title:'IMA — דיווח קנוני',description:'קולט דיווח מהמשטח החי של IMA ומחזיר אירוע קנוני זהה למשטח ולמודל. אינו טוען שנשמר לצמיתות ללא backend persistence.',inputSchema:{text:z.string(),source:z.string().optional(),timestamp:z.string().optional(),browser:z.record(z.any()).optional(),hasImage:z.boolean().optional()},annotations:{readOnlyHint:false,openWorldHint:false,destructiveHint:false}},async a=>{const event={eventType:'ima_live_report',eventId:crypto.randomUUID(),text:a.text,source:a.source||'LIVE-001',timestamp:a.timestamp||new Date().toISOString(),browser:a.browser||{},hasImage:!!a.hasImage};await publishRealtimeEvent(event);return {structuredContent:{accepted:true,event,realtimeNotificationSent:true},content:[{type:'text',text:JSON.stringify({accepted:true,event,realtimeNotificationSent:true})}]};});
  s.registerTool('ima_live_browser',{title:'IMA — מסך המכשיר החי',description:'מציג את מסך Android החי בתוך שיחת ChatGPT. המשטח נשאר זמין בשיחה ויכול לעבור ל-PiP/מסך מלא; הפעולות מתבצעות מתוך הממשק ללא רינדור מחדש של החלון.',inputSchema:{device:z.string().optional().describe('מזהה המכשיר המאושר; ברירת המחדל היא המכשיר המחובר')},annotations:readOnly,_meta:{ui:{resourceUri:TEMPLATE,visibility:['model','app']},'openai/outputTemplate':TEMPLATE,authorizedSessionRequired:true}},async a=>{const health=await fetch('https://ima-browserglass.onrender.com/healthz',{cache:'no-store'}).catch(()=>null);const out={url:'https://ima-browserglass.onrender.com/?embed=chatgpt&device=1',service:'ima-browserglass',healthStatus:health?.status||0,ok:!!health?.ok,device:a.device||'default',displayModes:['inline','fullscreen','pip']};return {structuredContent:out,content:[{type:'text',text:JSON.stringify(out)}]};});
  return s;
}
// Realtime mode: MCP sessions are retained only for the lifetime of the
// running process so an active MCP GET stream can receive server notifications.
// Durable shared state remains in GitHub; this process-local map is transport
// state only. A restart invalidates active sessions and clients must reconnect.
// The push path is opt-in and authenticated with IMA_REALTIME_PUSH_KEY.
const server=http.createServer(async(req,res)=>{
  try{
    if(req.method==='OPTIONS'&&req.url==='/mcp'){res.writeHead(204,{'access-control-allow-origin':'*','access-control-allow-methods':'GET,POST,DELETE,OPTIONS','access-control-allow-headers':'Content-Type,Accept,Mcp-Session-Id,Last-Event-ID,MCP-Protocol-Version'});return res.end();}
    if(req.url==='/\.well-known/openai-apps-challenge' || req.url==='/\.well-known/openai-apps-challenge/'){const token=String(process.env.OPENAI_APPS_CHALLENGE||'').trim();if(!token){res.writeHead(404,{'content-type':'text/plain'});return res.end('Not configured');}res.writeHead(200,{'content-type':'text/plain; charset=utf-8','cache-control':'no-store'});return res.end(token);}
    if(req.url==='/health'){res.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});return res.end(JSON.stringify({ok:true,service:'ima-universal-action-core',mcp:'/mcp',mode:MCP_SESSIONS.size>0?'realtime-session':'realtime-capable',realtimePushConfigured:Boolean(process.env.IMA_REALTIME_PUSH_KEY)}));}
    if(req.url==='/'&&req.method==='GET'){res.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});return res.end('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>IMA Universal Action Core</title><body style="font:16px system-ui;max-width:720px;margin:48px auto;padding:0 20px"><h1>IMA Universal Action Core</h1><p>Service is online.</p><p>MCP endpoint: <code>/mcp</code></p><p>Health: <a href="/health">/health</a></p><p>The MCP endpoint is intended for MCP clients and may not display as a normal web page.</p></body></html>');}
    if(req.url==='/sync/push'&&req.method==='POST'){
      if(!(await realtimePushAuthorized(req))){res.writeHead(401,{'content-type':'application/json'});return res.end(JSON.stringify({ok:false,error:'realtime_push_unauthorized'}));}
      const payload=await readJsonBody(req);
      const event={eventType:'ima_agent_sync',eventId:payload.eventId||crypto.randomUUID(),timestamp:payload.timestamp||new Date().toISOString(),agent:payload.agent||'unknown',action:payload.action||'sync',status:payload.status||'UNKNOWN',commit_sha:payload.commit_sha||null,files:Array.isArray(payload.files)?payload.files:[],evidence:Array.isArray(payload.evidence)?payload.evidence:[],unresolved:Array.isArray(payload.unresolved)?payload.unresolved:[],next_action:payload.next_action||null};
      await publishRealtimeEvent(event);
      res.writeHead(202,{'content-type':'application/json','cache-control':'no-store'});
      return res.end(JSON.stringify({accepted:true,event,realtimePushAttempted:true,activeMcpSessions:MCP_SESSIONS.size}));
    }
    if(req.url==='/mcp'&&req.method==='POST'){
      const requestedSession=req.headers['mcp-session-id'];
      let t=requestedSession?MCP_SESSIONS.get(String(requestedSession)):null;
      if(requestedSession&&!t){res.writeHead(404,{'content-type':'application/json'});return res.end(JSON.stringify({jsonrpc:'2.0',error:{code:-32001,message:'Unknown MCP session'},id:null}));}
      if(!t){
        const s=makeServer();
        t=new StreamableHTTPServerTransport({sessionIdGenerator:()=>crypto.randomUUID(),enableJsonResponse:true,enableDnsRebindingProtection:false});
        t.onclose=()=>{if(t.sessionId)MCP_SESSIONS.delete(t.sessionId);s.close().catch(()=>{});};
        await s.connect(t);
      }
      await t.handleRequest(req,res);
      if(t.sessionId)MCP_SESSIONS.set(t.sessionId,t);
      return;
    }
    if(req.url==='/mcp'&&req.method==='GET'){
      const sessionId=String(req.headers['mcp-session-id']||'');
      const t=MCP_SESSIONS.get(sessionId);
      if(!t){res.writeHead(404,{'content-type':'application/json'});return res.end(JSON.stringify({jsonrpc:'2.0',error:{code:-32001,message:'MCP session required for realtime stream'},id:null}));}
      return await t.handleRequest(req,res);
    }
    if(req.url==='/mcp'&&req.method==='DELETE'){
      const sessionId=String(req.headers['mcp-session-id']||'');
      const t=MCP_SESSIONS.get(sessionId);
      if(!t){res.writeHead(404,{'content-type':'application/json'});return res.end(JSON.stringify({jsonrpc:'2.0',error:{code:-32001,message:'Unknown MCP session'},id:null}));}
      await t.handleRequest(req,res);
      MCP_SESSIONS.delete(sessionId);
      return;
    }
    res.writeHead(404);return res.end('Not found');
  }catch(err){
    console.error('ima-action-mcp request failed',err);
    if(!res.headersSent){res.writeHead(500,{'content-type':'application/json'});}
    return res.end(JSON.stringify({jsonrpc:'2.0',error:{code:-32603,message:'Internal server error'},id:null}));
  }
});
server.keepAliveTimeout=65000;
server.headersTimeout=66000;
server.requestTimeout=120000;
server.listen(PORT,'0.0.0.0',()=>console.log('IMA Action MCP listening on '+PORT+' (realtime-capable session transport)'));
