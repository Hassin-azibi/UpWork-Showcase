import {invoices,compare,intent,forecast} from './engine.mjs'
const $=s=>document.querySelector(s)
const out=$('#output'), controls=$('#controls')
function card(title,body){
  const a=document.createElement('article'),b=document.createElement('b')
  b.textContent=title
  a.append(b,body)
  out.append(a)
  return a
}
function button(parent,title,action){
  const b=document.createElement('button')
  b.textContent=title
  b.onclick=action
  parent.append(b)
  return b
}
const booked=new Set()
const catalog=[
 ['Moss',84,[93,129,81]],['Pine',123,[30,83,63]],['Clay',94,[189,93,59]],
 ['Lagoon',115,[55,122,158]],['Ochre',70,[215,159,63]],['Ink',140,[40,46,57]]
]
function rank(rgb){
  out.replaceChildren()
  const distance=c=>Math.hypot(...c.map((n,i)=>n-rgb[i]))
  const items=catalog.filter(x=>x[1]<=+$('#budget').value).sort((a,b)=>distance(a[2])-distance(b[2]))
  if(!items.length) card('No chairs in range','Increase the budget.')
  for(const [name,price,c] of items.slice(0,3)){
    const art=card(name+' / $'+price,'')
    art.insertAdjacentHTML('beforeend','<svg viewBox="0 0 120 90"><path stroke="#cab398" stroke-width="5" d="M28 62L24 85M92 62L96 85"/><g fill="rgb('+c+')" stroke="#fff6"><rect x="17" y="4" width="86" height="55" rx="18"/><rect x="6" y="33" width="108" height="36" rx="12"/><rect x="23" y="38" width="74" height="23" rx="8"/></g></svg>')
  }
}
const demos=[
 ['Support','Policy review','Compare an agent reply with the policies available to each demo role.',
 '<label>Demo role<select id="persona"><option>agent</option><option>manager</option></select></label><label>Transcript<textarea id="data">Customer: Can I get a $250 refund without a receipt?\nAgent: I promise immediate payment.</textarea></label>',
 'Find evidence',async (generate,version)=>{
   out.textContent='Reviewing…'
   const result=await fetch('/audit',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({persona:$('#persona').value,text:$('#data').value,generate})}).then(r=>r.json())
   if(version!==runId)return
   out.replaceChildren()
   card('Review',result.review)
   for(const doc of result.evidence)card(doc.id,doc.rule)
 }],
 ['Invoices','Catch payment errors','Check a batch for duplicate IDs and amounts above purchase orders.',
 '<label>Vendor, invoice ID, total, PO amount<textarea id="data">Volt,A19,820,800\nStudio,B22,470,470\nVolt,A19,820,800</textarea></label>',
 'Reconcile batch',()=>invoices($('#data').value).forEach(row=>card(...row))],
 ['Reception','Studio concierge','Try asking about hours, booking a consultation or speaking with a person.',
 '<label>Visitor message<textarea id="data">Can I book an appointment?</textarea></label>',
 'Reply',speak=>{
   const reply=intent($('#data').value)
   card('Front desk',reply)
   if(reply.startsWith('Choose')) for(const time of ['09:30','11:00','15:30']){
     const b=button(out,time,()=>{booked.add(time);b.disabled=true;card('Demo reservation','Friday · '+time)})
     b.disabled=booked.has(time)
   }
   if(speak && window.speechSynthesis) speechSynthesis.speak(new SpeechSynthesisUtterance(reply))
 }],
 ['Visual search','Find a matching chair','Upload a photo of a fabric swatch or choose a color. Results use average RGB distance.',
 '<label>Fabric photo<input type="file" accept="image/*" id="photo"></label><label>Color fallback<input type="color" id="color" value="#6d9262" style="height:58px"></label><label>Maximum price ($)<input id="budget" type="number" value="125"></label>',
 'Match colors',async (_,version)=>{
   const file=$('#photo').files[0]
   if(!file)return rank($('#color').value.slice(1).match(/../g).map(v=>parseInt(v,16)))
   const img=await createImageBitmap(file)
   const ctx=document.createElement('canvas').getContext('2d')
   ctx.drawImage(img,0,0,1,1)
   img.close()
   if(version===runId)rank([...ctx.getImageData(0,0,1,1).data].slice(0,3))
 }],
 ['Pricing','Watch the market','Compare the latest two price observations for the same product at each store.',
 '<label>Your price ($)<input id="price" type="number" value="99"></label><label>Store, oldest to newest prices<textarea id="data">Harbor,110,102,89\nNorth,105,105,109\nForma,95,94,99</textarea></label>',
 'Compare prices',()=>compare($('#data').value,+$('#price').value).forEach(row=>card(...row))],
 ['Inventory','Plan a restock','Project daily demand from the last two weeks using a weighted weekday baseline.',
 '<label>Daily unit sales<textarea id="data">12,10,13,9,18,30,21,14,11,12,13,22,34,26</textarea></label><label>Lead time (days)<input type="number" id="days" value="10"></label><label>On hand<input type="number" id="stock" value="90"></label>',
 'Forecast demand',()=>{
   const {order,buffer,demand}=forecast($('#data').value,+$('#days').value,+$('#stock').value)
   card('Order '+order+' units','Includes a 15% buffer of '+buffer+' units.')
   const chart=document.createElement('figure')
   demand.forEach((v,i)=>{
     const bar=document.createElement('i')
     bar.style.height=v/Math.max(1,...demand)*100+'%'
     bar.title='Day '+(i+1)+' · '+v.toFixed(1)
     chart.append(bar)
   })
   out.append(chart)
   card('Projected demand',demand.reduce((a,b)=>a+b,0).toFixed(1)+' units during lead time')
 }]
]
let runId=0
function show(i){
  const [,title,intro,form,label,action]=demos[i]
  document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('active',i===j))
  $('#counter').textContent='Project 0'+(i+1)+' / 06'
  $('h1').textContent=title
  $('p').textContent=intro
  controls.innerHTML=form
  async function run(extra=false){
    out.replaceChildren()
    const version=++runId
    try{await action(extra,version)}
    catch(e){if(version===runId)card('Check input',e.message)}
  }
  button(controls,label,()=>run(i===2)).className='primary'
  if(i===0){
    $('#persona').onchange=()=>run()
    button(controls,'Send to OpenAI for coaching',()=>run(true))
  }
  run()
}
demos.forEach(([name],i)=>button($('nav'),name,()=>{location.hash=String(i+1)}))
window.onhashchange=()=>show([1,2,3,4,5,6].includes(+location.hash.slice(1))?+location.hash.slice(1)-1:0)
window.onhashchange()
