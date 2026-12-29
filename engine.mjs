const policies = [
  ['Atlas','agent','RET-14','Refund requests require a receipt within 14 days. Never promise immediate payment.'],
  ['Atlas','agent','SHIP-3','For a missing delivery, open a carrier ticket after three business days.'],
  ['Atlas','manager','EX-2','Refund exceptions above $200 require approval from the finance lead.'],
  ['Other','agent','RET-90','Refund window is 90 days.']
]
const words = s => new Set(s.toLowerCase().match(/[a-z0-9]+/g)?.filter(w=>w.length>2) || [])
export function retrieve(user, text) {
  const query = words(text)
  return policies.filter(([org,role])=>org===user.org && (role==='agent'||user.role==='manager'))
    .map(([, ,id,rule])=>({id,rule,score:[...words(rule)].filter(w=>query.has(w)).length}))
    .filter(x=>x.score).sort((a,b)=>b.score-a.score).slice(0,2)
}
export function invoices(text) {
  const seen=new Set()
  return text.trim().split('\n').map(line=>{
    const [vendor,id,total,order,...extra]=line.split(',').map(s=>s.trim())
    if(extra.length||!vendor||!id||![total,order].every(v=>/^\d+(\.\d{1,2})?$/.test(v))) throw Error('Expected vendor, invoice ID, amount, PO amount')
    const key=(vendor+'|'+id).toLowerCase()
    const flags=[]
    if(seen.has(key)) flags.push('Duplicate')
    if(+total>+order) flags.push('$'+(total-order).toFixed(2)+' above PO')
    seen.add(key)
    return [vendor+' / '+id,flags.join(' · ')||'Matched']
  })
}
export function forecast(text,days,stock) {
  const history=text.split(',').map(Number)
  if(history.length<14||history.some(x=>!Number.isFinite(x)||x<0)||!Number.isInteger(days)||days<1||days>60||!Number.isFinite(stock)||stock<0) throw Error('Enter at least 14 daily sales, 1–60 days and nonnegative stock')
  const week=history.slice(-7).map((n,i)=>.7*n+.3*history.at(-14+i))
  const demand=Array.from({length:days},(_,i)=>week[i%7])
  const total=demand.reduce((a,b)=>a+b,0)
  const buffer=Math.ceil(total*.15)
  return {demand,order:Math.max(0,Math.ceil(total+buffer-stock)),buffer}
}
export function compare(text,price) {
  if(!Number.isFinite(price)||price<=0) throw Error('Enter a positive listing price')
  return text.trim().split('\n').map(line=>{
    const [shop,...series]=line.split(',')
    const prices=series.map(Number)
    if(!shop||prices.length<2||prices.some(n=>!Number.isFinite(n)||n<=0)) throw Error('Enter store and at least two positive prices')
    const latest=prices.at(-1)
    return [shop+' · $'+latest,((latest/prices.at(-2)-1)*100).toFixed(1)+'% change · $'+Math.abs(latest-price).toFixed(2)+(latest<price?' below you':latest>price?' above you':' parity')]
  })
}
export function intent(text) {
  if(/human|person|cancel|agent/i.test(text)) return 'Handoff requested. A staff member should review this conversation.'
  if(/hours|open|close/i.test(text)) return 'Our studio opens Monday to Friday from 9 am to 5 pm.'
  if(/book|appointment|schedule/i.test(text)) return 'Choose a free time below for your consultation.'
  return 'I can help with opening hours, appointments or a human handoff.'
}
