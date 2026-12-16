const $=s=>document.querySelector(s),main=$('main'),sheet=$('aside'),nav=$('nav')
const icon=n=>'<i data-lucide="'+n+'"></i>',icons=()=>lucide.createIcons(),money=n=>n.toLocaleString('sv-SE')+' kr'
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const btn=(a,t,c='')=>'<button type="button" class="'+c+'" data-a="'+a+'">'+t+'</button>',cta=(a,t)=>btn(a,t,'primary'),soft=(a,t)=>btn(a,t,'soft'),line=(a,i,t)=>btn(a,icon(i)+'<span>'+t+'</span>'+icon('chevron-right'),'line')
const wrap=s=>'<div class="pad">'+s+'</div>',head=(t='',right='',a='back')=>'<header>'+btn(a,icon('chevron-left')+'Tillbaka')+'<b>'+t+'</b>'+right+'</header>'
const db={};[
['v1','Volvo V40 D2 Momentum',84900,'car1','Solna',7,13500,2016],['v2','Volvo V40 D2 Kinetic',79900,'car7','Nacka',12,16200,2016],['v3','Volvo V40 D2 Business',89900,'car2','Täby',19,12100,2017],['v4','Volvo V40 D2 Momentum',82500,'car6','Uppsala',71,14800,2016],
['p1','DualSense handkontroll PS5',475,'ps4','Södermalm',3],['p2','PS5 Slim Digital Edition 1 TB',4200,'ps1','Kungsholmen',4],['p3','Resident Evil Requiem PS5',395,'ps3','Bromma',9],['p4','PlayStation 5 med två kontroller',3750,'ps10','Göteborg',470],['p5','PS5 Slim med skivläsare',3900,'ps2','Malmö',610],['p6','Sony DualSense i limegrönt',590,'ps5','Nacka',13],['p7','PlayStation 5 Digital Edition',4100,'ps14','Solna',7],['p8','Spider-Man Miles Morales',199,'ps12','Täby',19],['p9','Spelpaket till PS5 och PS4',1200,'ps8','Sundbyberg',8],['p10','PS5 handkontroll i vitt',420,'ps9','Vasastan',2],
['h1','Specialized mountainbike 24”',3400,'home10','Nacka',11],['h2','Nintendo Switch med spel',2100,'home2','Lidingö',9],['h3','iPhone 11, 64 GB',1350,'home6','Stockholm',4],['h4','Apple HomePod mini',650,'home11','Bromma',8],['h5','Elektron Digitone Keys',6700,'home0','Uppsala',72],['h6','Aquador 22 HT',299000,'home1','Vaxholm',34]
].forEach(([id,title,price,img,city,km,miles,year],j)=>db[id]={id,title,price,img,city,km,miles,year,car:!!year,tryggad:id==='v1'||id==='v3',seller:['Johan Ek','Maja Lund','Oskar Berg','Sara Holm','Leo Nilsson','Emma Lind','Sofia Ek','Lina Berg','Filip Dahl','Lars Ali'][j%10],rating:[4.9,4.7,4.5,4.8,4.4,4.9,4.3,4.6][j%8],reviews:18+j*7})
const storage=k=>k.startsWith('chat')||k==='drafts'?sessionStorage:localStorage,get=k=>JSON.parse(storage(k)['b_'+k]||'[]'),put=(k,v)=>{if(!preview)storage(k)['b_'+k]=JSON.stringify(v)}
// Sellers opt in per listing. The buyer's filter is a separate, reversible choice.
const isCarSearch=term=>/volvo|v40|bil/i.test(term)
let onlyTryggad=sessionStorage.onlyTryggad==='1'
function setTryggad(value){
 onlyTryggad=value
 sessionStorage.onlyTryggad=value?'1':'0'
}
function carFilters(){
 const toggle='<button type="button" id="tryggad-filter" class="chip" aria-pressed="'+onlyTryggad+'" data-a="toggleTryggad" style="min-height:40px;background:'+(onlyTryggad?'#e4e5e9':'#eff3f8')+'">'+
  (onlyTryggad?'':icon('shield-check'))+'Tryggad Bilaffär'+(onlyTryggad?' '+icon('x'):'')+'</button>'
 const clear=onlyTryggad?btn('resetCars','Rensa alla filter','chip active'):''
 return '<div class="row" style="padding:10px 16px 0;gap:6px;flex-wrap:wrap">'+clear+toggle+'</div>'
}
function carGrid(xs){
 return '<div class="grid" style="gap:12px 9px">'+xs.map((x,j)=>
  '<article class="card" role="button" tabindex="0" style="border-radius:11px;overflow:hidden;border:1px solid #e0e1e4;box-shadow:0 2px 4px #19233412" data-a="open:'+x.id+':'+(j+1)+'">'+
  '<div class="pic" style="border-radius:0;aspect-ratio:1.28">'+photo(x,'')+heart(x)+'</div>'+
  '<div style="padding:10px 9px"><strong>Volvo V40</strong>'+
  '<small style="margin-top:3px">'+x.title.slice(10)+'</small>'+
  '<small>'+x.year+' · '+x.miles.toLocaleString('sv-SE')+' mil · Diesel</small>'+
  '<strong style="font-size:17px;margin:9px 0">'+money(x.price)+'</strong>'+
  '<small>'+x.city+' · '+x.km+' km</small>'+
  '<small style="margin:3px 0 0">'+(x.tryggad?'<b class="amp-unmask" style="color:#087958">Tryggad Bilaffär</b> · ':'')+'Privat</small></div></article>'
 ).join('')+'</div>'
}
function carFilterChoice(){
 if(!isCarSearch(q))return ''
 return '<h2>Betalning och ägarbyte</h2><button class="line" id="tryggad-choice" aria-pressed="'+onlyTryggad+'" data-a="editTryggad">'+
  icon(onlyTryggad?'circle-check':'circle')+'<span>Tryggad Bilaffär</span></button>'
}

let fav=get('fav'),q=sessionStorage.q?cleanTerm(sessionStorage.q):'',radius=+(sessionStorage.radius||0),sort=sessionStorage.sort||'Bästa träff',route=pathNow(),item,fromSaved=false,active=null,lastList='',pos=1,slide=0,steps=0,timer,depth=history.state?.depth||0
const all=Object.values(db),cars=all.filter(x=>x.car),gaming=all.filter(x=>x.id[0]==='p'),pick=s=>s.split(' ').map(k=>db[k]),photo=(x,cls='thumb')=>'<img alt="'+x.title+'" class="'+cls+'" src="assets/'+x.img+'.jpg">'
function props(x=item){return {listing_id:x.id,listing_category:x.car?'Cars':x.id[0]==='p'?'Gaming':'Other',listing_price:x.price,search_position:pos,...(x.car?{vehicle_make:'Volvo',vehicle_model:'V40',vehicle_year:x.year,tryggad_enabled:x.tryggad,vehicle_previously_saved:fromSaved,seller_type:'Private'}:{})}}
function notify(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',2100)}
function modal(t,s){sheet.innerHTML='<div class="row spread"><h2>'+t+'</h2>'+btn('close',icon('x'),'tap')+'</div>'+s;sheet.hidden=false;icons()}
function heart(x){return '<button aria-label="Spara '+x.title+'" class="heart '+(fav.includes(x.id)?'liked':'')+'" data-a="save:'+x.id+'">'+icon('heart')+'</button>'}
function cards(xs,badge=false){return '<div class="grid">'+xs.map((x,j)=>'<article tabindex="0" role="button" class="card" data-a="open:'+x.id+':'+(j+1)+'"><div class="pic">'+photo(x,'')+'<div class="price">'+money(x.price)+'</div>'+heart(x)+'</div><small>'+x.city+' · '+x.km+' km</small><strong>'+x.title+'</strong>'+(badge&&x.rating>=4.8?'<div class="trust">★ Supersäljare · '+x.rating+'</div>':'')+'</article>').join('')+'</div>'}
function carRow(x,j=0){return btn('open:'+x.id+':'+(j+1),photo(x)+'<span>'+x.title+'<small>'+x.year+' · '+x.miles.toLocaleString('sv-SE')+' mil · Diesel</small><strong>'+money(x.price)+'</strong><small>'+x.city+' · Privat</small></span>','line')}
function bar(value='Sök på Blocket'){return btn('go:search',icon('search')+esc(value),'search')}
function homepage(){return '<div class="bar"><img src="assets/logo.svg" alt="Blocket">'+btn('go:favorites',icon('heart'),'tap')+'</div>'+wrap(bar())+'<div class="rail">'+[['Bil','car-front','Volvo V40'],['Elektronik','gamepad-2','PS5'],['Cyklar','bike','cykel'],['Båt','sailboat','Aquador'],['Mobil','smartphone','iPhone'],['Ljud','headphones','HomePod']].map(([l,i,s])=>btn('category:'+s,'<span>'+icon(i)+'</span>'+l)).join('')+'</div>'+wrap('<div class="row spread"><h2>Populära annonser</h2>'+btn('find:Alla','Visa alla','blue')+'</div>'+cards(pick('v1 p2 h1 h2 h6 h3 p1 v2 h4 h5')))}
function find(term){
 let t=term.toLowerCase(),xs= /volvo|v40|bil/.test(t)?cars:/ps ?5|playstation|konsol|console/.test(t)?/konsol|console|slim|digital/.test(t)?pick('p4 p5 p2 p7'):/kontroll/.test(t)?pick('p1 p6 p10'):gaming:t==='alla'?all:t==='cykel'?[db.h1]:all.filter(x=>x.title.toLowerCase().includes(t))
 xs=xs.filter(x=>(!radius||x.km<=radius)&&(!onlyTryggad||!isCarSearch(t)||x.tryggad))
 if(sort==='Närmaste')xs.sort((a,b)=>a.km-b.km)
 if(sort==='Lägst pris')xs.sort((a,b)=>a.price-b.price)
 return xs
}
function searchPage(){return '<form id="query" class="row pad"><label class="search">'+icon('search')+'<input autocomplete="off" type="search" aria-label="Sök på Blocket" placeholder="Sök på Blocket" ></label>'+btn('back','Avbryt','blue')+'</form>'+wrap('<h2>Senaste sökningar</h2><div id="suggest"></div>')}
function suggestions(t=''){let xs=[...new Set([...get('recent').map(cleanTerm),'PS5','PS5 konsol','PS5 konsol nära mig','Volvo V40','Volvo','iPhone','cykel'])].filter(v=>v.toLowerCase().includes(t.toLowerCase()))
 $('#suggest').innerHTML=xs.map((v,j)=>line('suggest:'+j,'history',esc(v))).join('')+(t?cta('submit','Sök'):'');$('#suggest').values=xs;icons()}
function results(back){
 if(route==='vehicles'&&!isCarSearch(q))q=sessionStorage.q='Volvo V40'
 const xs=find(q),isCar=route==='vehicles',p={search_query:q,results_count:xs.length}
 lastList=route
 if(back)emit('Search Results Revisited',item?props():p)
 if(isCar)deepest=Math.max(deepest,1)
 emit(isCar?'Vehicle Search Results Viewed':'Search Results Viewed',isCar?{...p,is_return_visit:!!localStorage.visited}:p);localStorage.visited='1'
 return '<div class="bar">'+btn('go:home',icon('chevron-left'),'blue')+bar(q)+btn('watch','Bevaka','blue')+'</div>'+(isCar?carFilters():'')+'<div class="chips">'+btn('filter',icon('sliders-horizontal')+'Filter','chip')+btn('filter',radius?'Stockholm + '+radius+' km':'Hela Sverige','chip '+(radius?'active':''))+btn('sort',icon('arrow-down-up')+sort,'chip')+'</div>'+wrap('<div class="row spread"><b>'+xs.length+' annonser</b><small>'+sort+'</small></div><div style="height:14px"></div>'+(xs.length?(isCar?carGrid(xs):cards(xs)):'<h2>Inga träffar</h2>'+soft('filter','Ändra filter')+soft('go:search','Sök igen')))}
function filters(){return head('Filtrera sökning',btn('clear','Rensa'))+wrap(carFilterChoice()+'<h2>Plats</h2>'+line('place','map-pin','Stockholm')+'<h2>Avstånd</h2>'+[0,5,10,25,50,100].map(n=>line('radius:'+n,radius===n?'circle-check':'circle',n?n+' km':'Hela Sverige')).join('')+cta('apply','Visa '+find(q).length+' träffar'))}
function seller(x){return btn('go:seller/'+x.id,'<div class="avatar">'+x.seller.slice(0,1)+'</div><span><b><span class="sensitive amp-mask">'+x.seller+'</span></b><small>★ '+x.rating+' · '+x.reviews+' omdömen</small><small>Verifierad med BankID</small></span>'+icon('chevron-right'),'line')}
function photos(x){return x.id==='v1'?['car1','black3','black4','black0','black5']:[x.img]}
function gallery(x){let imgs=photos(x);return '<div class="gallery">'+imgs.map((s,i)=>'<img src="assets/'+s+'.jpg" alt="'+x.title+'" data-a="zoom:'+i+'">').join('')+'</div>'+(imgs.length>1?'<div class="strip">'+imgs.map((s,i)=>'<img class="'+(!i?'sel':'')+'" src="assets/'+s+'.jpg" data-a="slide:'+i+'">').join('')+'</div>':'<br>')}
function detail(x,forecast=false){
 const car=x.car
 if(car)deepest=Math.max(deepest,2)
 emit(car?'Vehicle Listing Viewed':'Listing Viewed',{...props(),seller_rating:x.rating,reviews_count:x.reviews})
 const specs=[['calendar-days','Modellår',x.year],['gauge','Miltal',x.miles?.toLocaleString('sv-SE')+' mil'],['settings-2','Växellåda','Manuell'],['fuel','Drivmedel','Diesel']]
 return head('',btn('share',icon('share'),'tap share')+'<span style="display:inline-block;width:38px;position:relative;height:39px;vertical-align:middle">'+heart(x)+'</span>')+gallery(x)+wrap('<h1>'+(car?'Volvo V40':x.title)+'</h1><p class="sub">'+(car?x.title.slice(10)+' · Halvkombi':x.city+' · '+x.km+' km från dig')+'</p>'+(car?'<div class="specs">'+specs.map(([i,l,v])=>'<div class="row">'+icon(i)+'<div><small>'+l+'</small><b>'+v+'</b></div></div>').join('')+'</div><small>Totalpris</small>':'')+'<div class="money">'+money(x.price)+'</div>'+(forecast?priceCard():'')+cta('go:chat/'+x.id,car?'Skriv till säljaren':'Skicka meddelande')+(x.tryggad?'<div id="tryggad-info" class="box tint"><div class="row">'+icon('shield-check')+'<b>Tryggad Bilaffär</b></div><p>Digitalt köpekontrakt och säker betalning. Säljaren har aktiverat tjänsten.</p>'+soft('try','Så fungerar Tryggad')+'</div>':'')+'<h2>Om säljaren</h2>'+seller(x)+'<h2>Beskrivning</h2><p>'+(car?'Välskött och bränslesnål Volvo V40. Regelbundet servad. Sommar- och vinterhjul ingår. Hör gärna av dig för en provkörning.':'Fint skick och fungerar precis som den ska. Hör av dig om du vill veta mer eller komma förbi och titta.')+'</p>'+line('place','map-pin',x.city+' · '+x.km+' km')+'<h2>Liknande annonser</h2>'+cards((car?cars:gaming).filter(y=>y!==x).slice(0,2)))}
function priceCard(){return '<section class="box tint"><strong style="color:#087842">Bra pris · 4 600 kr under medianen</strong><p>Liknande bilar · 89 500 kr i median</p><svg style="width:100%;height:78px" viewBox="0 0 300 80"><path d="M0 56L30 40L55 52L80 25L115 36L144 16L180 26L220 22" fill="none" stroke="#0063d8" stroke-width="3"/><path d="M220 22L300 20" fill="none" stroke="#0063d8" opacity="0.5" stroke-width="3"/></svg><div class="row spread"><small>90 dagar sedan</small><small>Idag</small><small>+30 dagar</small></div><p>Prognos · Stabilt pris nästa månad</p><small>Illustration med simulerade priser</small>'+soft('priceAlert','Bevaka priset')+'</section>'}
const guideSteps=[['file-check','Ett gemensamt kontrakt','Kontrollera bilen tillsammans. När ni är överens granskar och signerar ni kontraktet med BankID.'],['shield-check','Dina pengar är skyddade','Betalningen hålls på ett skyddat konto tills ni båda har bekräftat ägarbytet.'],['key-round','Dags för nycklarna','Genomför ägarbytet hos Transportstyrelsen. Bekräfta sedan på Blocket för att slutföra affären.']]
function guide(){let [i,l,v]=guideSteps[steps];return head('Tryggad Bilaffär')+wrap('<div class="center">'+icon(i)+'<p>Steg '+(steps+1)+' av 3</p><h1>'+l+'</h1><p>'+v+'</p></div>'+cta('next',steps===2?'Jag förstår':'Nästa'))}
function deal(r,x){
 const id=x.id,k={listing_id:id},tx=JSON.parse(sessionStorage.tx||'{}'),ref={...k,transaction_id:tx.id},v={...props(),total_amount:x.price}
 const mini='<div class="box row">'+photo(x)+'<div>'+x.title+'<h3>'+money(x.price)+'</h3></div></div>'
 let html=''
 if(r==='tryggad'){
  deepest=Math.max(deepest,3);emit('Tryggad Information Viewed',{...props(),asking_price:x.price,quantity:1});emit('Tryggad Benefits Viewed',{benefit_type:'Protected payment'})
  html='<h1>Tryggad Bilaffär</h1>'+mini+'<p>Gör en trygg affär från kontrakt till ägarbyte.</p>'+line('showGuide','file-check','Så går det till')+line('go:protection/'+id,'shield-check','Hur skyddas min betalning?')+line('go:faq/'+id,'circle-help','Vanliga frågor')+'<br>'+cta('commit','Gå vidare med köpet')+soft('leave','Inte nu')
 }else if(r==='compare'){
  emit('Similar Vehicles Compared',{...v,comparison_count:3,service_fee:0,tax_amount:0});html='<h1>Är priset rätt?</h1><p>Jämför med liknande bilar innan du går vidare.</p>'+mini+'<b>Andra Volvo V40</b>'+cars.filter(y=>y!==x).map(carRow).join('')+'<br>'+cta('start','Fortsätt med '+money(x.price))+soft('later','Spara till senare')
 }else if(r==='protection'||r==='faq'){
  emit(r==='faq'?'Tryggad FAQ Opened':'Payment Protection Viewed',k);html='<h1>'+(r==='faq'?'Vanliga frågor':'Skyddad betalning')+'</h1><h2>När får säljaren pengarna?</h2><p>Pengarna hålls på ett skyddat konto tills ni båda har bekräftat ägarbytet.</p><h2>Kan jag provköra först?</h2><p>Ja, kontrollera alltid bilen innan ni signerar.</p>'+soft('back','Tillbaka till affären')
 }else if(!tx.id||tx.car!==id||r!==tx.screen){
  html='<h2>Ingen pågående affär</h2>'+soft('go:vehicles/'+id,'Visa bilen')
 }else if(r==='complete'){
  html='<div class="center">'+icon('circle-check-big')+'<h1>Affären är klar!</h1><p>Grattis till din Volvo V40.</p>'+mini+'<small>Simulerat köp · '+tx.id+'</small></div>'+cta('finish','Till startsidan')
 }else{
  let [title,copy,button]={agreement:['Granska köpekontrakt','Kontrollera uppgifterna tillsammans med säljaren.','Signera kontrakt'],payment:['Säker betalning','Beloppet hålls på ett skyddat konto.','Bekräfta betalning'],transfer:['Bekräfta ägarbyte','Bekräfta att ägarbytet har registrerats.','Slutför affären']}[r]
  if(r==='agreement')emit('Purchase Agreement Viewed',ref)
  html='<h1>'+title+'</h1>'+mini+'<p>'+copy+'</p><div class="box private-area">Säljare · <span class="sensitive amp-mask">'+x.seller+'</span><hr>Köpare · <span class="sensitive amp-mask">Alex Lind</span><hr>Pris · '+money(x.price)+'</div><p class="sub">Demo · Ingen riktig signering, betalning eller ägarändring.</p>'+cta('advance',button)+soft('leave','Avbryt')
 }
 return head('Bilaffär')+wrap(html)
}
function account(r,x){
 if(r==='seller'){emit('Seller Profile Viewed',{...props(),seller_rating:x.rating});return head('Säljare')+wrap('<div class="center"><h1><span class="sensitive amp-mask">'+x.seller+'</span></h1><p>Medlem sedan 2019 · '+x.city+'</p>'+icon('badge-check')+'<p>Verifierad med BankID</p></div>'+line('go:reviews/'+x.id,'star',x.rating+' · '+x.reviews+' omdömen')+cta('go:chat/'+x.id,'Skriv till säljaren')+'<h2>Annonser</h2>'+cards([x]))}
 if(r==='reviews'){emit('Seller Reviews Read',{...props(),avg_rating_viewed:x.rating,reviews_read:3});return head('Omdömen')+wrap('<h1>★ '+x.rating+' av 5</h1>'+['Snabbt svar och trevlig säljare.','Precis som i annonsen!','Enkel och smidig affär.'].map((m,j)=>'<div class="box"><b>'+['Anna','Per','Lisa'][j]+' · ★ '+[5,5,4][j]+'</b><p>'+m+'</p></div>').join(''))}
 if(r==='chat')return head('Meddelande')+wrap(line('go:'+(x.car?'vehicles/':'listing/')+x.id,'tag',x.title)+'<div class="amp-mask private-area">'+get('chat'+x.id).map(m=>'<div class="bubble">'+esc(m)+'</div>').join('')+'<textarea id="msg" placeholder="Skriv ett meddelande">Hej! Finns den kvar?</textarea></div>'+cta('send','Skicka')+'<small>Demomeddelanden sparas bara här.</small>')
 if(r==='favorites')return head('Favoriter')+wrap('<h2>Sparade annonser</h2>'+(fav.length?cards(fav.map(id=>db[id])):'<p>Tryck på hjärtat i en annons för att spara den här.</p>')+'<h2>Bevakningar</h2>'+get('watch').map(cleanTerm).map(v=>line('find:'+esc(v),'bell',esc(v))).join(''))
 if(r==='profile')return '<header>Mitt Blocket</header>'+wrap('<div class="box row"><div class="avatar">AL</div><b><span class="sensitive amp-mask">Alex Lind</span></b></div>'+line('go:favorites','search','Bevakningar')+line('go:favorites','heart','Favoriter')+line('go:messages','message-square','Meddelanden')+line('go:sell','plus-circle','Mina annonser')+line('showGuide','shield-check','Tryggad Bilaffär'))
 if(r==='messages')return '<header>Meddelanden</header>'+wrap(all.filter(y=>get('chat'+y.id).length).map(y=>line('go:chat/'+y.id,'message-square','Säljare · '+y.title)).join('')||'<p>Du har inga meddelanden ännu.</p>')
 if(r==='news')return '<header>Nyheter</header>'+wrap('<h2>Dina bevakningar</h2>'+get('watch').map(cleanTerm).map(v=>line('find:'+esc(v),'bell',esc(v))).join('')+'<h2>Nyinkommet</h2>'+cards(pick('p2 v2 h1 h5')))
 if(r==='sell')return '<header>Ny annons</header>'+wrap('<h2>Vad vill du sälja?</h2><label>Rubrik<input class="field" id="ad" placeholder="Skriv en rubrik"></label><label>Pris i kronor<input class="field" type="number" id="cost"></label>'+cta('draft','Spara utkast')+get('drafts').map(v=>'<p class="private-area">'+esc(v)+'</p>').join(''))
}
function mapView(){
 return head('PS5 nära dig')+'<div class="map"><div id="land"><svg viewBox="0 0 360 440" style="width:100%;height:100%;background:#c9e8ff"><defs><pattern id="street" width="31" height="22" patternUnits="userSpaceOnUse" patternTransform="rotate(-24)"><rect width="31" height="22" fill="#efeee7" stroke="white" stroke-width="3"/></pattern></defs><g fill="url(#street)"><path d="M0 0H360V122L263 190L185 218L148 180L0 142Z"/><path d="M0 160L127 184L155 214L96 240L0 211Z"/><path d="M174 227L212 219L231 253L192 266Z"/><path d="M53 293L172 268L277 279L291 335L120 370L46 350Z"/><path d="M0 367L121 400L360 345V440H0Z"/><path d="M269 202L360 150V254L317 270Z"/></g><path d="M120 0L175 168L202 248L167 367L168 440" fill="none" stroke="#ffc767" stroke-width="6"/><g text-anchor="middle" fill="#626875" font-size="12"><text x="130" y="106">Vasastan</text><text x="76" y="214">Kungsholmen</text><text x="195" y="199" font-size="18">Stockholm</text><text x="211" y="322">Södermalm</text></g></svg>'+['p2','p7','p1','p10'].map((id,j)=>'<button data-a="pin:'+id+'" style="left:'+[22,58,43,75][j]+'%;top:'+[42,17,68,31][j]+'%">'+money(db[id].price)+'</button>').join('')+'</div><button class="zoom" data-a="scale:1">+</button><button class="zoom" style="top:61px" data-a="scale:-1">−</button></div>'+wrap(cta('area','Sök i detta område')+'<small>Illustrerad karta · Ungefärliga platser</small><div id="pins"></div>')
}
let scale=1,dx=0,dy=0
function pan(){let el=$('#land');el.style.transform='translate('+dx+'px,'+dy+'px) scale('+scale+')';el.querySelectorAll('button').forEach(b=>b.style.transform='translate(-50%,-50%) scale('+1/scale+')')}
function bindMap(){const el=$('.map');let drag;el.onpointerdown=e=>{if(e.target.closest('button'))return;drag=[e.clientX-dx,e.clientY-dy];el.setPointerCapture(e.pointerId)};el.onpointermove=e=>{if(!drag)return;dx=Math.max(-140*scale,Math.min(140*scale,e.clientX-drag[0]));dy=Math.max(-160*scale,Math.min(160*scale,e.clientY-drag[1]));pan()};el.onpointerup=el.onpointercancel=()=>drag=null;pan()}
function go(r,replace=false){
 if(preview&&!r.startsWith('preview/')){notify('Förhandsvisning');return}
 if(!replace){history.replaceState({...history.state,depth,y:main.scrollTop},'');depth++}
 history[replace?'replaceState':'pushState']({depth},'',new URL(r+'/',base));route=r;render()
}
function restoreFilters(){
 radius=+(sessionStorage.radius||0)
 onlyTryggad=sessionStorage.onlyTryggad==='1'
}
function back(){if(depth)history.back();else if(!preview)go('home',true)}
onpopstate=e=>{restoreFilters();depth=e.state?.depth||0;route=pathNow();render(true);main.scrollTop=e.state?.y||0}
function render(returning=false,refresh=false){
 sheet.hidden=true
 let [r,k]=route.split('/');if(db[k])item=db[k]
 if(preview)item=db.v1
 const x=item;let s=''
 if(!preview&&x&&x.car&&['vehicles','compare','tryggad','agreement'].includes(r)&&k){
 if(returning||!history.state?.depth)fromSaved=history.state?.saved===true
 history.replaceState({...history.state,saved:fromSaved},'')
 }
 if(r==='home')s=homepage()
 else if(r==='search')s=searchPage()
 else if(r==='filters')s=filters()
 else if(r==='results'||(r==='vehicles'&&!k))s=results(returning)
 else if(r==='listing'||r==='vehicles')s=detail(x)
 else if(r==='gallery')s=head('Bilder')+photos(x).map(n=>'<img data-a="back" style="width:100%" src="assets/'+n+'.jpg">').join('')
 else if(r==='guide')s=guide()
 else if(r==='preview')s=k==='tryggad-guide'?guide():k==='price-intelligence'?detail(x,true):k==='map-search'?mapView():head('PS5 konsol')+wrap(cards(pick('p2 p7 p4 p5'),true))
 else if(['tryggad','compare','protection','faq','agreement','payment','transfer','complete'].includes(r))s=x?.car&&!x.tryggad?detail(x):deal(r,x)
 else s=account(r,x)
 main.innerHTML=s||homepage();main.scrollTop=0
 nav.hidden=preview;nav.style.display=preview?'none':'flex'
 nav.innerHTML=[['home','house','Startsida'],['news','bell','Nyheter'],['sell','circle-plus','Ny annons'],['messages','message-square-more','Meddelanden'],['profile','circle-user-round','Mitt Blocket']].map(([v,i,l])=>btn('go:'+v,icon(i)+l,(r===v||v==='home'&&!['profile','news','sell','messages'].includes(r))?'on':'')).join('')
 main.querySelectorAll('button.primary,button.soft,.price,.chip,.card strong,.money,h1,h2,.blue,header b, .trust, nav button, .search[data-a],.specs b').forEach(el=>{
 if(!el.closest('.private-area,.sensitive')&&!el.querySelector('input,textarea,.sensitive')&&!['seller','chat','sell','messages','profile','complete'].includes(r))el.classList.add('amp-unmask')
 })
 document.title=r==='seller'?'Säljare | Blocket':(main.querySelector('h1')?.textContent||main.querySelector('header b')?.textContent||({home:'Startsida',search:'Sök',results:'Sökresultat',vehicles:'Bilar',profile:'Mitt Blocket',news:'Nyheter',sell:'Ny annons',messages:'Meddelanden'}[r]||'Blocket'))+' | Blocket'
 if(!refresh)page()
 if(r==='profile'&&!preview){main.insertAdjacentHTML('beforeend',wrap(btn('recording',live?'Avsluta inspelning':'Inställningar för inspelning','soft')))}
 if(r==='search'){const inp=$('#query input');suggestions();inp.value=q;inp.focus();inp.select();inp.oninput=()=>suggestions(inp.value);$('#query').onsubmit=e=>{e.preventDefault();search(inp.value)}}
 if(r==='results'&&!radius&&/nära mig|near me/i.test(q)){
  const box=document.createElement('div');box.className='box tint';box.style.margin='0 16px 10px';box.innerHTML='<b>Hitta annonser nära dig</b><p>Välj avstånd från Stockholm för att se varor i närheten.</p>'+btn('assist','Välj område','blue')
  $('.chips').after(box);if(!refresh)emit('Search Assistance Viewed')
 }



 if($('.gallery'))$('.gallery').onscroll=()=>{let el=$('.gallery');slide=Math.round(el.scrollLeft/el.clientWidth);document.querySelectorAll('.strip img').forEach((a,i)=>a.classList.toggle('sel',i===slide))}
 if($('.map'))bindMap()
 icons()
}
function search(v){
 v=v.trim().slice(0,80);if(!v)return;v=cleanTerm(v)
 if(/volvo|v40|bil/i.test(v)!==/volvo|v40|bil/i.test(q)){setTryggad(false);radius=0;sessionStorage.radius=0}
 const p={search_query:v,results_count:find(v).length}
 if(q&&v!==q&&/volvo|v40|bil/i.test(v)===/volvo|v40|bil/i.test(q))emit('Search Reformulated',{...p,previous_search_query:q})
 q=sessionStorage.q=v;put('recent',[v,...get('recent').filter(t=>t!==v)].slice(0,7));emit('Search Performed',p)
 go(/volvo|v40|bil/i.test(q)?'vehicles':'results',route==='search')
}
function save(id){
 if(preview)return notify('Förhandsvisning')
 const add=!fav.includes(id);fav=add?[id,...fav]:fav.filter(k=>k!==id);put('fav',fav)
 emit(add?'Listing Saved':'Listing Unsaved',props(db[id]));notify(add?'Sparad i Favoriter':'Borttagen från Favoriter')
 document.querySelectorAll('[data-a="save:'+id+'"]').forEach(b=>b.classList.toggle('liked',add))
 if(route==='favorites')render(false,true)
}
function abandon(){
 if(!active)return
 emit('Tryggad Transaction Abandoned',{listing_id:active.id,abandonment_step:active.step});active=null;sessionStorage.removeItem('tx')
}

function action(a){
 const [op,v,j]=a.split(':'),x=item,id=x?.id,k={listing_id:id},tx=JSON.parse(sessionStorage.tx||'{}')
 if(op==='recording'){sessionStorage.blocketOpt=live?'no':'';location.replace(base.href);return}
 if(op==='close'){sheet.hidden=true;return}
 if(op==='back'){if(preview){if(steps){steps--;render(false,true)}else notify('Förhandsvisning');return}if(['compare','tryggad'].includes(route.split('/')[0]))abandon();back();return}
 if(op==='go'&&preview){notify('Förhandsvisning');return}
 if(op==='go'){if(route==='filters')restoreFilters();if(!v.includes('/')&&v!=='search')abandon();go(v)}
 if(op==='open'){
  if(preview){modal(db[v].title,photo(db[v],'thumb')+'<h2>'+money(db[v].price)+'</h2>'+seller(db[v]));return}
  pos=+j;fromSaved=route==='favorites'&&fav.includes(v);let y=db[v]
  if(y.car)identify({vehicle_previously_saved:fromSaved,buyer_experience:fromSaved?'Experienced Buyer':'First-time Buyer',prior_vehicle_shortlist_size:fav.filter(t=>db[t].car).length,account_age_days:fromSaved?280:21})
  if(/^(compare|listing|vehicles)\//.test(route))emit('Similar Listing Selected',{...props(y),recommendation_context:'similar',position_in_list:pos})
  else if(['vehicles','results'].includes(route))emit('Search Result Selected',props(y))
  go((y.car?'vehicles/':'listing/')+v)
 }
 if(op==='submit')search($('#query input').value)
 if(op==='suggest')search($('#suggest').values[+v])
 if(op==='category'){emit('Category Browsed',{category_name:v,items_visible:find(v).length,filter_used:!!radius,sort_applied:sort});search(v)}
 if(op==='find')search(a.slice(5))
 if(op==='assist'){emit('Search Assistance Completed');action('filter');return}
 if(op==='filter'){emit('Search Filters Opened');go('filters')}
 if(op==='place')notify(route==='filters'?'Välj avstånd från Stockholm':x.city)
 if(op==='radius'||op==='clear'){if(op==='clear')onlyTryggad=false;radius=+(v||0);render(false,true)}
 if(op==='toggleTryggad'||op==='resetCars'){
  setTryggad(op==='toggleTryggad'&&!onlyTryggad)
  if(op==='resetCars'){radius=0;sessionStorage.radius=0}
  render(false,true)
  $('#tryggad-filter')?.focus({preventScroll:true})
  return
 }
 if(op==='editTryggad'){onlyTryggad=!onlyTryggad;render(false,true);return}
 if(op==='apply'){
  const locationChanged=radius!==+(sessionStorage.radius||0)
  setTryggad(onlyTryggad)
  sessionStorage.radius=radius
  if(locationChanged||!isCarSearch(q))emit('Location Filter Applied',{location:radius?'Stockholm':'Hela Sverige',search_radius_km:radius})
  back()
 }
 if(op==='sort')modal('Sortera efter',['Bästa träff','Närmaste','Lägst pris'].map(s=>line('order:'+s,'arrow-down-up',s)).join(''))
 if(op==='order'){sort=sessionStorage.sort=v;emit('Search Results Sorted',{sort_applied:v});render(false,true)}
 if(op==='watch'){put('watch',[...new Set([q,...get('watch')])]);notify('Bevakning sparad')}
 if(op==='save')save(v)
 if(op==='share')navigator.clipboard.writeText(location.href).then(()=>notify('Länken kopierades')).catch(()=>notify('Kopiera länken i adressfältet'))
 if(op==='slide')$('.gallery').scrollTo({left:$('.gallery').clientWidth*v,behavior:'smooth'})
 if(op==='zoom'){go('gallery/'+id);main.scrollTop=+v*main.clientWidth*.66}
 if(op==='send'){const msg=$('#msg').value.trim();if(!msg)return;put('chat'+id,[...get('chat'+id),msg]);emit('Seller Contacted',props());render(false,true);$('#msg').value=''}
 if(op==='draft'&&$('#ad').value){put('drafts',[$('#ad').value+' · '+$('#cost').value+' kr',...get('drafts')]);render(false,true)}
 if(op==='try'&&preview){modal('Tryggad Bilaffär','<p>Jämför priset och gå igenom bilen tillsammans med säljaren innan du skriver kontrakt.</p>'+cta('close','Jag förstår'));return}
 if(op==='try'){active={id,step:'Tryggad Information'};go('tryggad/'+id)}
 if(op==='showGuide'){steps=0;emit('Tryggad Guide Viewed',k);go('guide')}
 if(op==='next'){if(++steps===3){steps=0;emit('Tryggad Guide Completed',k);if(!preview)return back();notify('Guiden är klar')}render(false,true)}
 if(op==='commit'&&!fromSaved){active={id,step:'Vehicle Comparison'};go('compare/'+id)}
 if(op==='start'||op==='commit'&&fromSaved){
  active=null;deepest=Math.max(deepest,4);sessionStorage.tx=JSON.stringify({id:crypto.randomUUID().slice(0,8).toUpperCase(),car:id,screen:'agreement'})
  emit('Tryggad Transaction Started',{...props(),total_amount:x.price});go('agreement/'+id)
 }
 if(op==='advance'&&tx.car===id&&route===tx.screen+'/'+id){
  const [event,next]={agreement:['Purchase Agreement Signed','payment'],payment:['Payment Secured','transfer'],transfer:['Ownership Transfer Confirmed','complete']}[tx.screen]
  const ref={listing_id:id,transaction_id:tx.id};tx.screen=next;sessionStorage.tx=JSON.stringify(tx);emit(event,ref)
  if(next==='complete'){converted=true;deepest=5;emit('Vehicle Purchase Completed',{...props(),...ref,service_fee:0,total_amount:x.price,is_first_purchase:!localStorage.bought,currency:'SEK',$currency:'SEK'},{revenue:x.price,quantity:1,price:x.price,revenueType:'vehicle_gmv',currency:'SEK'});localStorage.bought='1'}
  go(next+'/'+id,true)
 }
 if(op==='finish'){endSession();sessionStorage.removeItem('blocketOpt');location.assign(new URL('home/',base))}

 if(op==='leave'){abandon();if(depth)return back();return go('vehicles/'+id,true)}
 if(op==='later'){if(!fav.includes(id))save(id);abandon();return go('favorites',true)}

 if(op==='pin'){modal(db[v].title,'<div class="row">'+photo(db[v])+'<div><b>'+money(db[v].price)+'</b><p>'+db[v].city+' · '+db[v].km+' km</p>★ '+db[v].rating+'</div></div>'+soft('close','Tillbaka till kartan'))}
 if(op==='scale'){scale=Math.min(3,Math.max(1,scale+v*.5));pan()}
 if(op==='area'){const box=$('.map').getBoundingClientRect();const pins=[...document.querySelectorAll('#land button')].filter(b=>{let r=b.getBoundingClientRect();return r.left+r.width/2>box.left&&r.right-r.width/2<box.right&&r.top+r.height/2>box.top&&r.bottom-r.height/2<box.bottom});$('#pins').innerHTML='<h2>'+pins.length+' träffar</h2>'+cards(pins.map(b=>db[b.dataset.a.split(':')[1]]));icons();main.scrollTop=main.scrollHeight}
 if(op==='priceAlert')notify('Prisbevakning skapad · Demo')
}
document.addEventListener('click',e=>{let el=e.target.closest('[data-a]');if(!sheet.hidden&&!sheet.contains(e.target)){sheet.hidden=true;return}if(el){e.preventDefault();action(el.dataset.a)}})
document.addEventListener('keydown',e=>{if(e.key==='Escape')sheet.hidden=true;if(e.key==='Enter'&&e.target.matches('article'))e.target.click()})
render()

offerReplay()
