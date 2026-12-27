(() => {
  'use strict';
  const attempts = new WeakMap();
  const host = /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/;
  const trusted = /^https:\/\/(?:script\.google\.com|script\.googleusercontent\.com|[a-z0-9-]+-script\.googleusercontent\.com)$/;
  function token(){
    return Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,'0')).join('');
  }
  function submit(url,data){
    // Apps Script renders the acknowledgement in an HTML Service sandbox.
    // The one-use receipt travels only in the POST body and its response.
    return new Promise((resolve,reject)=>{
      const receipt=token(), frame=document.createElement('iframe'), post=document.createElement('form');
      frame.hidden=true;frame.name='lead_'+receipt;frame.title='Enquiry confirmation';frame.tabIndex=-1;
      post.hidden=true;post.method='POST';post.action=url;post.target=frame.name;
      for(const [name,value] of Object.entries({...data,receipt,origin:location.origin})){
        const el=document.createElement('input');el.type='hidden';el.name=name;el.value=value;post.append(el);
      }
      function finish(code){
        clearTimeout(timer);window.removeEventListener('message',receive);post.remove();frame.remove();resolve(code);
      }
      function receive(e){
        if(!trusted.test(e.origin)||e.data?.receipt!==receipt||e.data?.id!==data.id)return;
        finish(e.data.code==='error'?'storage':e.data.code);
      }
      const timer=setTimeout(()=>finish('timeout'),45000);
      window.addEventListener('message',receive);
      try{document.body.append(frame,post);post.submit()}catch(err){finish('error')}
    });
  }
  window.sendInnovarian=async function(form,extra={}){
    if(form.dataset.busy||form.dataset.saved)return;
    const status=form.querySelector('.send-status'), button=form.querySelector('[type="submit"]');
    const name=form.elements.namedItem('who')||form.elements.namedItem('name');
    const email=form.elements.namedItem('email'), note=form.elements.namedItem('idea')||form.elements.namedItem('notes');
    [name,email,note].forEach(x=>x.value=x.value.trim());
    if(!form.reportValidity())return;
    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)){status.textContent='Please check your email address.';email.focus();return}
    const url=window.INNOVARIAN_ENQUIRY_URL;
    if(!host.test(url)||!/^https?:$/.test(location.protocol)){
      status.textContent='Online enquiries are currently unavailable. Please contact info@innovarian.dev. Your details have not been sent.';return;
    }
    const data={source:form.id==='brief'?'Contact':'Project planner',name:name.value,email:email.value,message:note.value,company_url:form.elements.company_url.value,...extra};
    const key=JSON.stringify(data),last=attempts.get(form);
    const id=last?.key===key?last.id:token();attempts.set(form,{key,id});
    const controls=Array.from(form.elements).filter(e=>!e.disabled);
    form.dataset.busy='true';form.setAttribute('aria-busy','true');controls.forEach(e=>e.disabled=true);
    status.textContent='Sending your enquiry…';button.textContent='Sending…';
    let code;
    try{code=await submit(url,{...data,id})}catch{code='error'}
    delete form.dataset.busy;form.removeAttribute('aria-busy');controls.forEach(e=>e.disabled=false);
    if(code==='saved'){
      form.dataset.saved='true';button.disabled=true;button.textContent='Enquiry received';
      status.textContent='Thank you. Innovarian received your enquiry. Reference '+id.slice(0,10).toUpperCase()+'.';
      [name,email,note].forEach(e=>{e.value='';e.dispatchEvent(new Event('input'))});
      const another=document.createElement('button');another.type='button';another.className='btn line';another.textContent='New enquiry';
      another.onclick=()=>{[name,email,note].forEach(e=>e.readOnly=false);delete form.dataset.saved;attempts.delete(form);button.disabled=false;button.textContent='Send enquiry';status.textContent='';another.remove();name.focus()};
      status.append(document.createElement('br'),another);
      [name,email,note].forEach(e=>e.readOnly=true);

    }else{
      button.textContent='Send enquiry';
      status.textContent=code==='storage'?'We could not verify the save. Your details are still here. Please retry without changing them or email info@innovarian.dev. Reference '+id.slice(0,10).toUpperCase()+' (S3).':
        code==='timeout'?'The confirmation timed out. Your enquiry may have arrived. Please retry without changing your details. Reference '+id.slice(0,10).toUpperCase()+' (T3).':
        code==='invalid'?'Check your name, email and message, then try again.':code==='busy'?'We are receiving a lot of enquiries. Please try again later.':'We could not confirm receipt. Retry without changing your details, or contact info@innovarian.dev. Reference '+id.slice(0,10).toUpperCase()+'.';
    }
  };
})();
