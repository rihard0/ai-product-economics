function simulate(p){
 const calls=p.users*p.adoption/100*p.requests
 const revenue=p.users*p.paid/100*p.price
 const cost=(share)=>{
   const blend=(a,b)=>a+(b-a)*share/100
   const input=p.input*blend(p.inA,p.inB)*(1-p.cache/100*(1-p.cachedRate/100))
   const output=p.output*blend(p.outA,p.outB)
   const inference=calls*(input+output)/1e6
   const total=inference+p.other
   const gross=revenue-total
   return {share,inference,total,gross,margin:revenue?100*gross/revenue:null,
    quality:blend(p.passA,p.passB),breakEven:p.price?Math.ceil(total/p.price-1e-10):total?null:0,
    floor:p.users*p.paid?total/(p.users*p.paid/100)/(1-p.target/100):null}
 }
 const options=Array.from({length:101},(_,s)=>cost(s))
 const best=options.filter(o=>o.quality>=p.quality&&o.margin!==null&&o.margin+1e-9>=p.target).sort((a,b)=>a.total-b.total||b.quality-a.quality)[0]
 return {calls,revenue,current:cost(p.share),low:cost(0),high:cost(100),best}
}
if(typeof module!=='undefined')module.exports=simulate
