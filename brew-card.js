/* Local PNG rendering. Never upload a journal or call a remote QR service. */
const showBrewCard = (() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const dialog=$('brewCard'), notes=$('cardNotes'), qr=$('cardQR'), preview=$('cardPreview');
  const save=$('saveCard'),share=$('shareCard'),status=$('cardStatus');
  let revision=0, objectURL;

  function recipeCode(item) {
    const url=new URL('https://brew.nancynesia.com/');
    const custom=item.recipe==='custom';
    const keys=['recipe','dose','ratio','grind','hotTemp','roomTemp','coolTemp'];
    if (item.recipe==='kasuya') keys.push('balance','strength');
    for (const key of keys) if (item[key]!=null) url.searchParams.set(key,item[key]);
    if (custom) {
      // Imported recipes can carry extra properties. Only publish recipe fields.
      const fields=['name','brewer','dose','ratio','temp','cool','end','steps','text','at','grams','sw'];
      url.searchParams.set('definition',JSON.stringify(item.definition,fields));
      url.hash='plan='+url.search.slice(1);url.search='';
    }
    if (url.href.length>1000) return null;
    const code=qrcode(0,'M');code.addData(url.href,'Byte');code.make();return code;
  }

  function render({item,info,roaster,switchMode,t},art,code,withNotes) {
    const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=1920;
    const c=canvas.getContext('2d'),green='#183d32',paper='#f8f6f1',orange='#ef8856',rust='#a14b25';
    function box(x,y,w,h,r,color) {
      c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
    }
    function text(value,x,y,size,color=green,width=810,weight=750) {
      let s=String(value).replace(/\s+/g,' ').trim();
      const font=()=>{c.font=`${weight} ${size}px ${weight>=700?'Manrope':'DM'}, sans-serif`;};
      font();while(size>34 && c.measureText(s).width>width){size-=2;font();}
      if(c.measureText(s).width>width){
        const chars=Array.from(s);while(chars.length && c.measureText(chars.join('')+'…').width>width) chars.pop();
        s=chars.join('')+'…';
      }
      c.fillStyle=color;c.fillText(s,x,y);
    }
    box(0,0,1080,1920,0,green);
    text('Mr. Brew',84,210,84,paper);text('by Nancynesia',90,270,34,orange,440,600);
    c.drawImage(art,616,78,430,275);
    box(68,365,944,1010,54,paper);
    text(info.method,128,466,44,rust);
    text(item.beans|| (switchMode?'Hario Switch':'Hario V60'),128,584,87);
    text([roaster,item.roast].filter(Boolean).join('  ·  '),128,656,44,green,810,500);
    if(item.rating) text('★ '.repeat(item.rating)+'☆ '.repeat(5-item.rating),128,748,60,rust);
    box(120,800,840,300,34,'#e4ecdf');
    [['cardDose',info.coffeeDose],['cardRatio',info.ratio],['cardGrind',info.grind],['cardTemp',info.waterTemp]].forEach(([label,value],i)=>{
      const x=164+(i%2)*405,y=858+Math.floor(i/2)*139;
      text(t(label),x,y,34,green,350,500);text(value,x,y+62,55,green,350);
    });
    if(info.flavors) text(info.flavors,128,1188,46,rust);
    if(withNotes){
      const words=info.tastingNote.trim().split(/\s+/);let first='';c.font='500 38px DM, sans-serif';
      while(words.length && c.measureText(first+' '+words[0]).width<810) first+=' '+words.shift();
      text(first,128,1256,38,green,810,500);text(words.join(' '),128,1310,38,green,810,500);
    } else text('Better coffee, one pour at a time.',128,1280,40,green,810,500);
    if(code){
      const count=code.getModuleCount(),scale=Math.floor(396/(count+8));
      box(62,1422,404,404,24,'#fff');c.fillStyle='#10271f';
      const offset=Math.floor((404-count*scale)/2);
      for(let row=0;row<count;row++)for(let col=0;col<count;col++)if(code.isDark(row,col))
        c.fillRect(62+offset+col*scale,1422+offset+row*scale,scale,scale);
      text(t('scanCard'),506,1590,43,orange,530);
    }
    text('brew.nancynesia.com',code?506:100,1666,code?45:73,paper,code?520:880);
    const png=canvas.toDataURL('image/png').split(',')[1];
    if(!png) throw new Error('PNG');
    return new Blob([Uint8Array.from(atob(png),ch=>ch.charCodeAt(0))],{type:'image/png'});
  }

  function clear() {
    revision++;preview.removeAttribute('src');preview.alt='Brew Card';
    if(objectURL) URL.revokeObjectURL(objectURL);objectURL=null;
    share.onclick=save.onclick=null;save.disabled=share.disabled=true;
  }
  dialog.onclose=()=>{clear();notes.onchange=qr.onchange=null;};
  return function open(data){
    const {item,t,info}=data;
    notes.checked=false;notes.parentElement.hidden=!item.note;
    qr.checked=item.recipe!=='custom';$('qrLabel').textContent=t(qr.checked?'recipeQR':'customQR');
    const art=new Image();art.src=data.switchMode?'switch.svg':'v60.svg';
    const assets=Promise.all([art.decode(),document.fonts.load('750 44px Manrope'),document.fonts.load('500 38px DM')]);
    async function refresh(){
      clear();const id=revision;status.textContent='…';
      try {
        const code=qr.checked?recipeCode(item):null,tooLong=qr.checked&&!code;
        if(tooLong) qr.checked=false;
        const withNotes=notes.checked;
        await assets;
        if(id!==revision)return;
        const blob=render(data,art,code,withNotes);
        preview.src=objectURL=URL.createObjectURL(blob);
        preview.alt=[info.method,item.beans,info.coffeeDose,info.ratio,info.grind,info.waterTemp,info.rating,info.flavors].filter(Boolean).join(' · ');
        const name='mr-brew.png';save.disabled=false;
        save.onclick=()=>{const a=document.createElement('a');a.href=objectURL;a.download=name;a.click();};
        const files=[new File([blob],name,{type:'image/png'})];
        const native=!!(navigator.share && navigator.canShare?.({files}));share.hidden=!native;
        status.textContent=tooLong?t('qrLong'):t(native?'cardReady':'cardFallback');
        share.disabled=!native;
        share.onclick=async()=>{
          try {await navigator.share({files});}
          catch(e){if(id===revision && e.name!=='AbortError')status.textContent=t('cardFallback');}
        };
      }catch{if(id===revision)status.textContent=t('cardError');}
    }
    notes.onchange=qr.onchange=refresh;dialog.showModal();dialog.scrollTop=0;refresh();
  };
})();
