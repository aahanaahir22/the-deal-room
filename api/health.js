// Lightweight, public release check (does not ping a database or expose secrets).
export default function handler(req,res){
 res.setHeader('Cache-Control','no-store');
 res.setHeader('X-Content-Type-Options','nosniff');
 if(req.method!=='GET'){res.setHeader('Allow','GET');return res.status(405).json({error:'Method not allowed'})}
 const sha=process.env.VERCEL_GIT_COMMIT_SHA;
 return res.status(200).json({status:'ok',release:'4.0',commit:/^[a-f0-9]{40}$/.test(sha||'')?sha:null,workspaceConfigured:!!process.env.DEAL_ROOM_DATABASE_URL,mode:'release-liveness'});
}
