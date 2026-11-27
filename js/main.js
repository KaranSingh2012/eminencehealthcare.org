(function(){
  const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
  const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
  const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
  const seg=(p,a,b)=>clamp((p-a)/(b-a));

  addEventListener('load',()=>requestAnimationFrame(()=>document.body.classList.add('ready')));
  addEventListener('pageshow',e=>{if(e.persisted){document.body.classList.remove('leaving');document.body.classList.add('ready')}});

  // page transitions
  $$('a[href]').forEach(a=>{
    const h=a.getAttribute('href');
    if(!h||h.startsWith('#')||h.startsWith('http')||h.startsWith('tel:')||h.startsWith('mailto:')||a.target)return;
    a.addEventListener('click',e=>{e.preventDefault();document.body.classList.add('leaving');setTimeout(()=>location.href=h,420)});
  });

  // nav
  const header=$('header'),bar=$('.bar'),burger=$('.burger'),menu=$('nav ul');
  burger&&burger.addEventListener('click',()=>{burger.classList.toggle('open');menu.classList.toggle('open')});

  // reveal
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
  $$('.rv,.clip').forEach(el=>io.observe(el));

  // counters
  const co=new IntersectionObserver(es=>es.forEach(e=>{
    if(!e.isIntersecting)return;co.unobserve(e.target);
    const n=+e.target.dataset.n,t0=performance.now();
    (function f(t){const k=clamp((t-t0)/1800);e.target.textContent=Math.round(n*ease(k))+(e.target.dataset.s||'');if(k<1)requestAnimationFrame(f)})(t0);
  }),{threshold:.6});
  $$('[data-n]').forEach(el=>co.observe(el));

  // cinematic scroll scene
  const cine=$('.cine');
  let layers={};
  if(cine){
    const L=id=>$('#'+id);
    layers={far:L('l-far'),mid:L('l-mid'),hosp:L('l-hosp'),fore:L('l-fore'),sun:L('l-sun'),clouds:L('l-clouds'),win:L('l-win'),
      c1:$('.c1'),c2:$('.c2'),c3:$('.c3'),white:$('.white'),cue:$('.scroll-cue'),dots:$$('.stage-count i'),beam:L('l-beam')};
  }
  const OX=800,OY=640;
  const zoom=(s)=>`translate(${OX} ${OY}) scale(${s}) translate(${-OX} ${-OY})`;
  function scene(){
    const r=cine.getBoundingClientRect(),total=cine.offsetHeight-innerHeight;
    const p=clamp(-r.top/total);
    const z=ease(seg(p,0,.74));
    layers.far.setAttribute('transform',zoom(1+z*.55));
    layers.mid.setAttribute('transform',zoom(1+z*1.3));
    layers.hosp.setAttribute('transform',zoom(1+z*3.1));
    layers.fore.setAttribute('transform',zoom(1+z*7)+` translate(0 ${z*120})`);
    layers.sun.setAttribute('transform',`translate(0 ${-seg(p,0,.45)*150+60}) scale(${1+z*.4})`);
    layers.clouds.setAttribute('transform',`translate(${-p*420} ${-z*40})`);
    layers.win.style.opacity=clamp(seg(p,.1,.5));
    layers.beam.style.opacity=.55*seg(p,.15,.5)*(1-seg(p,.7,.8));
    // copy scenes
    const a=1-seg(p,.12,.24);
    layers.c1.style.opacity=a;layers.c1.style.transform=`translateY(${-seg(p,.05,.24)*70}px) scale(${1+seg(p,.05,.24)*.04})`;
    const b=seg(p,.26,.34)*(1-seg(p,.5,.6));
    layers.c2.style.opacity=b;layers.c2.style.transform=`translateY(${(1-seg(p,.26,.36))*50-seg(p,.5,.6)*40}px)`;
    layers.white.style.opacity=seg(p,.68,.84);
    const c=seg(p,.8,.9);
    layers.c3.style.opacity=c;layers.c3.style.transform=`translateY(calc(-50% + ${(1-c)*50}px))`;
    layers.cue.style.opacity=1-seg(p,0,.06);
    const idx=p<.25?0:p<.62?1:2;
    layers.dots.forEach((d,i)=>d.style.setProperty('--f',i<idx?1:i===idx?1:0));
  }

  let ticking=false;
  function onScroll(){
    if(ticking)return;ticking=true;
    requestAnimationFrame(()=>{
      const h=document.documentElement;
      if(bar)bar.style.width=(scrollY/(h.scrollHeight-innerHeight)*100)+'%';
      if(header)header.classList.toggle('solid',scrollY>40);
      if(cine)scene();
      ticking=false;
    });
  }
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();

  // intro on first paint
  if(cine){layers.c1.style.opacity=1}

  // reviews
  const rv=$('#reviews');
  if(rv&&window.EMINENCE_REVIEWS&&window.EMINENCE_REVIEWS.length){
    const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
    $('.rgrid',rv).innerHTML=window.EMINENCE_REVIEWS.slice(0,3).map((r,i)=>
      `<div class="rev rv d${i+1}"><div class="stars">${'★'.repeat(r.rating||5)}</div><p>“${esc(r.text)}”</p><small>${esc(r.name)}${r.when?' · '+esc(r.when):''} · Google review</small></div>`).join('');
    rv.hidden=false;$$('.rv',rv).forEach(el=>io.observe(el));
  }

  // contact form -> eminence.hfpl@gmail.com via FormSubmit
  const form=$('#enquiry');
  if(form){
    const note=$('.note',form),btn=$('button',form);
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if(form.website.value)return; // honeypot
      if(!form.name.value.trim()||!form.hospital.value.trim()||!form.service.value){note.className='note err';note.textContent='Please fill in your name, hospital and the service you need.';return}
      const d={name:form.name.value.trim(),hospital:form.hospital.value.trim(),service:form.service.value,
        _subject:'New enquiry – '+form.hospital.value.trim()+' ('+form.service.value+')',_template:'table',_captcha:'false'};
      btn.disabled=true;btn.textContent='Sending…';note.className='note';note.textContent='';
      try{
        const res=await fetch('https://formsubmit.co/ajax/eminence.hfpl@gmail.com',{method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},body:JSON.stringify(d)});
        const j=await res.json();
        if(res.ok&&(j.success===true||j.success==='true')){note.className='note ok';note.textContent='Thank you, '+d.name+'. Your enquiry has been sent – our team will call you shortly.';form.reset()}
        else throw new Error(j.message||'failed');
      }catch(err){
        note.className='note err';
        note.innerHTML='We could not send this automatically. Please call <a href="tel:+918010117286"><u>8010117286</u></a> or <a href="mailto:eminence.hfpl@gmail.com?subject='+encodeURIComponent(d._subject)+'&body='+encodeURIComponent('Name: '+d.name+'\nHospital: '+d.hospital+'\nService: '+d.service)+'"><u>email us</u></a>.';
      }
      btn.disabled=false;btn.innerHTML='Send enquiry &rarr;';
    });
  }
})();
