// Local-only CSV ingestion. We do not transmit customer records, infer close dates
// or use future outcomes to estimate historic conversions.
const headers=['id','name','stage','amount','opened','closed','outcome'];
const stages=['discovery','qualified','proposal','negotiation','closed won','closed lost'];
export const CSV_HEADER=headers.join(',');
export function parseCSV(input){
 if(typeof input!=='string'||input.length>500000)throw Error('CSV must be text, at most 500 KB');
 const rows=[];let row=[],value='',quoted=false,afterQuote=false;
 const field=()=>{row.push(value);value='';afterQuote=false};
 const line=()=>{field();if(row.some(x=>x.trim()))rows.push(row);row=[]};
 for(let i=0;i<input.length;i++){const c=input[i];if(quoted){if(c==='"'){if(input[i+1]==='"'){value+='"';i++}else{quoted=false;afterQuote=true}}else value+=c}
 else if(c===',' ){field()}else if(c==='\n'){line()}else if(c==='\r'&&input[i+1]==='\n'){}else if(c==='"'&&!value&&!afterQuote){quoted=true}else if(c==='"'||afterQuote){throw Error('Malformed CSV quoting')}else value+=c;}
 if(quoted)throw Error('Unclosed quoted cell');if(value||row.length)line();
 const h=rows.shift()?.map(x=>x.trim().toLowerCase().replace(/^\uFEFF/,''));
 if(!h||h.length!==headers.length||headers.some(k=>!h.includes(k)))throw Error('Required columns: '+CSV_HEADER);
 if(rows.length>2000)throw Error('Maximum 2,000 rows');
 const ids=new Set(),date=x=>/^\d{4}-\d{2}-\d{2}$/.test(x)&&!Number.isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 return rows.map((r,i)=>{if(r.length!==headers.length)throw Error('Row '+(i+2)+': incorrect column count');const d=Object.fromEntries(h.map((k,j)=>[k,r[j].trim()]));const amount=Number(d.amount);if(!d.id||ids.has(d.id)||!d.name||d.name.length>200||!stages.includes(d.stage.toLowerCase())||!d.amount||!Number.isFinite(amount)||amount<0||amount>1e9||!date(d.opened))throw Error('Row '+(i+2)+': invalid ID, name, stage, amount or date');ids.add(d.id);
 const status=d.outcome.toLowerCase();if(!['open','won','lost'].includes(status)||((status==='open')!==!d.closed)||(d.closed&&(!date(d.closed)||d.closed<d.opened))||(status==='open'&&d.stage.toLowerCase().startsWith('closed'))||(status!=='open'&&d.stage.toLowerCase()!=='closed '+status))throw Error('Row '+(i+2)+': inconsistent outcome, stage or dates');return {...d,amount,stage:d.stage.toLowerCase(),outcome:status};});
}
export function analytics(records,asOf){if(!/^\d{4}-\d{2}-\d{2}$/.test(asOf)||Number.isNaN(Date.parse(asOf))||new Date(asOf).toISOString().slice(0,10)!==asOf)throw Error('Valid as-of date required');
 const visible=records.filter(r=>r.opened<=asOf),closed=visible.filter(r=>r.closed&&r.closed<=asOf),open=visible.filter(r=>!r.closed||r.closed>asOf),won=closed.filter(r=>r.outcome==='won');const sum=a=>a.reduce((n,r)=>n+r.amount,0),days=(a,b)=>(Date.parse(b)-Date.parse(a))/86400000;
 // A final snapshot does not reveal historic stage transitions. Do not backfill.
 const byStage=Object.fromEntries(stages.slice(0,4).map(s=>[s,{count:open.filter(r=>r.outcome==='open'&&r.stage===s).length,value:sum(open.filter(r=>r.outcome==='open'&&r.stage===s))}]));
 const historicalUnknown=open.filter(r=>r.outcome!=='open').length,winRate=closed.length?won.length/closed.length:null;
 const cutoff=new Date(Date.parse(asOf)-90*86400000).toISOString().slice(0,10),train=closed.filter(r=>r.closed<=cutoff),holdout=closed.filter(r=>r.closed>cutoff&&r.opened>cutoff),p=train.length?train.filter(r=>r.outcome==='won').length/train.length:null;
 return {asOf,open:open.length,openValue:sum(open),closed:closed.length,won:won.length,wonValue:sum(won),winRate,averageCycleDays:closed.length?closed.reduce((n,r)=>n+days(r.opened,r.closed),0)/closed.length:null,averageOpenAgeDays:open.length?open.reduce((n,r)=>n+days(r.opened,asOf),0)/open.length:null,byStage,historicalUnknown,weightedIllustration:winRate===null?null:sum(open)*winRate,validation:{cutoff,training:train.length,holdout:holdout.length,baseline:p,brier:p===null||!holdout.length?null:holdout.reduce((n,r)=>n+(p-(r.outcome==='won'?1:0))**2,0)/holdout.length},limitations:'Snapshot-only data; as-of filters dates, but values are final recorded amounts, not historical snapshots. No stage conversion or calibrated revenue forecast. Weighted illustration uses the observed closed-deal count rate, not individual win probabilities. No expected close dates.'};
}
export const SAMPLE_CSV=CSV_HEADER+'\n'+[
 ['D1','Fictional Atlas','closed lost',24000,'2026-01-01','2026-02-10','lost'],['D2','Fictional Harbor','closed won',42000,'2026-02-05','2026-04-12','won'],['D3','Fictional Cedar','closed lost',18000,'2026-03-02','2026-05-10','lost'],['D4','Fictional Meridian','closed won',31000,'2026-04-16','2026-06-30','won'],['D5','Fictional Pilot','closed won',26000,'2026-10-04','2026-11-03','won'],['D6','Fictional RFQ','closed lost',15000,'2026-10-12','2026-11-30','lost'],['D7','Fictional Northline','proposal',24000,'2026-10-15','','open'],['D8','Fictional Distribution','qualified',32000,'2026-11-18','','open'],['D9','Fictional Expansion','negotiation',54000,'2026-11-20','','open'],['D10','Fictional New Account','discovery',12000,'2026-12-04','','open']].map(r=>r.join(',')).join('\n');
