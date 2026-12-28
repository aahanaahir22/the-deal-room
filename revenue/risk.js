// Transparent heuristic for a fictional snapshot, not calibrated probability.
export const factors=[
 {k:'buyer',label:'Economic buyer / decision authority',weight:15,action:'Identify the economic buyer and verify authority.'},
 {k:'pain',label:'Documented business pain',weight:12,action:'Validate the business problem and measurable baseline.'},
 {k:'budget',label:'Budget confirmed',weight:15,action:'Confirm budget ceiling and funding process.'},
 {k:'criteria',label:'Decision and acceptance criteria',weight:12,action:'Write decision and pilot acceptance criteria.'},
 {k:'champion',label:'Internal champion',weight:10,action:'Identify a champion and test influence.'},
 {k:'paper',label:'Procurement / legal process',weight:10,action:'Clarify procurement path and non-binding terms.'},
 {k:'security',label:'Technical and security feasibility',weight:16,action:'Request technical evidence before advancing.'},
 {k:'delivery',label:'Delivery capacity and commercial fit',weight:10,action:'Review capacity, pricing and estimated contribution.'}
];
const days=(a,b)=>(Date.parse(b)-Date.parse(a))/864e5;
export function inspect(r,asOf,statuses){
 if(!r||r.provenance!=='synthetic'||!r.opportunity_id.startsWith('PRACTICE-')||r.snapshot_date!==asOf||!Number.isFinite(r.amount_usd)||r.amount_usd<0||!Number.isFinite(r.probability)||r.probability<0||r.probability>1)throw Error('Select a genuine practice snapshot row');
 if(r.outcome!=='open')throw Error('Only open opportunities can be triaged');
 if(!factors.every(f=>['unknown','evidenced','blocked'].includes(statuses[f.k])))throw Error('Each risk factor must have a defined state');
 const risks=factors.filter(f=>statuses[f.k]!=='evidenced').map(f=>({name:f.label,severity:statuses[f.k]==='blocked'?'blocked':'unverified',action:f.action,weight:f.weight}));
 const stale=days(r.last_activity,asOf)>14,overdue=r.expected_close<asOf;
 if(stale)risks.push({name:'Stale activity',severity:'warning',action:'Review the last practice interaction and define a next step.',weight:0});
 if(overdue)risks.push({name:'Expected close date is past due',severity:'warning',action:'Reforecast the opportunity and validate dates.',weight:0});
 const score=factors.filter(f=>statuses[f.k]==='evidenced').reduce((n,f)=>n+f.weight,0);
 const veto=statuses.security==='blocked'||statuses.delivery==='blocked';
 return {id:r.opportunity_id,classification:'SYNTHETIC PRACTICE ONLY',snapshot:asOf,score,scoreMeaning:'Weighted qualification evidence completion, not probability of winning',riskCount:risks.length,risks,decision:veto?'Disqualify or change scope':factors.some(f=>statuses[f.k]==='blocked')?'Renegotiate / resolve blocker':score<100?'Validate before advancing':stale||overdue?'Refresh activity and close date':'Request exact-revision commercial review',forecast:{conservative:r.amount_usd*Math.min(1,.75*r.probability),base:r.amount_usd*r.probability,optimistic:r.amount_usd*Math.min(1,1.25*r.probability)},amount_usd:r.amount_usd,assumed_probability:r.probability,stale,overdue,statuses:{...statuses},limit:'No approval, purchase, CRM write, calibrated win probability or collected revenue established.'};
}
