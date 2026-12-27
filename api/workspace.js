import {neon} from '@neondatabase/serverless';
import {randomBytes,createHash,scrypt as scryptCb,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {newDeal,mutate,canRead,customerView,RuleError,str,num} from '../enterprise/workspace-model.js';
const scrypt=promisify(scryptCb),hash=x=>createHash('sha256').update(x).digest('hex'),token=()=>randomBytes(32).toString('base64url'),ttl=8*60*60;
const ok=(x,m,status=400)=>{if(!x)throw new RuleError(m,status)};
const uuid=x=>{ok(typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x),'Invalid identifier');return x};
const handle=x=>{const v=str(x,40,3).toLowerCase();ok(/^[a-z0-9][a-z0-9_.-]{2,39}$/.test(v),'Use 3–40 letters, numbers, dots, dashes or underscores');return v};
const pw=async p=>{ok(typeof p==='string'&&p.length>=12&&p.length<=128,'Use a 12–128 character password');const salt=randomBytes(16).toString('hex'),key=await scrypt(p,salt,64);return salt+':'+key.toString('hex')};
const compare=async(p,h)=>{if(typeof p!=='string'||p.length>128)return false;const [salt,expected]=(h||'0'.repeat(32)+':'+ '0'.repeat(128)).split(':');const key=await scrypt(p,salt,64);return timingSafeEqual(key,Buffer.from(expected,'hex'))&&!!h};
const cookieValue=req=>(req.headers.cookie||'').split(';').map(s=>s.trim()).find(x=>x.startsWith('dr_session='))?.slice(11);
const secureCookie=(raw,max=ttl)=>'dr_session='+raw+'; Path=/; Max-Age='+max+'; HttpOnly; Secure; SameSite=Strict';
const safeJson=(res,status,data)=>res.status(status).json(data);
const SQL=()=>{ok(process.env.DEAL_ROOM_DATABASE_URL,'Private workspace has not been configured',503);return neon(process.env.DEAL_ROOM_DATABASE_URL)};
export default async function handler(req,res){
 res.setHeader('Cache-Control','no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');
 try{
  if(req.method!=='GET'&&req.method!=='POST'){res.setHeader('Allow','GET, POST');throw new RuleError('Method not allowed',405)}
  const sql=SQL(),query=(s,p=[])=>sql.query(s,p);
  const raw=cookieValue(req),user=raw&&/^[A-Za-z0-9_-]{43}$/.test(raw)?(await query('SELECT u.id,u.handle FROM dr_sessions s JOIN dr_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()',[hash(raw)]))[0]:null;
  if(req.method==='GET'){
    if(!user)return safeJson(res,200,{configured:true,user:null});
    const members=await query('SELECT m.org_id,m.role,m.deal_id,o.name FROM dr_members m JOIN dr_orgs o ON o.id=m.org_id WHERE m.user_id=$1 AND m.active ORDER BY o.name',[user.id]);
    const deals=await query("SELECT d.id,d.org_id,d.title,d.version,d.updated_at,m.role FROM dr_members m JOIN dr_deals d ON d.org_id=m.org_id WHERE m.user_id=$1 AND m.active AND (m.role<>'buyer' OR m.deal_id=d.id) ORDER BY d.updated_at DESC LIMIT 200",[user.id]);
    if(req.query?.id){const id=uuid(req.query.id),d=(await query("SELECT d.*,m.role,m.deal_id,m.active,m.user_id FROM dr_deals d JOIN dr_members m ON m.org_id=d.org_id WHERE d.id=$1 AND m.user_id=$2 AND m.active AND (m.role<>'buyer' OR m.deal_id=d.id)",[id,user.id]))[0];ok(d,'Deal not found',404);const view=d.role==='buyer'?customerView(d):{id:d.id,title:d.title,org_id:d.org_id,state:d.state,version:d.version,role:d.role};return safeJson(res,200,{user,deal:view})}
    return safeJson(res,200,{user,members,deals});
  }
  const host=req.headers.host,origin=req.headers.origin;ok(typeof host==='string'&&typeof origin==='string'&&origin==='https://'+host,'Same-origin request required',403);
  ok(String(req.headers['content-type']||'').startsWith('application/json'),'JSON required',415);let body=req.body; if(typeof body==='string')body=JSON.parse(body);ok(body&&typeof body==='object'&&!Array.isArray(body)&&JSON.stringify(body).length<35000,'Invalid or oversized request',413);
  const {action}=body,ip=String(req.headers['x-real-ip']||req.headers['x-vercel-forwarded-for']||'unknown').slice(0,100);
  async function limit(key,max){const row=(await query("INSERT INTO dr_limits(key,window_start,hits) VALUES($1,now(),1) ON CONFLICT(key) DO UPDATE SET hits=CASE WHEN dr_limits.window_start<now()-interval '15 minutes' THEN 1 ELSE dr_limits.hits+1 END,window_start=CASE WHEN dr_limits.window_start<now()-interval '15 minutes' THEN now() ELSE dr_limits.window_start END RETURNING hits",[hash(key)]))[0];ok(row.hits<=max,'Too many requests. Try again in 15 minutes.',429)}
  await limit('request:'+ip,150);
  async function session(id){const raw=token();await query("INSERT INTO dr_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '8 hours')",[hash(raw),id]);res.setHeader('Set-Cookie',secureCookie(raw));return safeJson(res,200,{ok:true})}
  if(action==='register'){
   await limit('register:'+ip,5);const login=handle(body.handle),password=await pw(body.password);
   const invitation=String(body.invite||'').trim();let row;
   if(invitation){ok(/^[A-Za-z0-9_-]{43}$/.test(invitation),'Invalid invitation');const result=await query("WITH claim AS (UPDATE dr_invites SET used_at=now() WHERE token_hash=$1 AND used_at IS NULL AND NOT revoked AND expires_at>now() RETURNING org_id,role,deal_id),created AS (INSERT INTO dr_users(handle,password_hash) SELECT $2,$3 FROM claim RETURNING id),membership AS (INSERT INTO dr_members(org_id,user_id,role,deal_id) SELECT claim.org_id,created.id,claim.role,claim.deal_id FROM claim,created RETURNING user_id) SELECT user_id id FROM membership",[hash(invitation),login,password]);row=result[0];ok(row,'Invitation invalid, expired or already used',409)}
   else {const org=str(body.org,100,2);row=(await query("WITH u AS (INSERT INTO dr_users(handle,password_hash) VALUES($1,$2) RETURNING id),o AS (INSERT INTO dr_orgs(name) VALUES($3) RETURNING id),m AS (INSERT INTO dr_members(org_id,user_id,role) SELECT o.id,u.id,'owner' FROM o,u RETURNING user_id) SELECT user_id id FROM m",[login,password,org]))[0]}
   return session(row.id);
  }
  if(action==='login'){const login=handle(body.handle);await limit('login:'+login+':'+ip,12);const u=(await query('SELECT id,password_hash FROM dr_users WHERE handle=$1',[login]))[0];ok(await compare(body.password,u?.password_hash),'Invalid sign-in',401);return session(u.id)}
  ok(user,'Sign in required',401);
  if(action==='logout'){await query('DELETE FROM dr_sessions WHERE token_hash=$1',[hash(raw)]);res.setHeader('Set-Cookie',secureCookie('',0));return safeJson(res,200,{ok:true})}
  if(action==='create'){
  const orgId=uuid(body.org),m=(await query("SELECT role FROM dr_members WHERE org_id=$1 AND user_id=$2 AND active",[orgId,user.id]))[0];ok(m&&['owner','seller'].includes(m.role),'Not allowed',403);const d=(await query('INSERT INTO dr_deals(org_id,title,state) SELECT $1,$2,$3::jsonb WHERE (SELECT count(*) FROM dr_deals WHERE org_id=$1)<100 RETURNING id',[orgId,str(body.title,150,2),JSON.stringify(newDeal(body.budget))]))[0];ok(d,'Organization deal limit reached',409);return safeJson(res,201,{id:d.id})}
  if(action==='invite'){const org=uuid(body.org),m=(await query('SELECT role FROM dr_members WHERE org_id=$1 AND user_id=$2 AND active',[org,user.id]))[0];ok(m?.role==='owner','Workspace owner required',403);ok(['seller','finance','technical','procurement','buyer'].includes(body.role),'Invalid role');const deal=body.role==='buyer'?uuid(body.deal):null;if(deal)ok((await query('SELECT id FROM dr_deals WHERE org_id=$1 AND id=$2',[org,deal])).length,'Deal not found',404);const raw=token(),r=await query("INSERT INTO dr_invites(token_hash,org_id,role,deal_id,expires_at,created_by) SELECT $1,$2,$3,$4,now()+interval '24 hours',$5 WHERE (SELECT count(*) FROM dr_invites WHERE org_id=$2 AND used_at IS NULL AND NOT revoked AND expires_at>now())<50 RETURNING token_hash",[hash(raw),org,body.role,deal,user.id]);ok(r.length,'Invitation limit reached',409);return safeJson(res,201,{invite:raw,expires:'24 hours',role:body.role})}
  if(action==='revoke-invites'){const org=uuid(body.org),m=(await query('SELECT role FROM dr_members WHERE org_id=$1 AND user_id=$2 AND active',[org,user.id]))[0];ok(m?.role==='owner','Owner required',403);await query('UPDATE dr_invites SET revoked=true WHERE org_id=$1 AND used_at IS NULL',[org]);return safeJson(res,200,{ok:true})}
  if(action==='members'){const org=uuid(body.org),m=(await query('SELECT role FROM dr_members WHERE org_id=$1 AND user_id=$2 AND active',[org,user.id]))[0];ok(m?.role==='owner','Owner required',403);return safeJson(res,200,{members:await query('SELECT m.user_id,m.role,m.active,m.deal_id,u.handle FROM dr_members m JOIN dr_users u ON u.id=m.user_id WHERE m.org_id=$1 ORDER BY u.handle',[org])})}
  if(action==='revoke-member'){const org=uuid(body.org),target=uuid(body.user),m=(await query('SELECT role FROM dr_members WHERE org_id=$1 AND user_id=$2 AND active',[org,user.id]))[0];ok(m?.role==='owner'&&target!==user.id,'Owner required; cannot revoke self',403);await query("UPDATE dr_members SET active=false WHERE org_id=$1 AND user_id=$2 AND role<>'owner'",[org,target]);return safeJson(res,200,{ok:true})}
  if(action==='mutate'){const id=uuid(body.id),d=(await query("SELECT d.*,m.role,m.deal_id,m.active,m.user_id FROM dr_deals d JOIN dr_members m ON d.org_id=m.org_id WHERE d.id=$1 AND m.user_id=$2 AND m.active AND (m.role<>'buyer' OR m.deal_id=d.id)",[id,user.id]))[0];ok(d&&canRead(d,d),'Deal not found',404);ok(Number.isInteger(body.version)&&body.version===d.version,'Stale workspace; reload',409);
  const updated=await mutate(d.state,{role:d.role,user_id:user.id},body.event,body.payload||{});const r=await query('UPDATE dr_deals SET state=$1::jsonb,version=version+1,updated_at=now() WHERE id=$2 AND org_id=$3 AND version=$4 AND EXISTS(SELECT 1 FROM dr_members WHERE org_id=$3 AND user_id=$5 AND active AND role=$6) RETURNING version',[JSON.stringify(updated),id,d.org_id,d.version,user.id,d.role]);ok(r.length,'Concurrent change or revoked access; reload',409);return safeJson(res,200,{ok:true,version:r[0].version})}
  throw new RuleError('Unknown action');
 }catch(e){if(e?.code==='23505')return safeJson(res,409,{error:'Handle already in use or duplicate record'});if(e instanceof RuleError)return safeJson(res,e.status,{error:e.message});if(e instanceof SyntaxError)return safeJson(res,400,{error:'Invalid JSON'});console.error('Deal Room API failure',e?.code||e?.name||'unknown');return safeJson(res,500,{error:'Workspace request failed; no successful change was reported'});}
}
