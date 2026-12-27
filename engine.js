const el=id=>document.getElementById(id)
const samples={
 retail:['Sales (AUD)',[2480,3070,2750,3910,3360,4380,4850]],
 services:['New enquiries',[4,6,5,8,6,9,10]],
 construction:['Tasks completed',[2,5,7,9,13,17,21]],
 hospitality:['Reservations',[14,11,19,21,24,31,36]],
 iot:['Sensor temperature (°C)',[19,20,19,23,21,24,22]]
}
const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
function seriesPoints(key){
 const a=samples[key][1],min=Math.min(...a),range=Math.max(...a)-min
 return a.map((v,i)=>[40*i,Math.round(87-75*(v-min)/range)])
}
function downloadFile(content,name,type){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([content],{type}));link.download=name;link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}
function showSeries(key,d){
 const [title,values]=samples[key],points=seriesPoints(key)
 el('sheetTitle').textContent=d.name
 el('sheet').innerHTML='<table><thead><tr><th>Day</th><th>'+title+'</th><th>Daily change</th></tr></thead><tbody>'+values.map((v,i)=>'<tr><td>'+days[i]+'</td><td>'+v.toLocaleString('en-AU')+'</td><td>'+(i?((v-values[i-1])>0?'+':'')+(v-values[i-1]):'—')+'</td></tr>').join('')+'</tbody></table>'
 el('inspect').onclick=()=>el('details').showModal()
 el('export').onclick=()=>downloadFile(['Day,'+title,...days.map((day,i)=>day+','+values[i])].join('\r\n'),key+'.csv','text/csv')
 const svg=el('trend')
 svg.setAttribute('aria-label',title+' '+values.join(', '))
 svg.querySelectorAll('circle').forEach(c=>c.remove())
 for(const [x,y] of points){
 const dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
 dot.setAttribute('cx',x);dot.setAttribute('cy',y);dot.setAttribute('r',3.4);dot.setAttribute('fill','#7ef4df');dot.setAttribute('stroke','#101e2f');svg.append(dot)
 }
 svg.onpointermove=e=>{
 const b=svg.getBoundingClientRect(),i=Math.min(6,Math.max(0,Math.round(6*(e.clientX-b.left)/b.width)))
 el('chartTitle').textContent=days[i]+' · '+title+' '+values[i].toLocaleString('en-AU')
 }
 svg.onpointerleave=()=>el('chartTitle').textContent=d.chart
}
// Multinomial naive Bayes. Reviewed corrections become extra training examples in this tab.
const route=el('route'),req=el('request'),review=el('review'),nodes=document.querySelectorAll('.node')
route.innerHTML=labels.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')
let timer
function clearReview(){
 clearTimeout(timer);review.hidden=true;el('saved').textContent='';el('runFlow').disabled=false
 nodes.forEach(n=>n.classList.remove('active'));el('eventlog').textContent='Ready to classify your example.'
}
req.oninput=clearReview
el('resetFlow').onclick=()=>{req.value=prompts[0];clearReview()}
document.querySelectorAll('#examples button').forEach((b,i)=>b.onclick=()=>{req.value=prompts[i];clearReview()})
route.onchange=()=>{el('reply').value=replies[+route.value];el('eventlog').textContent='Route · '+labels[+route.value]}
el('runFlow').onclick=()=>{
 clearReview()
 if(!req.value.trim()){el('eventlog').textContent='Enter a sample message first.';return}
 const i=classify(req.value)
 el('runFlow').disabled=true
 function tick(k){
 nodes[k].classList.add('active')
 el('eventlog').textContent=['Message captured','Matching intent','Routing to '+labels[i],'Check the route and edit the template before saving.'][k]
 if(k<3)timer=setTimeout(()=>tick(k+1),matchMedia('(prefers-reduced-motion: reduce)').matches?0:280)
 else{review.hidden=false;route.value=i;route.onchange();el('runFlow').disabled=false}
 }
 tick(0)
}
el('accept').onclick=()=>{
 const i=+route.value
 if(i<4&&!training[i].includes(req.value))training[i].push(req.value)
 downloadFile(JSON.stringify({message:req.value,queue:labels[i],draft:el('reply').value,status:'reviewed'},null,2),'sample-task.json','application/json')
 el('saved').textContent=' Task prepared. Nothing sent.'
}
