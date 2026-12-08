import { clean, validate, retryKey } from './contact.mjs';
import { assets } from './assets.mjs';

const secure = { 'x-robots-tag':'noindex, nofollow', 'x-content-type-options':'nosniff', 'referrer-policy':'same-origin' };
async function digest(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2,'0')).join('');
}
async function contact(request, env, url) {
  const json = request.headers.get('content-type')?.includes('application/json');
  const done = (status,payload) => json
    ? Response.json(payload,{status,headers:{...secure,'cache-control':'no-store'}})
    : new Response(null,{status:303,headers:{...secure,location:status<300?'/contact/thanks/':'/contact/?error='+encodeURIComponent(payload.error)}});
  const origin=request.headers.get('origin');
  if (origin && origin!==url.origin) return done(403,{ok:false,error:'invalid'});
  try {
    if (Number(request.headers.get('content-length'))>20000) return done(413,{ok:false,error:'invalid'});
    const reader=request.body?.getReader();
    if(!reader) return done(400,{ok:false,error:'invalid'});
    const decoder=new TextDecoder();
    let raw='', size=0;
    for (;;) {
      const {done,value}=await reader.read();
      if(done) break;
      size+=value.byteLength;
      if(size>20000){ await reader.cancel(); return new Response(null,{status:413,headers:secure}); }
      raw+=decoder.decode(value,{stream:true});
    }
    raw+=decoder.decode();
    const body = json ? JSON.parse(raw) : Object.fromEntries(new URLSearchParams(raw));
    if (!body || typeof body!=='object') return done(400,{ok:false,error:'invalid'});
    if (clean(body.company_site,200)) return done(200,{ok:true,test:true});
    const {v,errors}=validate(body);
    if (Object.keys(errors).length) return done(400,{ok:false,error:'invalid'});
    if (!env.DB) return done(503,{ok:false,error:'unavailable'});
    const now=Date.now();
    const client=await digest(new Date(now).toISOString().slice(0,10)+':'+(request.headers.get('cf-connecting-ip')||'preview'));
    const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM stage_inquiries WHERE client_hash = ? AND created_at > ?').bind(client,now-600000).first();
    if (count.n>=10) return done(429,{ok:false,error:'rate_limited'});
    const id=retryKey(body.submission_id)||crypto.randomUUID();
    await env.DB.batch([
      env.DB.prepare('DELETE FROM stage_inquiries WHERE created_at < ?').bind(now-604800000),
      env.DB.prepare('INSERT OR IGNORE INTO stage_inquiries (id,type,created_at,client_hash) VALUES (?,?,?,?)').bind(id,v.type,now,client),
    ]);
    return done(200,{ok:true,test:true});
  } catch(error) {
    if (error instanceof SyntaxError) return done(400,{ok:false,error:'invalid'});
    return done(503,{ok:false,error:'unavailable'});
  }
}
export default { async fetch(request,env) {
  const url=new URL(request.url);
  if(url.pathname==='/api/contact'&&request.method==='POST') return contact(request,env,url);
  if(!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers:secure});
  if(url.pathname==='/robots.txt') return new Response('User-agent: *\nDisallow: /\n',{headers:{...secure,'content-type':'text/plain'}});
  const p=url.pathname;
  const asset=assets[p]||assets[p.replace(/\/?$/,'/index.html')];
  const [kind,bytes]=asset||assets['/404.html'];
  const header={...secure,'content-type':kind,'cache-control':p.startsWith('/_astro/')?'private, max-age=86400':'no-cache'};
  return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(bytes),c=>c.charCodeAt(0)),{status:asset?200:404,headers:header});
}};
