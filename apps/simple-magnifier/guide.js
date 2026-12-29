(() => {
  'use strict';
  const $=id=>document.getElementById(id), ui=$('work');
  const media=$('movie');
  if (media) {
    const cues=[...document.querySelectorAll('a[data-time]')];
    cues.forEach(a=>a.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey) return;
      e.preventDefault();
      media.currentTime=Number(a.dataset.time);
      media.scrollIntoView({block:'nearest'});
      media.play().catch(()=>media.focus());
    }));
    media.addEventListener('timeupdate',()=>cues.forEach(a=>{
      const t=Number(a.dataset.time);
      if(media.currentTime>=t&&media.currentTime<t+6) a.setAttribute('aria-current','true');
      else a.removeAttribute('aria-current');
    }));
  }
  if(!ui)return;
  const app=ui.dataset.app,inputs=[...ui.querySelectorAll('input[name]')];
  const num=(value,digits)=>value.toLocaleString(document.documentElement.lang,{maximumFractionDigits:digits});
  const draw=(el,x,y)=>{el.setAttribute('x2',x);el.setAttribute('y2',y)};
  const read=el=>el.type==='checkbox' ? Number(el.checked) : el.valueAsNumber;
  const url=new URL(location.href);
  for(const input of inputs){
    const p=url.searchParams.get(input.name);
    if(p===null||!/^\d{1,6}(\.\d{1,3})?$/.test(p))continue;
    if(input.type==='checkbox'){input.checked=p==='1';continue}
    if(+p>=+input.min&&+p<=+input.max)input.value=p;
  }
  function render(){
    $('status').textContent='';
    $('shared').hidden=true;
    const ok=inputs.every(e=>e.checkValidity()&&Number.isFinite(read(e)));
    $('bad').hidden=ok;
    $('share').disabled=!ok;
    $('result').hidden=!ok;
    if(!ok)return;
    const [a,b,c]=inputs.map(read);
    if(app==='level'){
      const slope=Math.tan(b*Math.PI/180);
      const height=slope*a;
      $('lift').textContent=num(height,1)+' mm';
      $('grade').textContent=num(slope*100,2)+' %';
      const high=126-98*Math.sqrt(Math.min(1,slope));
      draw($('board'),337,high);draw($('rise'),337,high);
      $('formula').textContent=num(a,2)+' mm × tan('+num(b,2)+'°) ≈ '+num(height,1)+' mm';
    }else if(app==='ruler'){
      const radians=a*Math.PI/180,x=180+83*Math.cos(radians),y=104-83*Math.sin(radians);
      $('degrees').textContent=num(a,1)+'°';
      $('rest').textContent=num(360-a,1)+'°';
      $('formula').textContent='360° − '+num(a,1)+'° = '+num(360-a,1)+'°';
      $('wedge').setAttribute('d','M180 104 L263 104 A83 83 0 0 0 '+x+' '+y+' Z');
      draw($('arm'),x,y);
      $('point').setAttribute('cx',x);$('point').setAttribute('cy',y);
      $('degslider').value=a;
    }else{
      const rows=[...document.querySelectorAll('.labelrow')];
      $('sample').style.fontSize=b+'px';
      $('sample').classList.toggle('invert',Boolean(c));
      rows.forEach((r,i)=>r.classList.toggle('on',i+1===a));
      $('prev').disabled=a<=1;$('next').disabled=a>=rows.length;
      $('linevalue').textContent=a+' / '+rows.length;
      $('scalevalue').textContent=b+' px';
      $('announce').textContent=rows[a-1].textContent;
    }
  }
  if(app==='loupe'){
    const change=step=>{inputs[0].valueAsNumber+=step;render()};
    $('prev').onclick=()=>change(-1);
    $('next').onclick=()=>change(1);
  }
  if(app==='ruler')$('degslider').oninput=()=>{inputs[0].value=$('degslider').value;render()};
  ui.addEventListener('input',render);
  $('reset').onclick=()=>{
    inputs.forEach(e=>{if(e.type==='checkbox')e.checked=e.defaultChecked;else e.value=e.defaultValue});
    render();
  };
  $('share').onclick=async()=>{
    if($('share').disabled)return;
    const link=new URL(location.pathname,location.origin);
    for (const e of inputs) if(e.name)link.searchParams.set(e.name,read(e));
    const target=link.href;
    try { await navigator.clipboard.writeText(target);$('status').textContent=$('share').dataset.done }
    catch { $('shared').hidden=false; $('shared').value=target; $('shared').select() }
  };
  render();
})();
