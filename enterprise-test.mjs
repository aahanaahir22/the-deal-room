import {test} from 'node:test';import assert from 'node:assert/strict';
import {calculate,BASE,uncertainty,sensitivity} from './enterprise/finance.js';
import {assess,appendEvent,verifyLedger,REQUIRED,evaluatePilot,revisionPayload} from './enterprise/decision.js';
import {newDeal,mutate,customerView,canRead} from './enterprise/workspace-model.js';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b),owner={role:'owner',user_id:'seller-1'},reviewer=role=>({role,user_id:role+'-1'});
test('old theoretical 50% example remains reproduced at full adoption and no ramp',()=>{let r=calculate({adoption:100,realization:100,delay:0,ramp:0});near(r.y1.roi,50);near(r.y1.cost,24000);near(r.y1.benefit,36000)});
for(const billing of [1,3,12])for(const horizon of [12,36,60])test('invoice/cash reconciliation '+billing+'/'+horizon,()=>{let r=calculate({billing,horizon,fx:1.25,tax:5,training:1200,integration:800,cashShare:30});near(r.y1.cost,26000*1.05*1.25);near(r.rows.at(-1).cumulative,r.total.net);near(r.rows.at(-1).cashCumulative,r.total.cashNet);near(r.npv,r.rows.reduce((s,x)=>s+x.discounted,0));near(r.total.revenue-r.total.sellerCost,r.total.contribution)});
test('cash benefit defaults to zero',()=>{let r=calculate();near(r.y1.cashBenefit,0);near(r.total.cashNet,-r.total.cost)});
test('zero subscription and implementation produce undefined ROI',()=>assert.equal(calculate({subscription:0,implementation:0}).y1.roi,null));
test('zero adoption cannot return sustainable payback',()=>assert.equal(calculate({adoption:0}).payback,null));
test('delay > 12 months produces zero year-one benefit',()=>near(calculate({delay:15}).y1.benefit,0));
test('capacity-only return not equivalent to cash',()=>assert.ok(calculate({cashShare:0}).total.cashNet<0));
for(const p of [{minutes:26},{discount:101},{billing:2},{delay:NaN},{horizon:25},{term:1.5},{fx:0}])test('reject invalid '+JSON.stringify(p),()=>assert.throws(()=>calculate(p)));
test('uncertainty reproducible, bounded',()=>{let a=uncertainty(BASE,19,100);assert.deepEqual(a,uncertainty(BASE,19,100));assert.ok(a.p10<=a.p50&&a.p50<=a.p90&&a.positive>=0&&a.positive<=100)});
test('heatmap monotonic with adoption/delay',()=>{let m=sensitivity();assert.ok(m[0][0].roi<m[4][0].roi&&m[4][0].roi>m[4][4].roi)});
async function staged(){let d=newDeal(30000);for(const k of REQUIRED)d=await mutate(d,owner,'evidence',{key:k,status:'verified',claim:'Synthetic fixture '+k,source:'Fixture',budget:30000});d=await mutate(d,reviewer('technical'),'technical',{status:'verified',note:'Synthetic scope verified'});d=await mutate(d,owner,'revision',{scope:'One team, synthetic',terms:{...BASE,adoption:100,realization:100,delay:0,ramp:0}});return d}
test('incomplete evidence cannot approve',async()=>{let d=newDeal(30000);d=await mutate(d,owner,'revision',{scope:'pilot'});await assert.rejects(()=>mutate(d,reviewer('finance'),'approve',{revision:1,hash:d.revisions[0].hash,note:'review'}))});
test('seller cannot self-approve',async()=>{let d=await staged();await assert.rejects(()=>mutate(d,owner,'approve',{revision:1,hash:d.revisions[0].hash,note:'review'}),/Reviewer role/)});
test('stale version is rejected',async()=>{let d=await staged();await assert.rejects(()=>mutate(d,reviewer('finance'),'approve',{revision:0,hash:d.revisions[0].hash,note:'review'}),/Stale/)});
test('full three role approval and publish, then exact revision invalidation',async()=>{let d=await staged();for(const role of ['finance','technical','procurement'])d=await mutate(d,reviewer(role),'approve',{revision:1,hash:d.revisions[0].hash,note:'fixture passed'});assert.equal(assess(d).ready,true);d=await mutate(d,owner,'publish',{});assert.ok(d.published);d=await mutate(d,owner,'authorize',{});assert.equal(d.outcome,'pilot authorized');d=await mutate(d,owner,'revision',{scope:'Different scope',terms:{...BASE,adoption:100,realization:100,delay:0,ramp:0}});assert.equal(d.approvals.length,0);assert.equal(d.published,null);assert.equal(assess(d).ready,false);assert.equal(await verifyLedger(d.ledger),true)});
test('technical veto dominates',async()=>{let d=await staged();d=await mutate(d,reviewer('technical'),'technical',{status:'blocked',note:'mandatory fixture veto'});assert.equal(assess(d).outcome,'Disqualify');await assert.rejects(()=>mutate(d,owner,'publish',{}))});
test('buyer cannot mutate prices or read internal fields',async()=>{let d=await staged();const buyer=reviewer('buyer');await assert.rejects(()=>mutate(d,buyer,'revision',{scope:'buyer'}));d=await mutate(d,owner,'comment',{text:'private margin',shared:false});d=await mutate(d,buyer,'comment',{text:'buyer question',shared:true});const view=customerView({id:'id',title:'test',version:1,state:d});assert.equal(view.state.comments.length,1);assert.equal(view.state.revisions,undefined);assert.equal(view.state.ledger,undefined);assert.equal(view.state.evidence,undefined)});
test('per-deal and tenant scope',()=>{let d={org_id:'a',id:'x'};assert.equal(canRead({active:true,role:'buyer',org_id:'a',deal_id:'other'},d),false);assert.equal(canRead({active:true,role:'seller',org_id:'b'},d),false);assert.equal(canRead({active:true,role:'buyer',org_id:'a',deal_id:'x'},d),true);assert.equal(canRead({active:false,role:'owner',org_id:'a'},d),false)});
test('pilot evaluates exact revision thresholds',()=>{const r=revisionPayload({scope:'pilot',criteria:{adoption:90,improvement:25,errors:2,satisfaction:90}});assert.equal(evaluatePilot(r,{adoption:85,improvement:30,errors:1,satisfaction:99,evidence:'Measured fixture'}).passed,false);assert.equal(evaluatePilot(r,{adoption:90,improvement:25,errors:2,satisfaction:90,evidence:'Measured fixture'}).passed,true)});
test('ledger detects tampering and missing links',async()=>{let e=await appendEvent(null,{action:'a'}),f=await appendEvent(e,{action:'b'});assert.equal(await verifyLedger([e,f]),true);assert.equal(await verifyLedger([{...e,action:'x'},f]),false);assert.equal(await verifyLedger([f]),false)});
test('invalid date cannot create milestone',async()=>assert.rejects(()=>mutate(newDeal(100),owner,'milestone',{title:'test',owner:'user',due:'2026-02-30',criteria:'verified'})));
test('evidence edit revokes approvals',async()=>{let d=await staged();d=await mutate(d,reviewer('finance'),'approve',{revision:1,hash:d.revisions[0].hash,note:'ok'});d=await mutate(d,owner,'evidence',{key:'metrics',status:'contradicted',claim:'new study',source:'fixture'});assert.equal(d.approvals.length,0);assert.equal(assess(d).ready,false)});

async function authorizedPilot(){
 let d=await staged();
 for(const role of ['finance','technical','procurement'])d=await mutate(d,reviewer(role),'approve',{revision:1,hash:d.revisions[0].hash,note:'fixture passed'});
 d=await mutate(d,owner,'publish',{});d=await mutate(d,owner,'authorize',{});
 d=await mutate(d,owner,'pilot',{adoption:90,improvement:30,errors:1,satisfaction:90,evidence:'Synthetic QA evaluation'});
 assert.equal(d.pilot.passed,true);assert.equal(d.pilot.revisionHash,d.published.hash);
 return d;
}
for(const [label,actor,action,payload] of [
 ['evidence change',owner,'evidence',{key:'metrics',status:'contradicted',claim:'New fixture contradiction',source:'Fixture'}],
 ['mandatory requirement change',owner,'evidence',{key:'security',status:'verified',claim:'New required capability',source:'Fixture'}],
 ['technical change',reviewer('technical'),'technical',{status:'blocked',note:'New mandatory veto'}],
 ['proposal revision',owner,'revision',{scope:'New scope',terms:{...BASE,adoption:100,realization:100,delay:0,ramp:0}}],
 ['disqualification',owner,'disqualify',{reason:'Synthetic QA stop'}]
])test(label+' invalidates authorization, current pilot result and buyer publication',async()=>{
 let d=await authorizedPilot();const old=d.pilot.revisionHash;
 d=await mutate(d,actor,action,payload);
 assert.equal(d.outcome,action==='disqualify'?'disqualified':'open');
 assert.equal(d.published,null);assert.equal(d.pilot,null);assert.equal(d.approvals.length,0);
 if(payload.key==='security')assert.equal(d.technical,'unknown');
 assert.equal(customerView({id:'id',title:'Fixture',version:2,state:d}).state.outcome,'Under review');
 await assert.rejects(()=>mutate(d,owner,'pilot',{adoption:90,improvement:30,errors:1,satisfaction:90,evidence:'Stale fixture'}));
 assert.equal(await verifyLedger(d.ledger),true);assert.ok(d.ledger.some(e=>e.action==='pilot'&&e.detail.includes(old.slice(0,12))));
});
test('buyer projection fails closed for legacy inconsistent authorization',async()=>{
 let d=await authorizedPilot();d.published=null;d.approvals=[];
 assert.equal(customerView({id:'id',title:'Fixture',version:2,state:d}).state.outcome,'Under review');
 d.published=d.revisions[0];assert.equal(customerView({id:'id',title:'Fixture',version:2,state:d}).state.published,null);
});
