// All recommendations are deterministic, versioned and inspectable. No probability
// or commercial outcome is inferred from missing evidence.
import { BASE, calculate } from './finance.js';
export const VERSION = '4.0';
export const CRITERIA = [
 ['pain','Business problem','Champion','What workflow is failing, and who experiences it?'],
 ['metrics','Measured baseline','Operations','What observed volumes, time, errors and cost establish a baseline?'],
 ['buyer','Economic buyer','Finance','Who can approve expenditure, and how was authority confirmed?'],
 ['champion','Internal champion','Champion','Who will advocate internally and what action demonstrates support?'],
 ['criteria','Decision criteria','Buyer','Which measurable outcomes determine acceptance?'],
 ['process','Decision process','Economic buyer','What are the evaluation stages, decision owner and deadline?'],
 ['paper','Paper / procurement process','Procurement','Which purchasing, legal and security reviews must be completed?'],
 ['competition','Alternative / incumbent','Buyer','What happens if no purchase is made; what alternatives are evaluated?'],
 ['security','Mandatory technical scope','Technical reviewer','Which requirements are mandatory and which capability was demonstrated?'],
 ['budget','Budget authority and ceiling','Finance','What approved first-year budget is available?'],
 ['objections','Outstanding objections','Seller','What objections remain and what would resolve them?'],
 ['timeline','Implementation timeline','Operations','What dependencies, owners and capacity establish a credible timeline?']
];
export const STATUS = ['missing','hypothesis','reported','verified','contradicted'];
const issue = (key,severity,condition,source,impact,action,owner) => ({key,severity,condition,source,impact,action,owner});
const text = (x,n=500) => typeof x==='string'?x.trim().slice(0,n):'';
export function diagnose(raw={}){
 const name=text(raw.name,150)||'Untitled opportunity', findings=[], matrix=[];
 const supplied=raw.evidence||{};
 for(const [key,label,owner,question] of CRITERIA){
  const e=supplied[key]||{}, claim=text(e.claim), source=text(e.source);
  let status=STATUS.includes(e.status)?e.status:'missing';
  if(status==='verified'&&(!claim||!source)) status='reported';
  matrix.push({key,label,owner,status,claim,source,question});
  if(status!=='verified'){
   const contradicted=status==='contradicted';
   findings.push(issue(key,contradicted?'high':key==='buyer'||key==='security'||key==='budget'?'high':'medium',label+': '+(contradicted?'contradicted':status==='missing'?'missing':status==='hypothesis'?'hypothesis only':'not independently verified'),source||'No supporting source recorded',contradicted?'Conflicting evidence prevents a defensible commitment.':'Unknown evidence; this is not proof of a negative outcome.',question,owner));
  }
 }
 const tech=['unknown','verified','blocked'].includes(raw.technical)?raw.technical:'unknown';
 const techEvidence=matrix.find(x=>x.key==='security');
 if(tech==='blocked')findings.push(issue('technical-veto','critical','Mandatory technical requirement cannot be met',techEvidence.source||'User-entered blocker; source not supplied','Current scope cannot be committed to.', 'Disqualify current scope or obtain documented, buyer-approved replacement requirement.','Technical reviewer'));
 else if(tech!=='verified'||techEvidence.status!=='verified')findings.push(issue('technical-validation','high','Technical capability has not been demonstrated',techEvidence.source||'No verified technical evidence','Implementation risk is unknown.','Run a scoped acceptance test and obtain technical sign-off.','Technical reviewer'));
 let finance=null;
 try { const f=calculate(raw.terms||BASE); finance={yearOneCost:f.y1.cost,yearOneCapacity:f.y1.benefit,yearOneCash:f.y1.cashBenefit,yearOneNet:f.y1.net,npv:f.npv,sellerContribution:f.total.margin,payback:f.payback,discount:f.p.discount,terms:f.p};
 if(f.y1.net<0)findings.push(issue('economics','high','First-year modeled capacity economics are negative','Financial assumptions (not observed actuals)','Modeled capacity value falls below buyer cost.','Reduce scope/cost or validate adoption and measured baseline.','Finance'));
 if(f.y1.cashBenefit<f.y1.cost)findings.push(issue('cash','medium','Modeled cash benefit does not cover first-year cost','Cash realization assumptions','Capacity released is not the same as cash saved.','Confirm whether the buyer needs cash savings or accepts capacity value.','Finance'));
 if(matrix.find(x=>x.key==='budget').status==='verified'){
  if(!Number.isFinite(raw.budget)||raw.budget<0)findings.push(issue('budget-invalid','high','Verified budget has no valid numeric ceiling','Budget claim','Commercial affordability cannot be assessed.','Record a valid ceiling and source.','Finance'));
  else if(f.y1.cost>raw.budget)findings.push(issue('budget-exceeded','high','Modeled first-year cost exceeds verified budget','Budget ceiling and model','Offer is outside recorded affordability.','Rescope or renegotiate; verify revised budget.','Finance'));
 }
 if(f.total.margin===null||f.total.margin<20)findings.push(issue('margin','high','Modeled seller contribution below 20% demo policy','Seller contribution assumptions','Offer may be commercially unattractive.','Review delivery costs or reprice against your policy.','Finance'));
 if(f.p.discount>15)findings.push(issue('discount','critical','Discount exceeds 15% demo policy','Offer assumptions','Offer is outside example commercial authority.','Reprice or obtain policy exception; never auto-approve.','Finance'));
 }catch(e){findings.push(issue('invalid-model','high','Financial assumptions cannot be calculated','Input validation: '+e.message,'Economic feasibility is unknown.','Correct invalid inputs before evaluating.','Finance'))}
 const sort={critical:0,high:1,medium:2};findings.sort((a,b)=>sort[a.severity]-sort[b.severity]);
 const recommendation=tech==='blocked'?'Disqualify current scope':findings.some(x=>['budget-exceeded','economics','margin','discount'].includes(x.key))?'Renegotiate / rescope':findings.some(x=>x.severity==='high'||x.severity==='critical')?'Postpone commitment':findings.length?'Pursue with conditions':'Pursue scoped pilot';
 return {version:VERSION,name,recommendation,findings,matrix,finance,verified:matrix.filter(x=>x.status==='verified').length,required:CRITERIA.length,limitations:'Decision support only. User-entered evidence is not independently authenticated; financial outputs are modeled assumptions. No win probability, customer result or approval is inferred.'};
}
const verified=(claim)=>({status:'verified',claim,source:'Fictional training case dossier'});
export const examples={
 hidden:{name:'Atlas · mandatory technical veto',technical:'blocked',budget:50000,terms:{...BASE,volume:750},evidence:{pain:verified('Manual RFQ handling delays buyers'),metrics:verified('750 RFQs monthly'),buyer:{status:'reported',claim:'CFO indicated interest',source:'Fictional discovery notes'},security:{status:'contradicted',claim:'Required certification unavailable',source:'Fictional technical review'}}},
 authority:{name:'Meridian · authority gap',technical:'unknown',budget:40000,terms:{...BASE,volume:700},evidence:{pain:verified('Duplicate requests create rework'),champion:verified('Operations manager scheduled a pilot meeting'),buyer:{status:'reported',claim:'Operations head supports proposal',source:'Fictional call notes'}}},
 cash:{name:'Northline · capacity is not cash',technical:'unknown',budget:30000,terms:{...BASE,volume:600,cashShare:0},evidence:{metrics:verified('600 RFQs monthly'),budget:verified('First-year ceiling $30,000'),pain:verified('Manual workflow backlog')}},
 budget:{name:'Cedar · rescope investment',technical:'verified',budget:14000,terms:{...BASE,volume:550},evidence:{budget:verified('Approved $14,000 ceiling'),security:verified('One-team RFQ pilot tested'),pain:verified('Duplicate quotation entry')}},
 ready:{name:'Harbor · scoped pilot',technical:'verified',budget:40000,terms:{...BASE,volume:900,cashShare:100},evidence:Object.fromEntries(CRITERIA.map(([key,label])=>[key,verified('Documented '+label+' for one-team pilot')]))}
};
export function compareOffers(a,b){const x=calculate(a),y=calculate(b);const metrics=[['Year-one cost',x.y1.cost,y.y1.cost,'USD'],['Year-one capacity value',x.y1.benefit,y.y1.benefit,'USD'],['Year-one cash benefit',x.y1.cashBenefit,y.y1.cashBenefit,'USD'],['Year-one capacity ROI',x.y1.roi,y.y1.roi,'%'],['Seller contribution margin',x.total.margin,y.total.margin,'%'],['Economic NPV',x.npv,y.npv,'USD'],['Sustainable payback',x.payback,y.payback,'months']];return {changes:Object.keys(x.p).filter(k=>x.p[k]!==y.p[k]).map(key=>({key,before:x.p[key],after:y.p[key]})),metrics:metrics.map(([label,before,after,unit])=>({label,before,after,delta:before===null||after===null?null:after-before,unit})),requiresReview:Object.keys(x.p).some(k=>x.p[k]!==y.p[k])};}
export function compareRevisions(a,b){if(!a||!b)throw Error('Choose two proposal revisions');const financial=compareOffers(a.terms,b.terms);return {...financial,requiresReview:a.hash!==b.hash,revisionA:a.version,revisionB:b.version,hashA:a.hash,hashB:b.hash,scopeChanged:a.scope!==b.scope,exchangeChanged:a.exchange!==b.exchange,criteriaChanges:Object.keys({...a.criteria,...b.criteria}).filter(key=>a.criteria?.[key]!==b.criteria?.[key]).map(key=>({key,before:a.criteria?.[key],after:b.criteria?.[key]}))};}

// Derive observed counts and elapsed time from this authorized deal's ledger.
// Do not infer missing event times or claim these are organization-wide KPIs.
export function dealActivity(state){
 const ledger=Array.isArray(state.ledger)?state.ledger:[],revs=Array.isArray(state.revisions)?state.revisions:[],counts={};
 for(const e of ledger)counts[e.action]=(counts[e.action]||0)+1;
 const validDate=v=>Number.isFinite(Date.parse(v));
 const r=revs.at(-1),currentApprovals=r?(state.approvals||[]).filter(a=>a.revision===r.version&&a.hash===r.hash&&validDate(a.at)&&validDate(r.createdAt)&&Date.parse(a.at)>=Date.parse(r.createdAt)):[];
 const approvalHours=Object.fromEntries(currentApprovals.map(a=>[a.role,(Date.parse(a.at)-Date.parse(r.createdAt))/3600000]));
 const milestones=state.milestones||[],first=ledger.find(e=>validDate(e.at)),last=ledger.slice().reverse().find(e=>validDate(e.at));
 return {eventCount:ledger.length,counts,revisionCount:revs.length,currentApprovalHours:approvalHours,milestonesCompleted:milestones.filter(m=>m.done).length,milestonesTotal:milestones.length,observedHistoryHours:first&&last? Math.max(0,(Date.parse(last.at)-Date.parse(first.at))/3600000):null,limitations:'One authorized deal; observed event history only. No stage conversion or organization-wide revenue claim.'};
}
