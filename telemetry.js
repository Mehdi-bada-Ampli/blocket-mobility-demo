// The live entry point is the root page on GitHub Pages. Local runs default to offline.
const base=new URL(document.baseURI),pathNow=()=>location.pathname.slice(base.pathname.length).replace(/(index\.html|\/$)/g,'')||'home'
const preview=pathNow().startsWith('preview/')
const allowedHost=location.hostname==='mehdi-bada-ampli.github.io'||['localhost','127.0.0.1'].includes(location.hostname)
let live=false
const cleanTerm=v=>['ps5','ps5 konsol','ps5 konsol nära mig','ps5 console','ps5 console close to me','ps5 kontroll','ps5 slim','playstation 5','volvo','volvo v40','v40','iphone','cykel','aquador','homepod','alla','bil'].includes(String(v).trim().toLowerCase())?String(v).trim():'[skyddad sökning]'
const key='1c383d6fca38959ab72755edded9ae77'
const log=[],uid=localStorage.demoId ||= 'blocket-web-'+crypto.randomUUID()
const statusSDK=window.blocketSDK={live,experiment:false,analytics:false,replay:false,engagement:false}
const media={search:['google','used_cars','www.google.se'],'organic search':['google','winter_marketplace','www.google.se'],social:['instagram','gaming_deals','www.instagram.com'],affiliate:['partner','used_cars','partner.example'],llm:['chatgpt','winter_marketplace','chatgpt.com']}
const params=new URLSearchParams(location.search),medium=params.get('utm_medium'),ref=document.referrer&&new URL(document.referrer)
let attr={}
if(Object.hasOwn(media,medium)){
 let [src,cam,dom]=media[medium]
 if(medium==='social'&&params.get('utm_source')==='facebook')[src,cam,dom]=['facebook','winter_marketplace','www.facebook.com']
 attr={utm_medium:medium,utm_source:src,utm_campaign:cam,referrer:'https://'+dom+'/',referring_domain:dom}
}

if(!preview)sessionStorage.attr=JSON.stringify(attr)
if(location.search||location.hash)history.replaceState(null,'',location.pathname)
const user={home_city:'Stockholm',home_county:'Stockholm',language:'sv-SE',device_type:'mobile',buyer_experience:'First-time Buyer',account_age_days:21,preferred_search_radius_km:25,vehicle_budget_sek:90000,preferred_transmission:'Manuell',preferred_fuel:'Diesel',preferred_seller_type:'Private',marketplace_role:'Buyer',prior_vehicle_shortlist_size:0,preferred_body_style:'Halvkombi',vehicle_previously_saved:false,synthetic_demo:true}
let A,queue=[],started=Date.now(),counter=0,deepest=0,converted=false,ended=false
const context={country:'Sweden',region:'Stockholm',city:'Stockholm'}
function identify(up,initial=false){
 Object.assign(user,up)
 if(!live)return
 if(!A){queue.push(()=>identify(up,initial));return}
 const id=new A.Identify()
 for(const [k,v] of Object.entries(up))id.set(k,v)
 if(initial)for(const k of ['utm_source','utm_medium','utm_campaign','referrer','referring_domain']){
 if(attr[k])id.set(k,attr[k]).setOnce('initial_'+k,attr[k]);else id.unset(k)}
 A.identify(id,context)
}
function emit(n,p={},extra={}){
 if(preview)return
 p={...p}
 for(const field of ['search_query','previous_search_query','category_name'])if(field in p)p[field]=cleanTerm(p[field])
 const ev={event_type:n,event_properties:{...p,...attr,synthetic_demo:true},...context,...extra,time:Date.now(),insert_id:crypto.randomUUID()}
 log.push(ev)
 if(live){const send=()=>A.track(ev);A?send():queue.push(send)}
}
function page(title){
 if(preview)return
 const page={'Domain':location.hostname,'Path':location.pathname,'URL':location.origin+location.pathname,'Location':location.href,'Title':document.title,'Counter':++counter}
 emit('[Amplitude] Page Viewed',Object.fromEntries(Object.entries(page).map(([k,v])=>['[Amplitude] Page '+k,v])))
}
function endSession(){if(!ended&&!preview){ended=true;emit('Session Ended',{deepest_funnel_step_reached:deepest,converted,session_duration_seconds:Math.floor((Date.now()-started)/1000)});A?.flush()}}
addEventListener('pagehide',endSession)
addEventListener('pageshow',e=>{if(e.persisted&&!preview){started=Date.now();counter=deepest=0;ended=converted=false;emit('Session Started');page()}})
function loadScript(s){return new Promise((ok,bad)=>{let el=document.createElement('script');el.src='https://cdn.amplitude.com/script/'+key+s+'.js';el.onload=ok;el.onerror=bad;document.head.append(el)})}
async function boot(){
 await loadScript('')
 const a=window.amplitude
 a.add(window.sessionReplay.plugin({sampleRate:1,privacyConfig:{defaultMaskLevel:'conservative',maskSelector:['input','textarea','.sensitive','.avatar','.bubble'],blockSelector:['.private-area'],maskAttributes:['value','placeholder','title','aria-label']}}))
 const init=a.init(key,uid,{serverZone:'US',trackingOptions:{ipAddress:false},fetchRemoteConfig:true,autocapture:false,defaultTracking:false})
 await loadScript('.engagement')
 window.amplitude.add(window.engagement.plugin({serverZone:'US'}))
 await init?.promise
 for(let i=0;i<100&&!window.amplitude.getUserId?.();i++)await new Promise(r=>setTimeout(r,80))
 A=window.amplitude
 statusSDK.analytics=A.getUserId()===uid
 statusSDK.experiment=!!window.webExperiment?.isRunning&&!window.webExperiment.isStub&&typeof window.webExperiment.plugin==='function'
 statusSDK.replay=!!window.sessionReplay?.plugin
 statusSDK.engagement=!!window.engagement?.plugin
 if(!statusSDK.experiment)console.error('Web Experiment initialization not confirmed. No variant assigned.')
 queue.splice(0).forEach(f=>f())
}
window.demoLog=log
document.querySelector('#status').lastElementChild.innerHTML='<i data-lucide="signal"></i><i data-lucide="wifi"></i><i data-lucide="battery-full"></i>'
function joinDemo(){
 if(live||preview||!allowedHost)return
 live=true;statusSDK.live=true;sessionStorage.blocketOpt='yes'
 document.querySelector('#demoChoice')?.remove()
 started=Date.now();counter=0;log.length=0
 identify({...user},true);emit('Session Started');page()
 boot().catch(e=>{statusSDK.error=String(e);console.error('Amplitude unavailable')})
}
function offerReplay(){
 if(preview)return
 if(sessionStorage.blocketOpt==='yes'&&allowedHost){joinDemo();return}
 if(!allowedHost||sessionStorage.blocketOpt==='no')return
 const box=document.createElement('section')
 box.id='demoChoice'
 box.innerHTML='<b>Blocket · Fristående demo</b><p>Inga riktiga köp. Använd bara testuppgifter. Vill du dela klick och en maskerad inspelning av den här demon med Amplitude i USA?</p><div class="row"><button class="soft">Utan inspelning</button><button class="primary">Tillåt inspelning</button></div>'
 document.querySelector('#phone').append(box)
 box.querySelector('.soft').onclick=()=>{sessionStorage.blocketOpt='no';box.remove()}
 box.querySelector('.primary').onclick=joinDemo
}
