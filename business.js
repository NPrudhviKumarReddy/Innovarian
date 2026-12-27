(() => {
  'use strict';
  const q = (s,root=document) => root.querySelector(s);
  const all = (s,root=document) => [...root.querySelectorAll(s)];
  for (const bar of all('[data-filter]')) {
    const kind = bar.dataset.filter;
    const items = all('[data-item="'+kind+'"]');
    const search = q('input',bar), category=q('select',bar), no=q('.noresults',bar.parentElement);
    const update = () => {
      const words=search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
      let count=0;
      for(const item of items){
        const haystack=item.textContent.toLowerCase();
        const show=(!category.value||item.dataset.cat.split(' ').includes(category.value)) && words.every(w=>haystack.includes(w));
        item.hidden=!show;if(show) count++;
      }
      q('.filtercount',bar).textContent=count+' of '+items.length+' shown';
      if(no) no.hidden=count>0;
    };
    search.addEventListener('input',update);category.addEventListener('change',update);update();
  }
  const goal=q('#industry-goal');
  if(goal){
    const recommendations=[
      ['Start with the customer journey','Check service pages, search intent, local business details and the enquiry journey on mobile.','website-design-development.html','Web design','seo.html','SEO'],
      ['Start with a repeatable task','Measure the current volume and exception rate, then prototype a reviewed automation using sample requests.','ai-automation.html','Automation','tools.html#rules','Try approvals'],
      ['Start with one complete workflow','Map the handoffs for staff and customers; prototype a portal with a clear status and access model.','custom-software.html','Custom software','tools.html#portal','Try portal'],
      ['Start with a trusted measure','Agree definitions, reconcile two data sources and create a view for one recurring business decision.','power-bi-analytics.html','Analytics','tools.html#forecast','Try forecasting'],
      ['Start with one device','Use a representative sensor under realistic connectivity, power and error conditions. Test missing data and alerts.','iot-development.html','IoT','tools.html#sensor','Try monitoring'],
      ['Start with your hardest assumption','Test feasibility and user value with the smallest working prototype and explicit pass criteria.','product-research.html','Product research','process.html#readiness','Check readiness']
    ];
    const refresh=()=>{
      const a=recommendations[Number(goal.value)]||recommendations[0], root=q('#industry-recommend');
      root.replaceChildren();
      const head=document.createElement('h3');head.textContent=a[0];
      const p=document.createElement('p');p.textContent=a[1];
      const links=document.createElement('div');links.className='bizactions';
      for(let i=2;i<a.length;i+=2){const x=document.createElement('a');x.href=a[i];x.textContent=a[i+1];x.className=i===2?'btn':'btn line';links.append(x);}
      root.append(head,p,links);
    };
    goal.addEventListener('change',refresh);refresh();
  }
  const download = (value,name) => {
    const url=URL.createObjectURL(new Blob([value],{type:'text/plain;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  };
  const enquiry = (value) => {
    try {sessionStorage.setItem('project',value);location.href='contact.html#brief';}
    catch {download(value,'innovarian-project-brief.txt');location.href='contact.html#brief';}
  };
  const calc=q('#business-calc');
  if(calc){
    const ids=['requests','minutes','reduced','rate'];
    const money=new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD',maximumFractionDigits:0});
    function update(){
      const [requests,minutes,reduced,rate]=ids.map(id=>Number(q('#'+id).value));
      ids.forEach((id,i)=>q('#'+id+'-out').textContent=[requests,minutes,reduced,rate][i]+(id==='reduced'?'%':''));
      const weekly=requests*minutes/60*reduced/100, annual=weekly*rate*52;
      q('#weekly-out').textContent=weekly.toFixed(1)+' h';q('#annual-out').textContent=money.format(annual);
      return 'Automation opportunity (illustrative estimate)\nRequests/week: '+requests+'\nMinutes/request: '+minutes+'\nAssumed reduction: '+reduced+'%\nHourly labour value: AUD '+rate+'\nWeekly capacity recovered: '+weekly.toFixed(1)+' hours\nEstimated annual capacity value: '+money.format(annual)+'\nNot cash savings or a quote. Please validate assumptions, costs and review needs.';
    }
    ids.forEach(id=>q('#'+id).addEventListener('input',update));update();q('#calc-brief').addEventListener('click',()=>enquiry(update()));
  }
  const readiness=q('#readiness');
  if(readiness){
    const checks=all('[data-ready]',readiness);
    const update=()=>{
      const n=checks.filter(c=>c.checked).length;
      q('#ready-result').textContent=n+' of '+checks.length+' prepared';q('#ready-progress').value=n;
      q('#ready-guidance').textContent=n<2?'Start with the business problem and the people using the system. We can help define the rest during discovery.':n<5?'Good starting point. Review the remaining items and bring any available examples to the first conversation.':'You have a strong starting point. We can review these assumptions and define scope together.';
    };
    const brief=()=>['Innovarian project readiness checklist',...checks.map(x=>(x.checked?'Prepared: ':'To discuss: ')+x.dataset.ready),'','Project context: '+(q('#ready-notes').value.trim()||'To discuss')].join('\n');
    checks.forEach(c=>c.addEventListener('change',update));update();
    q('#ready-contact').addEventListener('click',()=>enquiry(brief()));
    q('#ready-download').addEventListener('click',()=>download(brief(),'innovarian-readiness-checklist.txt'));
  }
  const buttons=all('[data-arch]');
  if(buttons.length){
    const panels=all('[data-arch-panel]');
    const active=(id)=>{for(const b of buttons)b.setAttribute('aria-pressed',String(b.dataset.arch===id));for(const p of panels)p.hidden=p.dataset.archPanel!==id;};
    buttons.forEach(b=>b.addEventListener('click',()=>active(b.dataset.arch)));active(buttons[0].dataset.arch);
  }
  const stages=all('.phaseNav a');
  stages.forEach(a=>a.addEventListener('click',()=>stages.forEach(x=>x.classList.toggle('active',x===a))));
})();
