/* Ajax Web3Forms with local SweetAlert confirmation. No redirect. */
(() => {
  const params=new URLSearchParams(location.search);
  // GTM installs the Google tag only after opt-in. Never send form values.
  function measure(name, fields) {
    if (!window.__swtGtmLoaded || typeof window.gtag !== 'function' ||
        /\/safeguarding\.html$/i.test(location.pathname)) return;
    try {
      window.gtag('event', name, {
        send_to: 'G-GWCPTLHF8D',
        page_location: location.origin + location.pathname,
        ...fields
      });
    } catch { /* Analytics must never interrupt contact or confirmation. */ }
  }
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    if (['wa.me','api.whatsapp.com','web.whatsapp.com'].includes(link.hostname)) {
      measure('whatsapp_click', {contact_method:'whatsapp'});
    }
  });
  const forms=[...document.querySelectorAll('form[data-web3form]')];
  const clean=s=>String(s||'').trim();
  forms.forEach(form=>{
    const initial=Date.now(),status=form.querySelector('[role="status"]'),button=form.querySelector('[type="submit"]');
    const set=(s,k)=>{if(status){status.textContent=s;status.dataset.status=k||''}};
    const area = params.get('area');
    const knownArea = ['Newport','Cardiff','Swansea','Bridgend','Neath','Barry','Valleys','South Wales Valleys','The South Wales Valleys'].includes(area);
    const tutor=clean(params.get('tutor'));
    const hint=clean(params.get('subject')||params.get('enquiry_subject'));
    const level=clean(params.get('level'));
    const focus = ['Welsh-medium','WJEC'].includes(params.get('focus')) ? params.get('focus') : '';
    const choices = [tutor, level, hint, focus, knownArea && area].filter(Boolean);
    if (choices.length && location.pathname.endsWith('/contact.html')) {
      const selection = document.createElement('div');
      selection.className = 'resource-inline mb-3';
      selection.textContent = 'Enquiring about ' + choices.join(' · ') + ' ';
      const reset = document.createElement('a');
      reset.href = './contact.html';
      reset.textContent = 'Clear selection';
      selection.append(reset);
      form.elements.namedItem('name').closest('.row').before(selection);
      form.elements.namedItem('message').placeholder = 'Tell us the year group, what you want to work on and when you are free.';
    }
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if(button.disabled || !form.reportValidity())return;
      const data=new FormData(form),email=clean(data.get('email')),phone=clean(data.get('phone'));
      const name=clean(data.get('name')),message=clean(data.get('message'));
      const digits=phone.replace(/\D/g,'');
      if(name.length<2){set('Please enter your name.','error');return;}
      if(!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)){set('Please check your email address.','error');return;}
      if(phone && (!/^[+\d().\s-]+$/.test(phone)||digits.length<8||digits.length>15)){set('Please check your WhatsApp/phone number.','error');return;}
      if(message.length<12){set('Please tell us a little about the student and tutoring needed.','error');return;}
      if(data.get('botcheck')||data.get('website')){set('Please contact us on WhatsApp.','error');return;}
      if(Date.now()-initial<900){set('Please check the details and try again.','error');return;}
      // Include only a known site page, never the query string or an external referrer.
      const source = location.pathname === '/contact.html' && document.referrer
        ? new URL(document.referrer) : new URL(location.href);
      if (source.origin === location.origin && (/^\/(?:areas\/|blog\/)?[a-z0-9-]+\.html$/.test(source.pathname) || source.pathname === '/')
          && source.pathname !== '/safeguarding.html') {
        data.set('enquiry_page', source.pathname);
      }
      if(focus)data.set("lesson_focus",focus);
      if(knownArea)data.set("requested_area",area);
      if(tutor)data.append('requested_tutor',tutor);
      if(hint)data.append('interest_subject',hint);
      if(level)data.append('interest_level',level);
      button.disabled=true;const old=button.innerHTML;button.textContent='Sending your enquiry…';set('Sending securely…');
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 20000);
      try{
        const response=await fetch('https://api.web3forms.com/submit',{method:'POST',signal:controller.signal,body:data,headers:{Accept:'application/json'}});
        let result;try{result=await response.json()}catch(_){result={};}
        if(!response.ok||result?.success!==true)throw new Error(result?.message||'The message could not be sent.');
        set('Thank you! Our team will contact you shortly.','success');form.reset();
        measure('generate_lead', {form_location: form.id || 'contact_page'});
        if(window.Swal?.fire){await window.Swal.fire({icon:'success',title:'Thank you!',text:'Our team will contact you shortly.',confirmButtonText:'Great!',confirmButtonColor:'#070769',background:'#ffffff',color:'#070769'});}
        else{window.alert('Thank you! Our team will contact you shortly.');}
      }catch(err){if(status?.dataset.status==='success')return;set('We could not confirm delivery. Please try again, WhatsApp +44 7480 231362 or email southwales@nwttutoring.com.','error');}
      finally{clearTimeout(timeout);button.disabled=false;button.innerHTML=old;}
    });
  });
})();
