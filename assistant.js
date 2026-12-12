(() => {
const panel=document.createElement('dialog')
panel.id='saha'
panel.lang='te'
panel.innerHTML=`
<style>
#saha{margin:0 0 0 auto;width:min(500px,100%);max-width:100%;height:100dvh;max-height:100dvh;border:none;padding:18px;background:#f5f8f3;color:#163d32;font-size:15px;line-height:1.6;overflow:auto}
#saha::backdrop{background:#09261d66}
#saha *{box-sizing:border-box}
#saha [hidden]{display:none!important}
#saha button,#saOpen{font:inherit;cursor:pointer;border:none;border-radius:12px;background:#dcece2;color:#154434;padding:10px 13px}
#saOpen,#saha button.active,#saha .go{background:#126047;color:white}
#saOpen{position:fixed;right:15px;bottom:22px;z-index:900;box-shadow:0 5px 22px #1236}
#saha button:disabled{opacity:.55}
#saha .pair{display:flex;gap:8px;align-items:center;margin:10px 0}
#saha .pair>*{flex:1;min-width:0}
#saha input,#saha textarea,#saha select{width:100%;font:inherit;font-size:16px;color:#17382f;background:white;border:1px solid #bdd4c9;border-radius:9px;padding:9px}
#saha article{background:white;border:1px solid #d6e6dd;padding:12px;margin:12px 0;border-radius:14px;overflow-wrap:anywhere}
#saha p{margin:8px 0;line-height:1.65}
#saha small{display:block;color:#50685f;line-height:1.65}
#saha #liveSa{max-height:90px;overflow:auto;overflow-wrap:anywhere;color:#10553e} #saha #mic{width:100%;margin:10px 0}
#saha hr{border:0;border-top:1px solid #dde6dd;margin:10px 0}
#saha :invalid{border-color:#b56432}
</style>
<div class="pair"><strong style="flex:5;font-size:20px">పంట సహాయకుడు</strong><button id="exitSa" aria-label="మూసివేయండి">✕</button></div>
<div class="pair"><button id="lookup" class="active">రైతు చెల్లింపులు</button><button id="entry">రోజువారీ నమోదు</button></div>
<p id="hintSa"></p>
<small>మీ మాటలను టెక్స్ట్‌గా మార్చడానికి బ్రౌజర్ ఆడియోను ఆన్‌లైన్ సేవకు పంపవచ్చు.</small>
<button id="mic" class="go">🎙 మాట్లాడండి</button>
<button type="button" id="localMic" style="width:100%;margin-bottom:6px;background:#244e65;color:white">ఫోన్‌లో తెలుగు • సెటప్</button>
<small>ప్రయోగాత్మకం · మొదట Wi-Fi తో మోడల్ డౌన్‌లోడ్ చేయండి. ఆడియో ఫోన్‌లోనే ఉంటుంది. 3 నిమిషాల వరకు మాట్లాడండి. ఆపాకే మాటలు కనిపిస్తాయి. పేర్లు, లెక్కలు తప్పక చూడండి.</small>
<button type="button" id="testMic">మైక్ పరీక్ష</button>
<small>అనుమతి మాత్రమే పరీక్షిస్తాం. ఆడియో సేవ్ చేయము.</small>
<div role="status" id="testInfo"></div>
<div role="status" id="liveSa"></div>
<section id="findSa">
<label>రైతు పేరు<input id="who" placeholder="ఉదా. రామారావు" list="peopleSa"></label>
<div class="pair"><select id="whereSa" aria-label="గ్రామం"></select><button id="resetSa">క్లియర్</button></div>
<div id="resultSa" aria-live="polite"></div>
</section>
<section id="dailySa" hidden>
<textarea rows="4" id="said" aria-label="మీ మాటలు" placeholder="ఇక్కడ మీ మాటలు కనిపిస్తాయి"></textarea>
<div class="pair"><button id="parseSa">మాటల నుంచి నింపండి</button><button id="clearSa">కొత్త జాబితా</button></div>
<form id="batchSa">
<strong>అందరికీ వర్తించే వివరాలు</strong>
<div class="pair"><label>తేదీ<input id="daySa" type="date" required></label><label>గ్రామం<input id="placeSa" list="placesSa"></label></div>
<div class="pair"><label>పంట<input id="cropSa" list="cropsSa" required></label><label>రకం<input id="kindSa"></label><label>₹ / కిలో<input type="number" min=".01" step=".01" id="priceSa"></label></div>
<small>ప్రతి వరుసలో ఖాళీగా ఉన్న గ్రామం, రేటుకు పై వివరాలు వర్తిస్తాయి. చెల్లింపు పెండింగ్‌గా ఉంటుంది.</small>
<div id="rowsSa"></div>
<button type="button" id="extraSa">＋ రైతును చేర్చండి</button>
<p id="sumSa"></p>
<button class="go" id="saveSa">నిర్ధారించి సేవ్ చేయండి</button>
</form><p role="status" id="msgSa"></p></section>
<datalist id="peopleSa"></datalist><datalist id="placesSa"></datalist><datalist id="cropsSa"></datalist>`
const open=document.createElement('button')
open.id='saOpen'
open.textContent='🎙 సహాయకుడు'
document.body.append(panel,open)
const $=id=>panel.querySelector('#'+id), val=id=>$(id).value.trim()
const unique=a=>[...new Set(a.filter(Boolean))].sort((a,b)=>b.length-a.length)
const options=id=>Array.from(document.getElementById(id).options,o=>o.value).filter(x=>x&&x!=='ఇతర')
const crops=options('fcs')
let villages=[], daily=false, busy=false, listening=false, session=null
const money=x=>'₹'+Number(x).toLocaleString('en-IN',{maximumFractionDigits:2})
const norm=x=>String(x||'').normalize().toLowerCase().replace(/[\s\u200c\u200d.,?!।]/gu,'')
function show(id,text){$(id).textContent=text}
function mode(flag){
 daily=flag
 $('dailySa').hidden=!flag
 $('findSa').hidden=flag
 $('lookup').classList.toggle('active',!flag)
 $('entry').classList.toggle('active',flag)
 show('hintSa',flag?'ఒకేసారి చెప్పండి. ఉదా. వీలుపర్తి వరి రకం సాంబ మసూరి రేటు 24 రైతు రామారావు 25 బస్తాలు 10 కిలోలు రైతు వెంకటరావు 30 బస్తాలు. ప్రతి పేరు ముందు “రైతు” అనండి. చివర్లో ఆపండి.':'రైతు పేరు చెప్పండి. తర్వాత గ్రామం చెప్పి ఫలితాలు తగ్గించవచ్చు. ఉదా. రామారావు వీలుపర్తి')
 show('liveSa','')
 if(!flag) search()
}
function init(){
 villages=unique([...options('fvs'),...records.map(r=>r.village)])
 const old=val('whereSa')
 for(const [id,list] of [['peopleSa',unique(records.map(r=>r.farmerName))],['placesSa',villages],['cropsSa',crops],['whereSa',villages]]){
 $(id).replaceChildren(...list.map(x=>new Option(x,x)))
 }
 $('whereSa').prepend(new Option('అన్ని గ్రామాలు',''))
 $('whereSa').value=old
 mode(daily)
}
open.onclick=()=>{init();panel.showModal()}
$('exitSa').onclick=()=>panel.close()
$('lookup').onclick=()=>mode(false)
$('entry').onclick=()=>mode(true)
function line(parent,tag,t){
 const e=document.createElement(tag); e.textContent=t;parent.append(e);return e
}
function search(){
 const q=norm(val('who')),v=val('whereSa'),out=$('resultSa')
 out.replaceChildren()
 if(!q)return
 const hits=records.filter(r=>norm(r.farmerName).includes(q)&&(!v||norm(r.village)===norm(v)))
 line(out,'small',!records.length?'నమోదులు అందుబాటులో లేవు. కనెక్షన్ చూడండి.':hits.length?hits.length+' నమోదులు · లోడ్ అయిన వివరాలు':'మ్యాచ్ లేదు. పేరు, గ్రామం సరిచూడండి.')
 const groups=new Map()
 for(const r of hits){
 const key=[r.farmerName,r.village,r.mobile||''].join(' · ')
 if(!groups.has(key)) groups.set(key,[])
 groups.get(key).push(r)
 }
 for(const [key,rows] of groups){
 const card=line(out,'article','')
 line(card,'strong',key)
 const total=k=>rows.every(r=>r[k]!=null&&r[k]!==''&&Number.isFinite(+r[k]))?money(rows.reduce((s,r)=>s+Number(r[k]),0)):'—'
 line(card,'p','మొత్తం '+total('total')+' · చెల్లించినది '+total('paidAmt')+' · బాకీ '+total('remainAmt'))
 for(const r of rows){
 line(card,'hr','')
 line(card,'div',[r.date,r.crop,r.variety,r.bags+' బస్తాలు',r.status,r.payMode].filter(Boolean).join(' · '))
 const amt=k=>r[k]==null||r[k]===''?'—':money(r[k])
 line(card,'small','మొత్తం '+amt('total')+' · చెల్లించినది '+amt('paidAmt')+' · బాకీ '+amt('remainAmt'))
 }
 }
}
function query(t){
 let q=norm(t).replace(/చెల్లింపులు|వివరాలు|చూపించు|చూపించండి|గ్రామం|పేమెంట్|రైతు|బాకీ|ఎంత|గారి/g,'')
 const village=villages.find(v=>q.includes(norm(v)))
 if(village)q=q.replace(norm(village),'').replace(/^(లోని|లో|నుంచి)/,'')
 if(q){
 const name=records.some(r=>norm(r.farmerName).includes(q))?q:unique(records.map(r=>r.farmerName)).find(n=>q.includes(norm(n)))
 $('who').value=name||q
 }
 if(village||q)$('whereSa').value=village||''
 search()
}
$('who').oninput=$('whereSa').onchange=search
$('resetSa').onclick=()=>{$('who').value=$('whereSa').value='';search()}
const words=new Map()
;['సున్నా ఒకటి రెండు మూడు నాలుగు ఐదు ఆరు ఏడు ఎనిమిది తొమ్మిది పది పదకొండు పన్నెండు పదమూడు పద్నాలుగు పదిహేను పదహారు పదిహేడు పద్దెనిమిది పంతొమ్మిది','ఇరవై ముప్పై నలభై యాభై అరవై డెబ్బై ఎనభై తొంభై'].forEach((s,i)=>s.split(' ').forEach((w,j)=>words.set(w,i?(j+2)*10:j)))
words.set('ఒక',1);words.set('వంద',100);words.set('ముప్పయి',30);words.set('ఇరవయి',20)
function numbers(t){
 const tokens=t.replace(/[౦-౯]/g,d=>d.charCodeAt(0)-0xC66).replace(/[,।!?]|\.(?!\d)/g,' ').replace(/(ఇరవై|ముప్పై|నలభై|యాభై|అరవై|డెబ్బై|ఎనభై|తొంభై)(?=ఒకటి|రెండు|మూడు|నాలుగు|ఐదు|ఆరు|ఏడు|ఎనిమిది|తొమ్మిది)/g,'$1 ').trim().split(/\s+/)
 const out=[]
 for(let i=0;i<tokens.length;i++){
 let n=words.get(tokens[i]),k=words.get(tokens[i+1])
 if(n>=20&&n<100&&k>0&&k<10){n+=k;i++}
 out.push(n??tokens[i])
 }
 return out.join(' ')
}
function today(){
 const d=new Date()
 $('daySa').value=new Date(+d-d.getTimezoneOffset()*60000).toISOString().slice(0,10)
}
today()
function addRow(name='',v='',bags='',kg='0',rate='',source=''){
 const card=document.createElement('article')
 card.innerHTML=`<small></small>
 <div class="pair"><label>రైతు పేరు<input required list="peopleSa"></label><label>గ్రామం<input list="placesSa"></label></div>
 <div class="pair"><label>బస్తాలు<input type="number" min="0" required></label><label>అదనపు కిలోలు<input type="number" min="0" step=".01" required></label></div>
 <div class="pair"><label>₹ / కిలో<input type="number" min=".01" step=".01"></label><label>వాడకం ₹<input type="number" min="0" step=".01" value="0" required></label></div>
 <div class="pair"><strong></strong><button type="button">తొలగించు</button></div>`
 card.querySelector('small').textContent=source
 card.querySelectorAll('input').forEach((el,i)=>{if(i<5)el.value=[name,v,bags,kg,rate][i]})
 card.querySelector('button').onclick=()=>{card.remove();calculate()}
 $('rowsSa').append(card)
}
function parse(){
 if(!val('said')||($('rowsSa').childElementCount&&!confirm('ప్రస్తుత వరుసలను మార్చాలా?')))return
 $('rowsSa').replaceChildren()
 const t=numbers(val('said')).replace(/తరువాత|తర్వాత/g,'రైతు')
 const parts=t.split(/(?:^|\s)రైతు\s+/)
 let header=parts.shift()
 if(parts.length && /బస్తా/.test(header)){parts.unshift(header);header=''}
 if(!parts.length){
 const end=header.match(/(?:రేటు|ధర)\s*\d+(?:\.\d+)?(?:\s*రూపాయలు)?/)
 let body=header
 if(end){body=header.slice(end.index+end[0].length);header=header.slice(0,end.index+end[0].length)}
 else header=''
 parts.push(...body.trim().split(/(?<=బస్తాలు|కిలోలు|కేజీలు)\s+(?!\d|అదనంగా|అదనపు|రేటు)/))
 }
 const village=s=>villages.find(v=>s.includes(v))||''
 const price=s=>s.match(/(?:రేటు|ధర)\s*(\d+(?:\.\d+)?)/)?.[1]||''
 const crop=crops.find(c=>header.split(' ').includes(c))
 const variety=header.match(/రకం\s+(.+?)(?=\s+(?:రేటు|ధర)|$)/)?.[1]
 for(const [id,x] of [['placeSa',village(header)],['cropSa',crop],['kindSa',variety],['priceSa',price(header)]])$(id).value=x||''
 for(const part of parts){
 const v=village(part)
 const b=part.match(/(\d+)\s*బస్తా(?:లు)?/)
 const kg=part.match(/(\d+(?:\.\d+)?)\s*(?:కిలో|కేజీ|కేజి)/)
 const name=part.replace(v||'','').split(/\d|బస్తా|రేటు|ధర/)[0].replace(/గారివి|గారు|దగ్గర|నుంచి|గ్రామం/g,'').trim()
 const rest=part.replace(b?.[0]||'','').replace(kg?.[0]||'','').replace(/(?:రేటు|ధర)\s*\d+(?:\.\d+)?/,'')
 const check=/\d|బస్తా|కిలో|కేజీ|వాడకం|చెల్లింపు/.test(rest)
 addRow(name,v,check?'':b?.[1]||'',kg?.[1]||'0',price(part),(check?'⚠ సరిచూడండి · ':'')+part)
 }
 show('msgSa','పేర్లు, సంఖ్యలు, తేదీ, రేటు సరిచూడండి.')
 calculate()
}
function calculate(){
 let totalSum=0
 const rows=Array.from($('rowsSa').children,card=>{
 const f=card.querySelectorAll('input')
 const [farmerName,v,b,k,p,d]=Array.from(f,e=>e.value.trim())
 const village=v||val('placeSa'),crop=val('cropSa'),rate=+(p||val('priceSa')),bags=+b,kilos=+k,vadakam=+d
 f[1].placeholder=val('placeSa');f[4].placeholder=val('priceSa')
 const kgPerBag=KG_PER_BAG[crop]||DEF_KG,weight=bags*kgPerBag+kilos,gross=weight*rate,total=gross-vadakam
 const ok=farmerName&&village&&crop&&rate>0&&weight>0&&total>=0&&b!==''&&kilos<kgPerBag&&[farmerName,village,crop,val('kindSa')].every(s=>!/[<>&"']|^[=+@-]/.test(s))
 card.querySelector('strong').textContent=ok?weight+' కిలోలు · '+money(total):'వివరాలు సరిచూడండి'
 totalSum+=total
 return {card,ok,data:{action:'add',farmerName,village,crop,variety:val('kindSa'),date:fmtDate(val('daySa')),bags,kilos,kgPerBag,weight,rate,vadakam,gross:gross.toFixed(2),total:total.toFixed(2),paidAmt:'0.00',remainAmt:total.toFixed(2),status:'చెల్లింపు పెండింగ్',payMode:'',mobile:'',broker:broker.name||'',notes:''}}
 })
 const valid=rows.length&&rows.every(r=>r.ok)
 show('sumSa',rows.length+' నమోదులు'+(valid?' · '+money(totalSum):''))
 $('saveSa').disabled=!valid||busy||listening
 return rows
}
$('parseSa').onclick=parse
$('extraSa').onclick=()=>{addRow();calculate()}
$('batchSa').oninput=calculate
$('clearSa').onclick=()=>{
 if(!confirm('జాబితాను తొలగించాలా?'))return
 $('rowsSa').replaceChildren();$('batchSa').reset();today();$('said').value='';$('parseSa').disabled=false;show('msgSa','');calculate()
}
$('batchSa').onsubmit=async e=>{
 e.preventDefault()
 if(busy||listening)return
 const rows=calculate()
 if($('saveSa').disabled||!confirm($('sumSa').textContent+' — పెండింగ్‌గా సేవ్ చేయాలా?'))return
 if(!navigator.onLine)return show('msgSa','ఇంటర్నెట్ వచ్చిన తర్వాత సేవ్ చేయండి.')
 busy=true
 $('dailySa').inert=true
 $('mic').disabled=$('lookup').disabled=$('exitSa').disabled=true
 let done=0
 try{
 for(const {card,data} of rows){
 show('msgSa',done+' / '+rows.length+' సేవ్ అయ్యాయి…')
 const res=await fetch(SCRIPT_URL+'?'+new URLSearchParams(data),{signal:AbortSignal.timeout(30000)})
 if(!(await res.json()).success)throw Error()
 card.remove();done++;$('parseSa').disabled=true
 }
 $('said').value='';$('parseSa').disabled=false
 $('batchSa').reset();today()
 show('msgSa',done+' నమోదులు సేవ్ అయ్యాయి.')
 }catch{
 show('msgSa',done+' సేవ్ అయ్యాయి. తదుపరి నమోదు స్థితి తెలియదు. మళ్లీ పంపే ముందు షీట్ చూడండి.')
 }finally{
 await loadRecs().catch(()=>{})
 busy=false
 init()
 $('dailySa').inert=false
 $('mic').disabled=$('lookup').disabled=$('exitSa').disabled=false
 calculate()
 }
}
const micHelp='మైక్ అనుమతి లేదు. Android: Settings → Apps → Chrome → Permissions → Microphone. Chrome → Settings → Site settings → Microphone. iPhone: Safari → Page Menu → Website Settings → Microphone → Ask. తర్వాత మళ్లీ ప్రయత్నించండి.'
let testing=false
$('testMic').onclick=async()=>{
 if(testing||session||busy)return
 const media=window.navigator?.mediaDevices
 if(!media?.getUserMedia)return show('testInfo','లింక్‌ను నేరుగా Chrome లేదా Safari లో తెరవండి.')
 testing=true
 $('testMic').disabled=true
 show('testInfo','మైక్ అనుమతి అడుగుతున్నాం. Allow నొక్కండి.')
 let timer
 try{
 const request=media.getUserMedia({audio:true}).then(stream=>{
 for(const track of stream.getTracks())track.stop()
 })
 await Promise.race([request,new Promise((_,reject)=>{
 timer=setTimeout(()=>reject({name:'TimeoutError'}),15000)
 })])
 show('testInfo',Speech?'మైక్ అనుమతి ఉంది. ఇప్పుడు మాట్లాడండి బటన్ నొక్కండి.':'మైక్ పనిచేస్తోంది. ఈ బ్రౌజర్‌లో మాటలను టెక్స్ట్‌గా మార్చలేము. కీబోర్డ్ మైక్ వాడండి.')
 }catch(e){
 show('testInfo',e.name==='NotAllowedError'||e.name==='SecurityError'?micHelp:
 e.name==='TimeoutError'?'అనుమతి రాలేదు. నేరుగా Chrome లేదా Safari లో తెరిచి సైట్ అనుమతులు చూడండి.':
 'మైక్ అందుబాటులో లేదు. ఇతర కాల్స్, రికార్డింగ్ ఆపి మళ్లీ ప్రయత్నించండి.')
 }finally{
 clearTimeout(timer)
 testing=false
 $('testMic').disabled=false
 }
}
const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
let previous='',current='',started=0,deadline,idle,warning
const heard=()=>[previous,current].filter(Boolean).join(' ').trim()
function clearTimers(){
 clearTimeout(deadline);clearTimeout(idle);clearTimeout(warning)
}
function watch(){
 clearTimers()
 warning=setTimeout(()=>show('liveSa','కొత్త మాటలు ఇంకా కనిపించలేదు. మైక్, ఇంటర్నెట్ చూడండి.'),6500)
 idle=setTimeout(()=>finish('మాటలు అందలేదు. మైక్, ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.',true),25000)
}
function finish(message='',abort=false){
 const old=session
 if(!old)return
 session=null;listening=false
 clearTimers()
 if(abort)try{old.abort()}catch{}
 $('lookup').disabled=$('entry').disabled=$('mic').disabled=false
 $('dailySa').inert=false
 show('mic','🎙 మాట్లాడండి')
 const t=heard()
 show('liveSa',message||(t?(daily?'విన్న మాటలు సరిచూడండి.':t):'మాటలు అందలేదు. మైక్ అనుమతి, ఇంటర్నెట్ చూడండి.'))
 if(t&&daily){
 $('said').value=t
 if(panel.open)parse()
 }else if(t)query(t)
 calculate()
}
function listen(){
 let rec
 try{rec=session=new Speech()}catch{session={};finish('మైక్ ప్రారంభం కాలేదు.');return}
 rec.lang='te-IN';rec.continuous=daily;rec.interimResults=true
 rec.onaudiostart=()=>{if(session===rec&&listening)show('liveSa','మైక్ సిద్ధంగా ఉంది. మాట్లాడండి…')}
 rec.onspeechstart=()=>{if(session===rec&&listening)show('liveSa','మాటలు వినిపిస్తున్నాయి…')}
 rec.onresult=e=>{
 if(rec!==session)return
 // Each event contains the whole current recognition session, including revisions.
 const next=Array.from(e.results,r=>r[0].transcript.trim()).filter(Boolean).join(' ')
 if(!next)return
 if(listening&&next!==current)watch()
 current=next
 if(daily){
 const box=$('said')
 box.value=heard();box.scrollTop=box.scrollHeight
 if(listening)show('liveSa','వింటున్నాను…')
 }else show('liveSa',heard())
 if(!listening&&Array.from(e.results).every(r=>r.isFinal))finish('',true)
 }
 rec.onerror=e=>{
 if(rec!==session)return
 if(!listening)return finish()
 const errors={'service-not-allowed':'వాయిస్ సేవ అందుబాటులో లేదు. నీలం రంగు ఫోన్‌లో తెలుగు బటన్ వాడండి.','not-allowed':micHelp,'network':'ఇంటర్నెట్ లేదా వాయిస్ సేవ అందుబాటులో లేదు.','audio-capture':'మైక్ అందుబాటులో లేదు.','no-speech':'మాటలు వినిపించలేదు. మళ్లీ ప్రయత్నించండి.'}
 finish(errors[e.error]||'వాయిస్ సేవ ఆగింది. '+e.error,true)
 }
 rec.onend=()=>{
 if(rec!==session)return
 if(daily&&listening&&panel.open&&Date.now()-started>400){
 previous=heard();current=''
 show('liveSa','మైక్ మళ్లీ మొదలవుతోంది…')
 listen()
 }else finish()
 }
 try{started=Date.now();rec.start()}catch{finish('మైక్ ప్రారంభం కాలేదు.',true)}
}
function stop(){
 if(!session||!listening)return
 listening=false
 clearTimers()
 show('mic','ఆపుతున్నాను…')
 show('liveSa','చివరి మాటలు అందుతున్నాయి…')
 $('mic').disabled=true
 deadline=setTimeout(()=>finish(heard()?'అందిన మాటలు మాత్రమే చూపిస్తున్నాం. చివరి వివరాలు సరిచూడండి.':'మాటలు అందలేదు. మైక్, ఇంటర్నెట్ చూడండి.',true),1200)
 try{session.stop()}catch{finish('',true)}
}
$('mic').onclick=()=>{
 if(session)return stop()
 if(testing)return show('liveSa','మైక్ పరీక్ష పూర్తయ్యే వరకు వేచి ఉండండి.')
 show('testInfo','')
 if(!Speech)return show('liveSa','ఈ బ్రౌజర్‌లో వాయిస్ అందుబాటులో లేదు. కీబోర్డ్ మైక్ వాడండి.')
 if(daily&&(val('said')||$('rowsSa').childElementCount))return show('liveSa','ముందు ప్రస్తుత జాబితాను సేవ్ చేయండి లేదా కొత్త జాబితా ఎంచుకోండి.')
 previous=current=''
 watch()
 listening=true
 $('lookup').disabled=$('entry').disabled=true
 $('dailySa').inert=true
 panel.scrollTop=0
 show('liveSa','వింటున్నాను…')
 show('mic','■ ఆపండి')
 listen()
}
panel.oncancel=e=>{if(busy)e.preventDefault()}
// Keep inference off the UI thread. Send only mono samples, never sheet data.
async function localWorker(){
 try{
 const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js')
 env.allowLocalModels=false
 env.backends.onnx.wasm.numThreads=1
 const asr=await pipeline('automatic-speech-recognition','onnx-community/whisper-tiny',{
 device:'wasm',dtype:'q8',progress_callback:p=>{
 if(p.status==='progress'&&p.total)postMessage({mb:Math.floor(p.loaded/1048576)})
 }})
 self.onmessage=async e=>{
 try{
 const result=await asr(e.data,{language:'telugu',task:'transcribe',chunk_length_s:28,stride_length_s:4})
 postMessage({text:result.text.trim()})
 }catch{postMessage({error:true})}
 }
 postMessage({ready:true})
 }catch{postMessage({error:true})}
}
let worker=null,ready=false,job=null
const local=$('localMic')
function unlockLocal(msg,reset=false){
 const j=job
 job=null
 if(j){
 clearTimeout(j.timer);clearInterval(j.clock)
 j.stream?.getTracks().forEach(t=>t.stop())
 }
 if(reset){worker?.terminate();worker=null;ready=false}
 for(const id of ['mic','testMic','entry','lookup'])$(id).disabled=false
 $('dailySa').inert=$('findSa').inert=false
 show('localMic',ready?'🎤 ఫోన్‌లో రికార్డ్ చేయండి':'ఫోన్‌లో తెలుగు • సెటప్')
 show('liveSa',msg)
}
function timeoutLocal(ms){
 clearTimeout(job.timer)
 job.timer=setTimeout(()=>unlockLocal('సమయం మించిపోయింది. మళ్లీ ప్రయత్నించండి.',true),ms)
}
function setupLocal(){
 show('liveSa','మోడల్ డౌన్‌లోడ్ అవుతోంది…')
 show('localMic','రద్దు చేయండి')
 timeoutLocal(180000)
 const url=URL.createObjectURL(new Blob(['('+localWorker.toString()+')()'],{type:'text/javascript'}))
 try{worker=new Worker(url,{type:'module'})}finally{URL.revokeObjectURL(url)}
 const w=worker
 w.onerror=()=>{if(worker===w)unlockLocal('మోడల్ ప్రారంభం కాలేదు. కీబోర్డ్ వాడండి.',true)}
 w.onmessage=({data})=>{
 if(worker!==w||!job)return
 if(data.error)return unlockLocal('మోడల్ పని చేయలేదు. ఇంటర్నెట్ చూసి మళ్లీ ప్రయత్నించండి.',true)
 if(data.ready){ready=true;return unlockLocal('సిద్ధం. ఫోన్‌లో రికార్డ్ చేయండి నొక్కండి.')}
 if(data.mb!==undefined)return show('liveSa','మోడల్ ఫైల్ డౌన్‌లోడ్… '+data.mb+' MB')
 const t=data.text
 unlockLocal(t||'మాటలు అర్థం కాలేదు. మళ్లీ ప్రయత్నించండి.')
 if(!t)return
 if(daily){$('said').value=t;parse()}else query(t)
 }
}
async function decodeLocal(j){
 if(job!==j)return
 j.stream.getTracks().forEach(t=>t.stop())
 clearInterval(j.clock)
 show('localMic','రద్దు చేయండి')
 show('liveSa','తెలుగులోకి మారుస్తున్నాం…')
 timeoutLocal(180000)
 try{
 const ctx=new OfflineAudioContext(1,1,16000)
 const audio=await ctx.decodeAudioData(await new Blob(j.chunks,{type:j.rec.mimeType}).arrayBuffer())
 if(job!==j)return
 const samples=audio.getChannelData(0)
 let peak=0
 for(const x of samples)peak=Math.max(peak,Math.abs(x))
 if(peak<0.005||audio.duration<0.35)return unlockLocal('మాటలు వినిపించలేదు. మళ్లీ ప్రయత్నించండి.')
 worker.postMessage(samples,[samples.buffer])
 }catch{if(job===j)unlockLocal('ఆడియో చదవలేకపోయాం. మళ్లీ ప్రయత్నించండి.')}
}
function stopLocal(j){
 if(job!==j)return
 clearInterval(j.clock)
 show('localMic','రద్దు చేయండి')
 timeoutLocal(4000)
 try{j.rec.stop()}catch{unlockLocal('రికార్డింగ్ ఆగింది. మళ్లీ ప్రయత్నించండి.')}
}
local.onclick=async()=>{
 if(job){
 if(job.rec?.state==='recording')return stopLocal(job)
 return unlockLocal('రద్దు చేశాం.',true)
 }
 if(session||busy||testing)return
 if(daily&&(val('said')||$('rowsSa').childElementCount))return show('liveSa','ముందు జాబితాను సేవ్ చేయండి లేదా కొత్త జాబితా ఎంచుకోండి.')
 if(!window.MediaRecorder||!window.navigator?.mediaDevices?.getUserMedia||!window.OfflineAudioContext)return show('liveSa','ఈ బ్రౌజర్‌లో రికార్డింగ్ అందుబాటులో లేదు.')
 const j=job={chunks:[]}
 for(const id of ['mic','testMic','entry','lookup'])$(id).disabled=true
 $('dailySa').inert=$('findSa').inert=true
 show('testInfo','')
 try{
 if(!ready)return setupLocal()
 show('localMic','రద్దు చేయండి')
 show('liveSa','మైక్ కోసం వేచి ఉన్నాం…')
 timeoutLocal(20000)
 const stream=await window.navigator.mediaDevices.getUserMedia({audio:true})
 if(job!==j)return stream.getTracks().forEach(t=>t.stop())
 j.stream=stream
 clearTimeout(j.timer)
 const rec=j.rec=new MediaRecorder(stream)
 rec.ondataavailable=e=>{if(e.data.size)j.chunks.push(e.data)}
 rec.onerror=()=>{if(job===j)unlockLocal('రికార్డింగ్ విఫలమైంది.')}
 rec.onstop=()=>decodeLocal(j)
 rec.start()
 show('localMic','■ రికార్డింగ్ ఆపండి')
 const start=Date.now()
 const tick=()=>{
 const s=Math.floor((Date.now()-start)/1000)
 show('liveSa','రికార్డ్ అవుతోంది · '+s+' / 180 సెకన్లు')
 if(s>=180)stopLocal(j)
 }
 tick();j.clock=setInterval(tick,500)
 }catch(e){if(job===j)unlockLocal(e.name==='NotAllowedError'?micHelp:'ఫోన్ రికార్డింగ్ అందుబాటులో లేదు.',true)}
}

panel.onclose=()=>{stop();if(job)unlockLocal('రద్దు చేశాం.',true)}
calculate()
})()
