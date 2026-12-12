export const roles=[
 ['cfo','CFO','Economic buyer',5,4,'Budget, payback and liabilities','Evidence-based first-year case'],
 ['coo','COO','Executive sponsor',5,4,'Operational outcomes and rollout risk','Bounded pilot and accountable owner'],
 ['procurement','Procurement Director','Champion candidate',4,5,'Comparable bids and audit trail','Validated baseline and internal advocacy'],
 ['it','IT & Security Lead','Technical veto',5,3,'Access boundaries and certification','Synthetic-data demonstration; gaps recorded'],
 ['warehouse','Warehouse Operations Manager','Operational influencer',3,5,'Handoff errors and disruption','Workflow test and training plan'],
 ['sales','Sales Director','Commercial influencer',3,4,'Supplier responsiveness','Quote revision and response evidence'],
 ['legal','Legal & Procurement Representative','Paper-process veto',4,3,'Liability, terms and exact revision','Approved scope and legal review']
];
export const initPeople=()=>Object.fromEntries(roles.map(([id])=>[id,{trust:55,history:[],engaged:false}]));
export const initialNegotiation=()=>({history:[],commitments:[],objections:[],buyer:50,discipline:75,terms:{payment:'Annual upfront',pilot:60,renewal:'No automatic renewal',support:'Business-hours support',criteria:'Adoption >=80%, improvement >=20%, errors <=5%'}});
const clamp=x=>Math.min(100,Math.max(0,x));
const change=(s,id,delta,message)=>{const p=s.people[id];p.trust=clamp(p.trust+delta);p.history.push(message);p.engaged=true};
export function decorate(s){s.people??=initPeople();s.negotiation??=initialNegotiation();s.decisionLog??=[];return s}
const discoveryRoles={metrics:'procurement',pain:'warehouse',buyer:'cfo',budget:'cfo',criteria:'coo',process:'coo',paper:'legal',champion:'procurement',competition:'sales',security:'it'};
export function stakeholderEffect(n,old,action,p){decorate(n);
 if(action==='ask'&&!old.evidence[p.key])change(n,discoveryRoles[p.key],8,'Discovered '+p.key);
 if(action==='pitch')change(n,'procurement',n.demo?10:-15,n.demo?'Scoped demonstration':'Premature pitch');
 if(action==='position')change(n,'sales',10,'Positioned against alternatives');
 if(action==='technical')change(n,'it',n.tech?15:-10,n.tech?'Technical evidence reviewed':'Mandatory evidence missing');
 if(action==='promise')change(n,'it',-40,'Unsupported guarantee');
 if(action==='repair')change(n,'it',25,'Retracted unsupported guarantee');
 if(action==='terms')change(n,'cfo',n.revisions.at(-1).fin.net>=0?8:-10,'Revised business case');
 if(action==='approve')change(n,'cfo',10,'Exact revision approved');
 if(action==='procure')change(n,'legal',15,'Paper process reviewed');
 return n
}
export function engage(s,id,strategy){if(!roles.some(r=>r[0]===id))throw Error('Unknown stakeholder');
 const key=Object.keys(discoveryRoles).find(k=>discoveryRoles[k]===id&&s.evidence[k]);
 if(strategy==='evidence'){if(!key)throw Error('Discover relevant evidence first');change(s,id,10,'Discussed evidence: '+key)}
 else if(strategy==='listen'){change(s,id,3,'Heard concern; commitment remains unconfirmed')}
 else if(strategy==='promise'){change(s,id,-25,'Unsupported promise reduced credibility');s.risk=[...new Set([...s.risk,'unsupported'])]}
 else throw Error('Unknown engagement strategy');
 s.events.push('Stakeholder engagement: '+id+' / '+strategy);return s
}
const rounds=[
 {id:'budget',role:'cfo',prompt:'The investment exceeds what we can justify. What can you change?',good:'Validate the financial case and agree the decision deadline',concession:'Offer a 5% discount',give:'discount',get:'Defined decision deadline',counter:'CFO accepts the scope of the review, subject to a viable return.'},
 {id:'competitor',role:'sales',prompt:'An incumbent already handles some RFQs. Why switch?',good:'Compare an incremental pilot against the incumbent',concession:'Offer a narrower implementation',give:'scope',get:'Limited one-team scope',counter:'The incumbent remains in place; validate incremental benefit.'},
 {id:'payment',role:'cfo',prompt:'Can we spread payment to fit our cash cycle?',good:'Explain annual total cost and confirm cash requirements',concession:'Offer staged payments',give:'payment',get:'Agreed payment milestones',counter:'Finance requests documented payment terms, not a lower total cost.'},
 {id:'security',role:'it',prompt:'Can you guarantee we meet all enterprise security requirements?',good:'Document limitations, use synthetic data and require technical approval',concession:'Offer a restricted technical evaluation',give:'technical',get:'Documented technical acceptance criteria',counter:'IT will only evaluate the demonstrated scope.'},
 {id:'pilot',role:'warehouse',prompt:'An extended pilot may interrupt warehouse operations. How will you manage it?',good:'Agree training, rollback and measurable adoption targets',concession:'Extend the pilot to 90 days',give:'pilot',get:'Documented evaluation criteria',counter:'Operations will evaluate adoption and handoff quality.'},
 {id:'executive',role:'legal',prompt:'We need a final commitment and clear renewal/support terms before signature.',good:'Record scope, support, renewal and exact-revision approval',concession:'Offer two-year pricing protection',give:'term',get:'Two-year commitment',counter:'Legal requires sign-off on the latest revision and documented renewal terms.'}
];
export function currentRound(s,c){let r=rounds[s.negotiation.history.length];return r?{...r,prompt:(s.negotiation.history.length===0?c.name+': ':'')+r.prompt+({budget:' Our ceiling is $'+c.budget+'.',competitor:' Current alternative: '+c.competition+'.',security:' Requirement: '+c.security+'.',pilot:' Success criterion: '+c.criteria+'.',executive:' Decision process: '+c.process+'.'}[r.id]||'')+(s.negotiation.buyer<40?' Prior concessions have not resolved our concern.':'')}:null}
export function negotiate(s,c,p,applyTerms){if(s.stage!==5)throw Error('Negotiation is available in the negotiation stage');const r=currentRound(s,c);if(!r)throw Error('All rounds completed');if(p.round!==r.id)throw Error('Stale negotiation round');const n=s.negotiation;let explanation, good=false;
 if(p.choice==='evidence'){good=true;n.buyer=clamp(n.buyer+7);n.discipline=clamp(n.discipline+4);change(s,r.role,8,r.good);explanation=r.counter}
 else if(p.choice==='exchange'){
  if(p.commitment!==r.get)throw Error('Reciprocal commitment required: '+r.get);
  let terms={},scope=s.scope, commercial={...n.terms};
  if(r.give==='discount')terms.discount=Math.min(100,s.terms.discount+5);
  if(r.give==='scope'){terms.implementation=s.terms.implementation*.85;scope='One team; synthetic data; reduced implementation scope'}
  if(r.give==='payment')commercial.payment='50% at kickoff; 50% at pilot acceptance';
  if(r.give==='technical')scope='Synthetic data; restricted technical evaluation; no certification guarantee';
  if(r.give==='pilot')commercial.pilot=90;
  if(r.give==='term'){terms.term=2;commercial.renewal='Two-year fixed price; renewal by agreement'}
  n.terms=commercial;n.commitments.push(r.get);applyTerms(terms,scope,n.commitments.join('; '),commercial);n.buyer=clamp(n.buyer+10);n.discipline=clamp(n.discipline+2);change(s,r.role,8,'Reciprocal concession: '+r.get);good=true;explanation='Revised offer: '+r.get+'. '+r.counter
 }else if(p.choice==='give'){n.buyer=clamp(n.buyer+2);n.discipline=clamp(n.discipline-18);change(s,r.role,-10,'Unconditional concession or unsupported promise');n.objections.push(r.id);explanation='Concern unresolved. A concession without reciprocal commitment undermines the deal.'}
 else if(p.choice==='defer'){n.buyer=clamp(n.buyer-10);n.objections.push(r.id);explanation='Buyer requests a follow-up; issue remains unresolved.'}
 else throw Error('Unknown negotiation response');
 n.history.push({round:r.id,role:r.role,prompt:r.prompt,choice:p.choice,explanation,recommended:r.good,good,revision:s.revisions.at(-1)?.version||null});s.events.push('Negotiation '+r.id+': '+explanation);
 return s
}
export function advancedBlockers(s){if(!s.advanced||s.stage<5)return [];let a=[];if(s.negotiation.history.length<6)a.push('Complete all six negotiation rounds');if(s.negotiation.objections.length)a.push('Resolve outstanding negotiation objections or postpone');if(s.negotiation.discipline<50)a.push('Commercial discipline below approval threshold');if(s.people.it.trust<50||s.people.cfo.trust<50||s.people.legal.trust<50)a.push('Restore decision-maker confidence');return a}
export function resolveObjection(s,id){const n=s.negotiation;if(!n.objections.includes(id))throw Error('No such outstanding objection');const r=rounds.find(x=>x.id===id);n.objections=n.objections.filter(x=>x!==id);change(s,r.role,8,'Follow-up: '+r.good);n.discipline=clamp(n.discipline+5);n.buyer=clamp(n.buyer+3);s.events.push('Resolved '+id+' through documented follow-up: '+r.good)}
export function impactSeries(p,financial){const f=financial(p);return Array.from({length:37},(_,month)=>({month,benefit:f.annual*Math.max(0,month-p.delay)/12,cost:p.implementation+f.recurring*Math.ceil(month/12)}))}
