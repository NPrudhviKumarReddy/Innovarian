(()=>{
const stage=document.getElementById('stage'),full=document.body.classList.contains('tools')
const find=s=>stage.querySelector(s),all=s=>[...stage.querySelectorAll(s)]
const buttons=[...document.querySelectorAll('[data-scene]')]
const money=v=>v.toLocaleString('en-AU',{style:'currency',currency:'AUD',maximumFractionDigits:0})
const motion=matchMedia('(prefers-reduced-motion: reduce)')
const services={routing:'ai-automation',design:'website-design-development',rules:'custom-software',extract:'ai-automation',sensor:'iot-development',forecast:'power-bi-analytics',time:'ai-automation',portal:'custom-software',analytics:'power-bi-analytics'}
let stop=()=>{}
function download(name,obj){
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([JSON.stringify(obj,null,2)],{type:'application/json'}));link.download=name+'.json';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),1500)
}
function panel(title,caption,body){
 stage.innerHTML='<div class="labhead"><h2>'+title+'</h2><span>'+caption+'</span></div>'+body
}
function slider(id,name,min,max,value,step=1){return '<label>'+name+'<b id="'+id+'Text"></b><input type="range" id="'+id+'" min="'+min+'" max="'+max+'" value="'+value+'" step="'+step+'"></label>'}
function value(id,format=String){const v=+find('#'+id).value;find('#'+id+'Text').textContent=format(v);return v}
function drawNetwork(){
 const canvas=find('canvas'),ctx=canvas.getContext('2d')
 const W=canvas.width=1080,H=canvas.height=360
 const points=Array.from({length:720},(_,i)=>{
 const y=1-2*(i+.5)/720,r=Math.sqrt(1-y*y),a=i*2.39996
 return [r*Math.cos(a),y,r*Math.sin(a)]
 })
 let frame,then=-60,active=true
 function draw(t){
 if(!active)return
 if(!motion.matches)frame=requestAnimationFrame(draw)
 if(t-then<48)return
 then=t
 ctx.clearRect(0,0,W,H)
 const a=t*.00023,c=Math.cos(a),s=Math.sin(a)
 const glow=ctx.createRadialGradient(W/2,H/2,28,W/2,H/2,183)
 glow.addColorStop(0,'#0c5d6844');glow.addColorStop(.7,'#27dac32f');glow.addColorStop(1,'#0bccba00')
 ctx.fillStyle=glow;ctx.fillRect(0,0,W,H)
 for(let side of [-1,1])for(let k=-2;k<=2;k++){
 const y=180+63*k
 ctx.beginPath();ctx.moveTo(540+side*135,180)
 ctx.bezierCurveTo(540+side*275,180,540+side*229,y,540+side*422,y)
 ctx.strokeStyle=k===0?'#6fe9d79a':'#49cbbb55';ctx.lineWidth=2;ctx.stroke()
 const u=((t/2700+Math.abs(k)*.29+.45)%1),v=side>0?u:1-u
 const x=135*(1-v)**3+825*v*(1-v)**2+687*v*v*(1-v)+422*v**3
 ctx.fillStyle=side<0?'#68eada':'#fac261';ctx.beginPath();ctx.arc(540+side*x,180+63*k*v*v*(3-2*v),4,0,7);ctx.fill()
 }
 for(const [x,y,z] of points){
 const depth=z*c+x*s,X=x*c-z*s
 const r=129+8*Math.sin(6*y+t*.0016)+5*Math.cos(6*X+4*y+t*.001)
 ctx.globalAlpha=.58+.38*depth;ctx.fillStyle=(y+.28*X>.55)?'#ffcf76':'#7effee'
 ctx.beginPath();ctx.arc(540+X*r,180+y*r,2.6+depth*1.25,0,7);ctx.fill()
 }
 ctx.globalAlpha=1
 }
 const observer=new IntersectionObserver(entries=>{active=entries[0].isIntersecting;cancelAnimationFrame(frame);then=-60;if(active)draw(performance.now())})
 observer.observe(canvas)
 stop=()=>{observer.disconnect();active=false;cancelAnimationFrame(frame)}
}
function routing(){
 panel('AI request routing','On device',`<div class="network"><canvas aria-hidden="true"></canvas><span><svg viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg></span><span><svg viewBox="0 0 24 24"><path d="M5 5v14h4M5 12h4M5 5h4"/><rect x="10" y="2" width="11" height="6" rx="2"/><rect x="10" y="10" width="11" height="5" rx="2"/><rect x="10" y="17" width="11" height="5" rx="2"/></svg></span></div>
 <div class="labpad"><div class="quick"><button>Project</button><button>Booking</button><button>Support</button><button>Billing</button></div>
 <label>Incoming request<textarea rows="2" maxlength="500" id="incoming"></textarea></label>
 <div class="routebar"><div aria-live="polite"><small>Suggested team</small><strong id="teamName"></strong></div><button class="do" id="viewDraft">Review draft</button></div>
 <div id="compose" hidden><label>Assign to<select>${labels.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')}</select></label><label>Reply template<textarea rows="4" id="answer"></textarea></label><button class="do" id="task">Export task</button></div>
 ${full?'<p class="hint">A local text classifier compares words with labelled examples. Unfamiliar or ambiguous requests go to manual review. Replies use editable templates. Nothing is sent.</p>':''}</div>`)
 const examples=['Could you quote a new client portal for our engineering firm?',prompts[1],prompts[2],prompts[3]]
 const input=find('#incoming'),select=find('select'),draft=find('#compose')
 function result(i){select.value=i;find('#teamName').textContent=labels[i];find('#answer').value=replies[i]}
 function apply(){result(classify(input.value));find('#viewDraft').disabled=!input.value.trim()}
 all('.quick button').forEach((b,i)=>b.onclick=()=>{all('.quick button').forEach(x=>x.setAttribute('aria-pressed',x===b));input.value=examples[i];apply()})
 input.oninput=()=>{all('.quick button').forEach(x=>x.setAttribute('aria-pressed','false'));apply()}
 select.onchange=()=>result(+select.value)
 find('#viewDraft').onclick=e=>{draft.hidden=!draft.hidden;e.target.textContent=draft.hidden?'Review draft':'Close draft';if(!draft.hidden)draft.scrollIntoView({block:'nearest'})}
 find('#task').onclick=()=>download('enquiry',{request:input.value,team:labels[+select.value],draft:find('#answer').value})
 find('.quick button').click();drawNetwork()
}
function design(){
 panel('UI design studio','Live preview',`<div class="labpad"><div class="quick"><button>Editorial</button><button>Minimal</button><button>Bold</button><button id="narrow">Mobile</button></div>
 <div class="mock"><div class="mocknav"><b>Forma</b><span>ARCHITECTURE</span></div><div class="photo"><div><strong>Spaces for living.</strong><span>Victoria, Australia</span></div></div><div class="mockfoot"><span>Coastal House</span><button id="tour">View project</button></div><div id="tourText" hidden>Coastal House · Concept project. A shaded courtyard connects open living spaces with the garden.</div></div>
 <label>Studio name<input id="brandName" maxlength="26" value="Forma"></label>
 ${full?'<label>Headline<input id="headline" maxlength="42" value="Spaces for living."></label><button class="do" id="exportDesign">Save design brief</button>':''}</div>`)
 const mock=find('.mock')
 all('.quick button').slice(0,3).forEach((b,i)=>b.onclick=()=>{mock.dataset.look=i;all('.quick button').slice(0,3).forEach(x=>x.setAttribute('aria-pressed',x===b))})
 find('#narrow').onclick=e=>{const narrow=mock.classList.toggle('narrow');e.target.textContent=narrow?'Wide':'Mobile';e.target.setAttribute('aria-pressed',narrow)}
 find('#tour').onclick=e=>{const text=find('#tourText');text.hidden=!text.hidden;e.target.textContent=text.hidden?'View project':'Close'}
 find('#brandName').oninput=e=>find('.mocknav b').textContent=e.target.value
 if(full){
 find('#headline').oninput=e=>find('.photo strong').textContent=e.target.value
 find('#exportDesign').onclick=()=>download('design-brief',{studio:find('#brandName').value,headline:find('#headline').value,style:all('.quick button')[mock.dataset.look].textContent})
 }
 find('.quick button').click()
}
function plot(values,threshold,projection=false){
 const lo=Math.min(...values,threshold)-2,hi=Math.max(...values,threshold)+2,y=n=>140-(n-lo)*122/(hi-lo),x=i=>10+500*i/(values.length-1)
 const pts=values.map((n,i)=>x(i)+','+y(n))
 find('.plot').innerHTML='<svg viewBox="0 0 520 160" aria-label="Trend chart" role="img"><path d="M10 30h500M10 70h500M10 110h500M10 150h500" stroke="#314959"/><path d="M10 '+y(threshold)+'h500" stroke="#ffc752" stroke-width="2" stroke-dasharray="6 6"/><polyline points="'+pts.join(' ')+'" fill="none" stroke="#68dfcc" stroke-width="3"/>'+values.map((n,i)=>'<circle cx="'+x(i)+'" cy="'+y(n)+'" r="'+(i===values.length-1?6:3)+'" fill="'+(projection&&i===values.length-1?'#fff':n>threshold?'#ffc752':'#68dfcc')+'"><title>'+n+'</title></circle>').join('')+'</svg>'
}
function sensor(){
 panel('IoT monitoring','Simulation','<div class="labpad"><div class="routebar"><div><small>Equipment temperature</small><strong id="reading"></strong></div><button class="do" id="spike">Simulate spike</button></div><div class="plot"></div><div class="hint">Last 24 samples · Gold line shows alert threshold</div>'+slider('limit','Alert threshold',15,60,36)+'<div class="verdict" role="status"></div><div class="quick"><button id="pause">Pause</button><button id="reset">Reset</button><button id="csv">Save readings</button></div></div>')
 let seq=[22,24,24,23,26,25,23,24,24,27,28,25,24,25,22,23,25,26,24,23,24,25,23,24],paused=motion.matches
 const initial=[...seq]
 function refresh(){
 const th=value('limit',v=>v+' °C'),now=seq.at(-1),warn=now>th
 find('#reading').textContent=now+' °C';find('#pause').textContent=paused?'Resume':'Pause'
 find('.verdict').textContent=warn?'Alert · Above threshold by '+(now-th)+' °C. Inspection required.':'Normal · No alert needed.'
 find('.verdict').classList.toggle('warn',warn)
 plot(seq,th)
 }
 function add(n){seq.shift();seq.push(n);refresh()}
 const timer=setInterval(()=>{if(!paused&&!document.hidden)add(Math.round(24+(seq.at(-1)-24)*.78+Math.random()*4-2))},1400)
 stop=()=>clearInterval(timer)
 find('#spike').onclick=()=>add(+find('#limit').value+14)
 find('#pause').onclick=()=>{paused=!paused;refresh()}
 find('#reset').onclick=()=>{seq=[...initial];find('#limit').value=36;refresh()}
 find('#limit').oninput=refresh
 find('#csv').onclick=()=>download('sensor',{samplesC:seq,thresholdC:+find('#limit').value})
 refresh()
}
function rules(){
 panel('Approval workflows','Rule simulator','<div class="labpad"><p class="hint">Set a policy and run a purchase request through it. No real purchase is made.</p>'+slider('amount','Request amount',100,10000,3200,100)+slider('cap','Automatic approval limit',0,10000,2500,100)+'<label>Supplier status<select><option>Verified</option><option>New supplier</option></select></label><div class="flow"></div><div class="verdict" role="status"></div><button class="do">Run request</button><ol class="trail"></ol><button class="downloadLog" hidden>Export decision log</button></div>')
 const history=[]
 function update(){
 const amount=value('amount',money),cap=value('cap',money),verified=find('select').selectedIndex===0
 const queue=!verified?'Supplier review':amount>cap?'Manager review':'Auto-approved'
 find('.flow').innerHTML='<span>Request</span><i></i><span>Policy check</span><i></i><span>'+queue+'</span>'
 find('.verdict').textContent=!verified?'New suppliers require verification at any amount.':amount>cap?'Over the limit by '+money(amount-cap)+'.':'Verified supplier within the limit.'
 return {amount,cap,verified,queue}
 }
 all('input,select').forEach(x=>x.oninput=update)
 find('.do').onclick=()=>{const item=update();history.unshift(item);find('.trail').innerHTML=history.slice(0,4).map(x=>'<li>'+money(x.amount)+' · '+x.queue+'</li>').join('');find('.downloadLog').hidden=false}
 find('.downloadLog').onclick=()=>download('approval-log',history);update()
}
function extract(){
 panel('Document extraction','Pattern matching',`<div class="labpad"><p class="hint">Paste a sample dispatch or work order. The parser recognises labelled fields and flags missing values for review.</p><label>Sample document<textarea rows="5">Reference: JOB-4062
Client: Horizon Labs
Due: 2027-02-14
Amount: $2,850.00</textarea></label><div class="fields"></div><div class="verdict" role="status"></div><button class="do">Export record</button></div>`)
 const fields=['Reference','Client','Due','Amount']
 find('.fields').innerHTML=fields.map(n=>'<label>'+n+'<input maxlength="120"></label>').join('')
 function check(){
 const inputs=all('input'),missing=fields.filter((_,i)=>!inputs[i].value.trim())
 const date=inputs[2].value.trim(),cost=inputs[3].value.trim()
 const err=missing.length?'Missing '+missing.join(', '):!/^\d{4}-\d\d-\d\d$/.test(date)||isNaN(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date?'Use a valid YYYY-MM-DD date.':!/^\$?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{1,2})?$/.test(cost)?'Check the amount.':''
 find('.verdict').textContent=err||'All fields filled. Review before exporting.';find('.do').disabled=!!err
 }
 const parse=()=>{const lines=find('textarea').value.split('\n');all('input').forEach((field,i)=>{const pattern=[/^(reference|ref|order|id)/i,/^(client|customer|company)/i,/^(due date|due|date)/i,/^(amount|total|cost)/i][i]
 const line=lines.map(l=>l.trim()).find(l=>pattern.test(l)&&l.includes(':'));field.value=line?line.slice(line.indexOf(':')+1).trim():''});check()}
 find('textarea').oninput=parse;all('input').forEach(f=>f.oninput=check)
 find('.do').onclick=()=>download('record',Object.fromEntries(all('input').map((x,i)=>[fields[i],x.value])));parse()
}
function forecast(){
 panel('Demand forecasting','Linear regression','<div class="labpad"><label>Requests per week, oldest first<input maxlength="230" value="24, 35, 27, 41, 37, 45, 51, 49"></label>'+slider('capacity','Weekly capacity',1,300,50)+'<div class="verdict" role="status"></div><div class="plot"></div><p class="hint" id="test"></p><p class="hint">The white point is the next estimate. Gold marks capacity. A straight-line fit cannot account for seasonality or unexpected changes.</p></div>')
 const fit=a=>{let n=a.length,mid=(n-1)/2;return Math.max(0,Math.round(a.reduce((s,v)=>s+v,0)/n+(n-mid)*a.reduce((s,v,i)=>s+v*(i-mid),0)*12/(n*(n*n-1))))}
 function update(){
 const cap=value('capacity'),raw=find('input').value.split(',').map(s=>s.trim()),msg=find('.verdict')
 if(raw.length<4||raw.length>24||raw.some(x=>!/^\d{1,5}$/.test(x))){find('.plot').textContent='';find('#test').textContent='';msg.textContent='Enter 4–24 whole numbers separated by commas.';return}
 const a=raw.map(Number),next=fit(a),err=Math.abs(fit(a.slice(0,-1))-a.at(-1))
 msg.textContent=next+' requests expected · '+(next>cap?(next-cap)+' over capacity':(cap-next)+' spare slots')
 find('#test').textContent='Backtest using earlier weeks only: the last prediction missed by '+err+' requests.'
 plot([...a,next],cap,true)
 }
 all('input').forEach(x=>x.oninput=update);update()
}
function time(){
 panel('Time savings','Estimate','<div class="labpad">'+slider('n','Tasks per week',0,500,60)+slider('duration','Minutes per task',1,120,10)+slider('saving','Time saved after review (%)',0,100,70)+slider('cost','Hourly labour cost',1,250,55)+'<div class="verdict" role="status"></div><p class="hint">Estimated capacity over 52 weeks before implementation and maintenance costs. Actual cash savings depend on how you use that time.</p></div>')
 function update(){
 const h=value('n')*value('duration')*value('saving')/6000
 find('.verdict').textContent=h.toFixed(1)+' hours per week · '+money(52*h*value('cost',money))+' annual capacity value'
 }
 all('input').forEach(e=>e.oninput=update);update()
}
function portal(){
 panel('Project portal','Sample project','<div class="labpad"><h3>Client onboarding</h3><progress aria-label="Completed milestones" max="5"></progress><div class="verdict" role="status"></div>'+['Confirm scope','Collect documents','Review prototype','Approve release','Complete handover'].map((name,i)=>'<label class="milestone"><input type="checkbox" '+(i<2?'checked':'')+'>'+name+'</label>').join('')+'<button class="do">Download status</button></div>')
 function update(){const a=all('input'),done=a.filter(x=>x.checked).length;find('progress').value=done;find('.verdict').textContent=done*20+'% complete · '+(done===5?'Ready to close':'Next up: '+a.find(x=>!x.checked).parentElement.textContent)}
 all('input').forEach(x=>x.onchange=update);find('.do').onclick=()=>download('progress',all('input').map(x=>({task:x.parentElement.textContent,complete:x.checked})));update()
}
const scenes={routing,design,rules,extract,sensor,forecast,time,portal}
function render(key){
 if(!buttons.some(b=>b.dataset.scene===key))key='routing'
 stop();stop=()=>{}
 buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.scene===key))
 stage.hidden=key==='analytics'
 if(!full)document.querySelector('.browser').hidden=!stage.hidden
 if(!stage.hidden)scenes[key]()
 if(full){
 const name=buttons.find(b=>b.dataset.scene===key).textContent
 document.getElementById('related').href=services[key]+'.html'
 document.getElementById('discuss').href='contact.html?demo='+key+'#brief'
 document.title=name+' | Innovarian Demo Studio'
 }
}
buttons.forEach(b=>b.onclick=()=>{if(full&&location.hash!=='#'+b.dataset.scene)location.hash=b.dataset.scene;else render(b.dataset.scene)})
if(full){
 const go=()=>render(location.hash==='#sales'?'forecast':location.hash.slice(1))
 window.addEventListener('hashchange',go);go()
}else render(new URLSearchParams(location.search).has('industry')?'analytics':'routing')
})()
