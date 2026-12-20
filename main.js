/* Braxart — gemeinsames Script: Navigation, Scroll-Animationen, Lightbox, Kontaktformular */
(function(){
  var doc=document.documentElement;
  doc.classList.add('js');
  var EN=doc.lang==='en';function T(de,en){return EN?en:de;}
  function eur(n){return new Intl.NumberFormat(EN?'en-GB':'de-DE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(n);}

  // Materialien: Symbol, Name, Kurzinfo, hervorgehoben?
  var I='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">';
  var MAT={
    spray:[I+'<rect x="7" y="8" width="10" height="13" rx="2"/><path d="M9 8V6h6v2M11 6V4h2v2M19 5h.01M21 3h.01M21 7h.01"/></svg>',T('Montana-Sprühdosen','Montana spray cans'),T('Farbflächen, Verläufe und Graffiti','Colour fields, gradients and graffiti')],
    posca:[I+'<path d="M15 4l5 5-10 10H5v-5L15 4z"/><path d="M13 6l5 5"/></svg>',T('Posca-Marker','Posca markers'),T('Linien, Konturen und Details','Lines, outlines and details')],
    collage:[I+'<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8 8.5L20 16M8 15.5L20 8"/></svg>',T('Magazin-Collage','Magazine collage'),T('ausgeschnitten und aufgeklebt','cut out and glued on'),1],
    money:[I+'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 9.5h.01M17.5 14.5h.01"/></svg>',T('Echte Dollarnoten','Real dollar bills'),T('im Hintergrund eingearbeitet','worked into the background'),1]
  };


  // Navigation: Rahmen beim Scrollen, Mobilmenü
  var nav=document.querySelector('.nav');
  function onScroll(){if(nav)nav.classList.toggle('scrolled',window.scrollY>8);}
  window.addEventListener('scroll',onScroll,{passive:true});onScroll();
  var burger=document.querySelector('.burger');
  if(burger){
    burger.addEventListener('click',function(){
      var open=doc.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded',open);
    });
    document.querySelectorAll('.mmenu a').forEach(function(a){
      a.addEventListener('click',function(){doc.classList.remove('menu-open');});
    });
  }

  // Mobilmenü: neben jedem Punkt ein Ausschnitt aus einem Werk
  var self=document.querySelector('script[src$="main.js"]');
  if(self){
    var base=self.getAttribute('src').replace('main.js','');
    var pics={'index.html':'start','galerie.html':'galerie','ausstellung.html':'ausstellung','ueber.html':'ueber','auftragsarbeiten.html':'auftrag','kontakt.html':'kontakt'};
    document.querySelectorAll('.mmenu a:not([hreflang])').forEach(function(a){
      var p=pics[a.getAttribute('href')];if(!p)return;
      var i=document.createElement('i');i.setAttribute('aria-hidden','true');
      if(p==='kontakt'){i.className='mail';i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><rect x="3" y="5.5" width="18" height="13" rx="2.5"/><path d="M4 8l8 5.5L20 8"/></svg>';}
      else i.style.background='url("'+new URL(base+'braxart-menu-'+p+'.jpg',location.href)+'") center/cover';
      a.appendChild(i);
    });
  }

  // Einblenden beim Scrollen
  var reveals=document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var io=new IntersectionObserver(function(entries){
      entries.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});
    },{rootMargin:'0px 0px -8% 0px',threshold:.08});
    reveals.forEach(function(el){io.observe(el);});
  }else{reveals.forEach(function(el){el.classList.add('in');});}

  // Bilder: Platzhalter entfernen, sobald geladen (auch bei Fehler, damit nichts hängen bleibt)
  document.querySelectorAll('.art img').forEach(function(img){
    var a=img.closest('.art');function done(){a.classList.add('ld');}
    if(img.complete&&img.naturalWidth)done();else{img.addEventListener('load',done);img.addEventListener('error',done);}
  });

  // Lightbox für alle Elemente mit .art[data-title]
  var arts=[].slice.call(document.querySelectorAll('.art[data-title]'));
  if(arts.length){buildLightbox(arts);}
  if(arts.length&&document.getElementById('gallery'))buildShowroom(arts);

  // Galerie: 3D-Showroom zum Durchwischen, Tippen öffnet die Werk-Ansicht
  function buildShowroom(arts){
    var box=document.createElement('div');box.className='show';
    box.innerHTML='<div class="show-rail"></div><div class="show-bar"><button type="button" aria-label="'+T('Zurück','Previous')+'">‹</button><p><b></b><small></small></p><button type="button" aria-label="'+T('Weiter','Next')+'">›</button></div>';
    var rail=box.firstChild,gal=document.getElementById('gallery');
    var items=arts.map(function(a){
      var b=document.createElement('button'),i=a.querySelector('img').cloneNode();
      b.type='button';b.appendChild(i);b.onclick=function(){a.click();};
      if(a.dataset.new){b.style.order=-1;b.insertAdjacentHTML('beforeend','<span class="show-new">'+T('Neu','New')+'</span>');}
      rail.appendChild(b);return b;
    });
    gal.insertBefore(box,gal.firstChild);
    var cur=0,tick=0;
    function paint(){
      tick=0;var mid=rail.scrollLeft+rail.clientWidth/2,best=1e9;
      items.forEach(function(b,i){
        if(b.hidden)return;
        var d=(b.offsetLeft-rail.offsetLeft+b.offsetWidth/2-mid)/b.offsetWidth,c=Math.max(-1.4,Math.min(1.4,d));
        b.style.transform='rotateY('+(-32*c)+'deg) scale('+(1-.14*Math.abs(c))+')';
        b.style.opacity=1-.35*Math.min(1,Math.abs(c));
        if(Math.abs(d)<best){best=Math.abs(d);cur=i;}
      });
      var a=arts[cur];box.style.setProperty('--art','url("'+items[cur].firstChild.src+'")');
      box.querySelector('b').textContent=a.dataset.title;
      box.querySelector('small').textContent=a.dataset.size+' · '+a.dataset.year+(a.dataset.price?' · '+eur(a.dataset.price):'');
    }
    rail.addEventListener('scroll',function(){if(!tick)tick=requestAnimationFrame(paint);},{passive:true});
    [].forEach.call(box.querySelectorAll('.show-bar>button'),function(btn,k){
      btn.onclick=function(){rail.scrollBy({left:(k?1:-1)*(items[0].offsetWidth+8||(rail.clientWidth*.6)),behavior:'smooth'});};
    });
    // Format-Filter gilt auch im Showroom
    document.querySelectorAll('.seg button[data-f]').forEach(function(s){s.addEventListener('click',function(){
      items.forEach(function(b,i){b.hidden=s.dataset.f!=='all'&&arts[i].closest('.group').dataset.size!==s.dataset.f;b.style.display=b.hidden?'none':'';});
      rail.scrollLeft=0;paint();
    });});
    var f=new URLSearchParams(location.search).get('format');
    if(f)items.forEach(function(b,i){b.hidden=arts[i].closest('.group').dataset.size!==f;b.style.display=b.hidden?'none':'';});
    paint();
  }

  function buildLightbox(arts){
    var lb=document.createElement('div');
    lb.className='lb';lb.setAttribute('role','dialog');lb.setAttribute('aria-modal','true');lb.setAttribute('aria-label',T('Werk-Ansicht','Artwork view'));
    lb.innerHTML=
      '<div class="lb-stage">'+
        '<span class="lb-count"></span>'+
        '<button class="lb-btn lb-prev" aria-label="'+T('Vorheriges Werk','Previous piece')+'">‹</button>'+
        '<img class="lb-img" alt="">'+
        '<button class="lb-btn lb-next" aria-label="'+T('Nächstes Werk','Next piece')+'">›</button>'+
      '</div>'+
      '<aside class="lb-side">'+
        '<h2 class="lb-title"></h2>'+
        '<div class="lb-meta"></div>'+
        '<p class="lb-desc"></p>'+
        '<p class="lb-price"></p>'+
        '<a class="btn btn-dark lb-ask" href="kontakt.html">'+T('Dieses Werk anfragen','Enquire about this piece')+'</a>'+
        '<div class="lb-mat"><small>'+T('Material','Materials')+'</small><ul></ul><p class="note"></p></div>'+
        '<div class="lb-scale"><small>'+T('Größenvergleich (Person 1,75 m)','Size comparison (person 1.75 m)')+'</small><div class="lb-svg"></div></div>'+
      '</aside>'+
      '<button class="lb-btn lb-close" aria-label="'+T('Schließen','Close')+'">✕</button>';
    document.body.appendChild(lb);
    var img=lb.querySelector('.lb-img'),idx=0,lastFocus=null;

    function show(i){
      idx=(i+arts.length)%arts.length;
      var a=arts[idx],src=a.querySelector('img');
      img.classList.remove('ready');
      img.onload=function(){img.classList.add('ready');};
      img.src=a.dataset.full||src.currentSrc||src.src;
      img.alt=src.alt;
      if(img.complete)img.classList.add('ready');
      lb.querySelector('.lb-title').textContent=a.dataset.title;
      var meta='';
      if(a.dataset.new)meta+='<span class="chip chip-accent">'+T('Neu','New')+'</span>';
      if(a.dataset.size)meta+='<span class="chip chip-accent">'+a.dataset.size+'</span>';
      if(a.dataset.year)meta+='<span class="chip">'+a.dataset.year+'</span>';
      meta+='<span class="chip">'+T('Handgemalt · Unikat','Hand-painted · one of a kind')+'</span>';
      if(a.dataset.expo)meta+='<a class="chip" style="background:#e8f7ec;color:#1d7a35;font-weight:600" href="ausstellung.html">'+T('Ausgestellt in Bad Soden ›','On show in Bad Soden ›')+'</a>';
      lb.querySelector('.lb-meta').innerHTML=meta;
      lb.querySelector('.lb-desc').textContent=a.dataset.desc||'';
      lb.querySelector('.lb-price').innerHTML=a.dataset.price?'<b>'+eur(a.dataset.price)+'</b><small>'+T('Endpreis · Unikat · zzgl. Versand','Final price · one of a kind · plus shipping')+'</small>':'';
      var ask=lb.querySelector('.lb-ask'),st=a.dataset.status;
      if(st){
        lb.querySelector('.lb-meta').insertAdjacentHTML('afterbegin','<span class="chip" style="background:#1d1d1f;color:#fff;font-weight:600">'+(st==='private'?T('Privatsammlung · nicht verkäuflich','Private collection · not for sale'):st==='donated'?T('Gespendet · nicht verkäuflich','Donated · not for sale'):T('Verkauft','Sold'))+'</span>');
        ask.textContent=T('Ähnliches Werk anfragen','Commission something similar');
        ask.href='kontakt.html?betreff=auftrag&werk='+encodeURIComponent(T('Ähnlich wie ','Similar to ')+a.dataset.title);
      }else{
        ask.textContent=T('Dieses Werk anfragen','Enquire about this piece');
        ask.href='kontakt.html?werk='+encodeURIComponent(a.dataset.title+(a.dataset.size?' ('+a.dataset.size+')':''));
      }
      lb.querySelector('.lb-svg').innerHTML=scaleSVG(+a.dataset.w,+a.dataset.h);
      var mat=lb.querySelector('.lb-mat'),html='';
      (a.dataset.mat||'spray,posca').split(',').forEach(function(k,i){
        var d=MAT[k];if(d)html+='<li class="'+(d[3]?'hi':'')+'" style="transition-delay:'+(.12+i*.09)+'s">'+d[0]+'<div><b>'+d[1]+'</b><span>'+d[2]+'</span></div></li>';
      });
      mat.querySelector('ul').innerHTML=html;
      mat.querySelector('.note').textContent=a.dataset.note||'';
      mat.classList.remove('in');void mat.offsetWidth;mat.classList.add('in');
      lb.querySelector('.lb-count').textContent=(idx+1)+' / '+arts.length;
    }
    function open(i){lastFocus=document.activeElement;show(i);lb.classList.add('open');doc.style.overflow='hidden';lb.querySelector('.lb-close').focus();}
    function close(){lb.classList.remove('open');doc.style.overflow='';if(lastFocus)lastFocus.focus();}

    arts.forEach(function(a,i){
      a.setAttribute('tabindex','0');a.setAttribute('role','button');
      a.addEventListener('click',function(e){e.preventDefault();open(i);});
      a.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();open(i);}});
    });
    lb.querySelector('.lb-prev').onclick=function(){show(idx-1);};
    lb.querySelector('.lb-next').onclick=function(){show(idx+1);};
    lb.querySelector('.lb-close').onclick=close;
    lb.querySelector('.lb-stage').addEventListener('click',function(e){if(e.target===this)close();});
    document.addEventListener('keydown',function(e){
      if(!lb.classList.contains('open'))return;
      if(e.key==='Escape')close();
      if(e.key==='ArrowRight')show(idx+1);
      if(e.key==='ArrowLeft')show(idx-1);
    });
    // Wischen auf dem Handy
    var x0=null;
    lb.addEventListener('touchstart',function(e){x0=e.touches[0].clientX;},{passive:true});
    lb.addEventListener('touchend',function(e){
      if(x0===null)return;var dx=e.changedTouches[0].clientX-x0;
      if(Math.abs(dx)>50)show(idx+(dx<0?1:-1));x0=null;
    });
    // Direkt verlinkbar: galerie.html#werk-slug
    var h=location.hash.slice(1);
    if(h){arts.forEach(function(a,i){if(a.id===h)open(i);});}
  }

  // Maßstabsgrafik: Leinwand neben einer 1,75-m-Person
  function scaleSVG(w,h){
    if(!w||!h)return'';
    var k=0.8,W=320,H=200,floor=190;          // 0,8 px pro cm
    var cx=W/2+10,cy=floor-150*k;             // Bildmitte auf 1,50 m Höhe
    var rw=w*k,rh=h*k,px=cx-rw/2-36;
    var p='<svg viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+T('Leinwand '+w+' mal '+h+' Zentimeter neben einer Person','Canvas '+w+' by '+h+' centimetres next to a person')+'">'+
      '<line x1="0" y1="'+floor+'" x2="'+W+'" y2="'+floor+'" stroke="#d2d2d7"/>'+
      '<rect x="'+(cx-rw/2)+'" y="'+(cy-rh/2)+'" width="'+rw+'" height="'+rh+'" rx="2" fill="#e8b923" fill-opacity=".25" stroke="#8a6a00" stroke-width="1.2"/>'+
      '<text x="'+cx+'" y="'+(cy+4)+'" text-anchor="middle" font-size="11" fill="#1d1d1f" font-family="-apple-system,Segoe UI,sans-serif">'+w+'×'+h+'</text>'+
      '<g fill="#c7c7cc"><circle cx="'+px+'" cy="'+(floor-175*k+10)+'" r="9"/>'+
      '<rect x="'+(px-12)+'" y="'+(floor-175*k+21)+'" width="24" height="'+(175*k-21)+'" rx="10"/></g>'+
      '</svg>';
    return p;
  }

  // Kontaktformular: Senden ohne Seitenwechsel
  var form=document.getElementById('contactForm');
  if(form){
    var params=new URLSearchParams(location.search),q=params.get('werk');
    if(params.get('betreff')==='auftrag'){var s=form.querySelector('#subject');if(s)s.selectedIndex=1;}
    if(q){
      var sel=form.querySelector('#subject');if(sel&&params.get('betreff')!=='auftrag')sel.selectedIndex=0;
      var werk=form.querySelector('#werk');if(werk)werk.value=q;
      var msg=form.querySelector('#message');if(msg&&!msg.value)msg.value=params.get('betreff')==='auftrag'?T('Hallo Max, ich hätte gern eine Auftragsarbeit ('+q+'). ','Hi Max, I’d love a commission ('+q+'). '):T('Hallo Max, ich interessiere mich für „'+q+'“. ','Hi Max, I’m interested in “'+q+'”. ');
    }
    form.addEventListener('submit',function(e){
      if(!window.fetch)return;
      e.preventDefault();
      var btn=form.querySelector('button[type=submit]'),status=document.getElementById('formStatus');
      btn.disabled=true;btn.textContent=T('Wird gesendet …','Sending …');status.textContent='';
      fetch(form.dataset.ajax,{method:'POST',headers:{'Accept':'application/json'},body:new FormData(form)})
        .then(function(r){return r.json().then(function(j){if(!r.ok||j.success==='false'||j.success===false)throw new Error(j.message||'Fehler');return j;});})
        .then(function(){
          form.hidden=true;document.getElementById('formDone').hidden=false;
        })
        .catch(function(){
          btn.disabled=false;btn.textContent=T('Nachricht senden','Send message');
          status.innerHTML=T('Das hat leider nicht geklappt. Bitte versuch es nochmal oder schreib direkt an ','Sorry, that didn’t work. Please try again or email ')+'<a href="mailto:mpoertner06@gmail.com">mpoertner06@gmail.com</a>.';
        });
    });
  }
})();

/* Alter aus Geburtstag (23.11.2006) + 3D-Kippen mit der Maus */
(function(){
  var now=new Date(),age=now.getFullYear()-2006;
  if(now.getMonth()<10||(now.getMonth()===10&&now.getDate()<23))age--;
  document.querySelectorAll('[data-age]').forEach(function(el){el.textContent=age;});

  if(!matchMedia('(hover:hover) and (pointer:fine)').matches||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  document.querySelectorAll('[data-tilt],.rail-item .art,.work .art,.ex .art,.ex-row .art').forEach(function(el){
    var max=+el.dataset.tilt||8,glare=document.createElement('span');
    glare.className='glare';el.classList.add('tilt');el.appendChild(glare);
    el.addEventListener('pointermove',function(e){
      var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      el.classList.add('tilting');
      el.style.transform='perspective(900px) rotateX('+((.5-y)*max)+'deg) rotateY('+((x-.5)*max)+'deg)';
      el.style.setProperty('--gx',x*100+'%');el.style.setProperty('--gy',y*100+'%');
    });
    el.addEventListener('pointerleave',function(){el.classList.remove('tilting');el.style.transform='';});
  });
})();
