// Run with node check.cjs. No network, microphone or real records.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
class Element {
 constructor(){this.children=[];this.value='';this.classList={toggle(){}};this.nodes={}}
 querySelector(k){return this.nodes[k]??=new Element()}
 querySelectorAll(){return this.inputs??=Array.from({length:6},(_,i)=>Object.assign(new Element(),{value:i===5?'0':''}))}
 append(...els){els.forEach(e=>{this.children.push(e);e.remove=()=>{this.children=this.children.filter(x=>x!==e)}})}
 replaceChildren(...els){this.children=[];this.append(...els)}
 prepend(e){this.children.unshift(e)}
 showModal(){this.open=true}
 reset(){}
 get childElementCount(){return this.children.length}
}
const body=new Element(),writes=[]
let rec
class SpeechRecognition{start(){rec=this}stop(){this.onend()}}
const context={setTimeout,clearTimeout,
 document:{body,createElement:()=>new Element(),getElementById:id=>({options:[{value:id==='fcs'?'వరి':'వేపాడ'}]})},
 Option:Element,window:{SpeechRecognition},navigator:{onLine:true},confirm:()=>true,
 records:['వేపాడ','వీలుపర్తి','వేపాడ'].map(village=>({farmerName:'రామారావు',village,total:100,remainAmt:70,paidAmt:30})),
 KG_PER_BAG:{వరి:84},DEF_KG:100,broker:{},fmtDate:x=>x,SCRIPT_URL:'mock',URLSearchParams,AbortSignal,
 loadRecs:async()=>{},fetch:async url=>{writes.push(new URLSearchParams(url.split('?')[1]));return {json:async()=>({success:writes.length!==2})}}
}
vm.runInNewContext(fs.readFileSync('assistant.js','utf8'),context)
const [panel,open]=body.children
const el=id=>panel.querySelector('#'+id)
const click=id=>el(id).onclick()
const say=t=>rec.onresult({resultIndex:0,results:[{0:{transcript:t},isFinal:true}]})
async function test(){
 open.onclick()
 for(const [t,count] of [['రామారావు',2],['వేపాడ',1]]){
 click('mic');say(t);click('mic')
 assert.equal(el('resultSa').children.length,count+1)
 }
 assert.match(el('resultSa').children[1].children[1].textContent,/140/)
 click('entry');click('mic')
 say('వీలుపర్తి వరి రకం సాంబ మసూరి రేటు ఇరవై నాలుగు రైతు రామారావు ఇరవై ఐదు బస్తాలు పది కిలోలు')
 await new Promise(resolve=>setTimeout(resolve,450))
 rec.onend()
 say('రైతు వెంకటరావు 30 బస్తాలు రేటు 25')
 click('mic')
 assert.equal(el('rowsSa').children.length,2)
 assert.equal(writes.length,0)
 const save=()=>el('batchSa').onsubmit({preventDefault(){}})
 await save()
 assert.equal(writes[0].get('total'),'50640.00')
 assert.equal(writes[0].get('variety'),'సాంబ మసూరి')
 assert.equal(writes[1].get('total'),'63000.00')
 assert.equal(el('rowsSa').children.length,1)
 await save()
 assert.equal(writes.length,3)
 assert.equal(el('rowsSa').children.length,0)
 click('clearSa')
 el('said').value='వేపాడ వరి రేటు 20 రైతు రామారావు బస్తాలు'
 click('parseSa')
 assert.equal(el('saveSa').disabled,true)
 click('clearSa')
 click('mic')
 const stuck=rec
 stuck.stop=()=>{}
 stuck.onresult({results:[{0:{transcript:'రైతు రాజు 5 బస్తాలు'},isFinal:false}]})
 assert.equal(el('said').value,'రైతు రాజు 5 బస్తాలు')
 click('mic')
 await new Promise(resolve=>setTimeout(resolve,1250))
 assert.equal(el('mic').disabled,false)
 assert.equal(el('dailySa').inert,false)
 assert.equal(el('rowsSa').children.length,1)
 click('clearSa')
 click('mic')
 stuck.onend()
 assert.equal(el('dailySa').inert,true)
 rec.onerror({error:'network'})
 assert.equal(el('mic').disabled,false)
 click('mic')
 rec.stop=()=>{throw Error()}
 click('mic')
 assert.equal(el('mic').disabled,false)
 console.log('All assistant checks passed')
}
test()
