export function calculate({volume,minutes,rate,subscription,implementation}) {
 const vals=[volume,minutes,rate,subscription,implementation]; if(vals.some(v=>!Number.isFinite(v)||v<0)) throw new RangeError('Enter non-negative finite values.');
 const hours=volume*minutes/60,monthly=hours*rate,annual=monthly*12,cost=subscription+implementation; if(![hours,monthly,annual,cost].every(Number.isFinite))throw new RangeError('Values exceed supported range.');
 return {hours,annualHours:hours*12,monthly,annual,cost,net:annual-cost,roi:cost?100*(annual-cost)/cost:null,breakEven:minutes*rate?Math.ceil(cost/(12*minutes/60*rate)):null,payback:monthly?cost/monthly:null};
}
