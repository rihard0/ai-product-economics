const el=id=>document.getElementById(id)
const fields={
 demand:[['users','Monthly users',50000,1e8],['adoption','AI adoption (%)',60,100],['paid','Paid conversion (%)',6,100],['price','Price / month (€)',5],['requests','Calls / AI user',25],['other','Other costs (€)',750]],
 usage:[['input','Input tokens / call',2000],['output','Output tokens / call',500],['cache','Cached input (%)',20,100],['cachedRate','Cached price (%)',10,100]],
 goals:[['target','Gross margin (%)',70,99],['quality','Min. pass rate (%)',90,100]],
 models:[['inA','Standard input (€)',0.5],['inB','Premium input (€)',2.5],['outA','Standard output (€)',2],['outB','Premium output (€)',12],['passA','Standard pass (%)',86,100],['passB','Premium pass (%)',98,100]]}
const presets=[{share:40},{share:60,requests:150,cache:5,paid:4},{share:75,users:5000,paid:35,price:45,requests:120,input:6000,output:1200,quality:96,other:6000}]
const all=Object.values(fields).flat()
const money=(n,d=0)=>n===null?'N/A':n.toLocaleString('en-IE',{style:'currency',currency:'EUR',minimumFractionDigits:d,maximumFractionDigits:d})
const num=n=>n.toLocaleString('en-IE',{maximumFractionDigits:2})
const pct=n=>n===null?'N/A':num(n)+'%'
for(const [group,list] of Object.entries(fields)){
 el(group).innerHTML=list.map(([id,label,value,max=1e7])=>`<label>${label}<input required type="number" step="${id==='users'?1:'any'}" min="0" max="${max}" id="${id}" value="${value}"></label>`).join('')
}
let best,report
function reset(){
 const preset=presets[el('scenario').selectedIndex]
 for(const [id,,v] of all)el(id).value=preset[id]??v
 el('mix').value=preset.share
 update()
}
function update(){
 const wrong=all.find(([id])=>!el(id).validity.valid)
 el('save').disabled=!!wrong
 el('outcomes').hidden=!!wrong
 el('warning').textContent=wrong?'Check '+wrong[1]+' in the assumptions.':''
 if(wrong)return
 const p=Object.fromEntries(all.map(([id])=>[id,el(id).valueAsNumber]))
 p.share=el('mix').valueAsNumber
 const s=simulate(p),c=s.current
 best=s.best
 el('percent').textContent=pct(p.share)+' premium'
 const metrics=[['Revenue',money(s.revenue)],['Inference',money(c.inference)],['Gross margin',pct(c.margin)],['Gross profit',money(c.gross)],['Pass rate',s.calls?pct(c.quality):'N/A'],['Break-even users',c.breakEven===null?'N/A':num(c.breakEven)]]
 el('metrics').innerHTML=metrics.map(([k,v])=>`<div><p>${k}</p><div class="number">${v}</div></div>`).join('')
 el('economy').textContent=num(s.calls)+' calls · '+num(p.users*p.paid/100)+' paying users · '+(c.floor===null?'No paying users':money(Math.ceil(c.floor*100)/100,2)+' minimum price for '+pct(p.target)+' margin')
 const max=Math.max(s.revenue,s.low.total,s.high.total,1)
 el('bars').innerHTML=[['Standard',s.low],['Current mix',c],['Premium',s.high]].map(([label,o])=>`<div class="row"><strong>${label}</strong><span>${money(o.inference)} AI · ${pct(o.margin)} margin</span></div><div class="track">${[o.inference,p.other,Math.max(o.gross,0)].map(x=>'<i style="width:'+100*x/max+'%"></i>').join('')}</div>`).join('')
 const noCalls=s.calls===0
 el('decision').textContent=noCalls?'No AI requests to route':best?'Route '+pct(best.share)+' to premium':'No mix meets both targets'
 el('detail').textContent=noCalls?'Raise adoption or usage to test the model mix.':best?`Estimated pass rate ${pct(best.quality)} and gross margin ${pct(best.margin)}. ${money(Math.abs(best.total-c.total),2)} ${best.total>c.total?'additional cost':'savings'} per month versus the current mix.`:!s.revenue?'Set a positive subscription price and conversion rate.':p.quality>Math.max(p.passA,p.passB)?'Neither model reaches the quality target. Test a stronger model or change the workflow.':'Try raising the price, reducing token usage or increasing the share of cached input.'
 el('apply').hidden=noCalls||!best||best.share===p.share
 report=['# AI product economics · '+el('scenario').value,'Illustrative assumptions only. Monthly EUR.',...metrics.map(pair=>pair.join(' — ')),el('economy').textContent,el('decision').textContent,el('detail').textContent,'## Inputs','Premium share (%) — '+p.share,...all.map(([id,label])=>label+' — '+p[id])].join('\n\n')
}
el('market').insertAdjacentHTML('afterbegin','<p role="alert" id="warning"></p>')
document.querySelectorAll('input').forEach(input=>input.oninput=update)
el('reset').onclick=el('scenario').onchange=reset
el('apply').onclick=()=>{el('mix').value=best.share;update()}
el('save').onclick=()=>{const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([report],{type:'text/markdown'}));link.download='economics.md';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000)}
reset()


