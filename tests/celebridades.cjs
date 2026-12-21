const vm=require('node:vm'), fs=require('node:fs'), assert=require('node:assert/strict');
// Offline deterministic fixture; optional CSV path checks every real rank too.
const csv=['"Rank","Channel ID","Posts","Followers (In Millions)","Following","ImageURL"',
  ...Array.from({length:50},(_,i)=>{
    const rank=i+1;
    const stats=rank===2?[4174,679.269846,644]:rank===17?[6148,239.858746,2006]:[1000+rank,200.123456,rank%13];
    return [rank,'test_'+rank,...stats,''].map(v=>'"'+v+'"').join(',');
  })].join('\n');
const actualCSV=process.argv[2]?fs.readFileSync(process.argv[2],'utf8'):csv;
const source=fs.readFileSync('app.js','utf8');
class Element {
 constructor(key){this.dataset={key};this.hidden=true;this.textContent='';this.style={setProperty(){}};this.clientWidth=350;this.scrollWidth=100;this.attrs={};this.listeners={};const set=new Set();this.classList={add:k=>set.add(k),remove:k=>set.delete(k),contains:k=>set.has(k),toggle(k,v){if(v)set.add(k);else set.delete(k)}}}
 setAttribute(k,v){this.attrs[k]=v} addEventListener(k,f){(this.listeners[k]??=[]).push(f)} focus(){} blur(){} closest(){return this} fire(k,e={}){for(let f of this.listeners[k]??[])f({target:this,pointerId:1,detail:0,preventDefault(){},...e})}
}
function make(fetcher=async()=>({ok:true,text:async()=>csv})){
 const els=new Map(),el=k=>{if(!els.has(k))els.set(k,new Element(k));return els.get(k)},digits=Array.from('0123456789',el),ops=['+','-','*','/'].map(el),settings=el('hintSettings'),doc=el('doc');
 doc.getElementById=el;doc.querySelector=s=>el(s.match(/data-key="([^"]+)"/)[1]);doc.querySelectorAll=s=>s==='.key.num'?digits:s==='.key.op'?ops:[];
 doc.documentElement=el('html');let store=new Map();const localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)};
 const window={addEventListener(){},scrollTo(){}};let timers=new Map(),tid=0;const setTimeout=(fn,ms)=>{timers.set(++tid,{fn,ms});return tid};const clearTimeout=id=>timers.delete(id);
 const runTimers=ms=>{for(const [id,t] of [...timers])if(t.ms<=ms&&timers.delete(id))t.fn()};
 vm.runInNewContext(source,{window,document:doc,localStorage,location:{search:'',hash:'',protocol:'file:'},navigator:{},URLSearchParams,AbortController,fetch:fetcher,getComputedStyle:()=>({fontSize:'64px'}),setTimeout,clearTimeout,performance:{now:()=>1000},console});
 const c=window.__calc,state=()=>c.state(),press=k=>c.press(k),keys=s=>{for(const k of s)press(k)},screen=()=>el('displayText').textContent,hints=()=>[...digits,...ops].filter(e=>e.classList.contains('secret-count-hint')).map(e=>e.dataset.key).sort().join('');
 const tick=async()=>{for(let i=0;i<8;i++)await Promise.resolve()};
 let pointerId=0; const pointerTap=(k)=>{let e=el(k),id=++pointerId;doc.fire('pointerdown',{target:e,pointerId:id});el('keypad').fire('pointerdown',{target:e,pointerId:id});e.fire('pointerdown',{pointerId:id});doc.fire('pointerup',{target:e,pointerId:id});e.fire('pointerup',{pointerId:id});el('keypad').fire('pointerup',{target:e,pointerId:id});runTimers(0)};
 const peek=()=>{let e=el('.');e.fire('pointerdown');runTimers(700);let v=screen();e.fire('pointerup');el('keypad').fire('pointerup',{target:e});runTimers(300);return v};
 const reset=()=>{c.clearTarget();press('clear')};
 const force=(op,n)=>{assert.equal(hints(),op);press(op);let seq=state().secret.seq;assert(state().secret.armed);let count=seq.replace(/[^0-9]/g,'').length;assert.equal(hints(),count>=10?[...new Set(['0',String(count-10)])].sort().join(''):String(count));for(const ch of seq)pointerTap('7');assert.equal(state().entry,seq);press('=');assert.equal(state().shown,n);assert.equal(state().secret.target,null)};
 return {el,keys,press,state,screen,hints,tick,reset,force,peek,runTimers,store,pointerTap};
}
(async()=>{
 let a=make();a.keys('2+3*4=');assert.equal(a.screen(),'14');
 a.reset();a.keys('12');a.press('percent');assert.equal(a.screen(),'0,12');
 a.reset();a.keys('123');a.press('bs');assert.equal(a.screen(),'12');
 a.reset();a.keys('12345');a.el('historyBtn').fire('pointerdown');assert.equal(a.state().secret.target,12345);
 assert.equal(a.peek(),'12.345');assert.equal(a.screen(),'0');
 a.keys('2+3=');assert.equal(a.hints(),'');a.keys('+4=');a.force('+',12345);
 a.reset();a.keys('999');a.pointerTap('negate');assert.equal(a.state().secret.mode,'new');a.keys('12+45=');assert.equal(a.screen(),'999');
 a.reset();a.el('modeBtn').fire('pointerdown');assert.equal(a.state().secret.mode,'classic');assert(a.state().secret.target>0);
 a.reset();a.el('*').fire('pointerdown');a.runTimers(3000);assert.equal(a.el('hintSettings').hidden,false);a.el('hintIncrease').fire('click');assert.equal(a.store.get('calc.hintDigitsSize'),'2');a.el('hintClose').fire('click');
 a.reset();a.keys('51.');assert.equal(a.screen(),'51');assert.equal(a.state().secret.target,null);
 a.reset();a.keys('2.');assert.equal(a.screen(),'0');await a.tick();assert.equal(a.state().secret.target,4174679644);assert.equal(a.peek(),'4.174.679.644');
 a.keys('1+2=');assert.equal(a.hints(),'');a.keys('+3=');a.force('+',4174679644);assert.equal(a.screen(),'4.174.679.644');
 a.reset();a.keys('17.');await a.tick();assert.equal(a.state().secret.target,61482392006);a.keys('1+2=+3=');a.force('+',61482392006);assert.equal(a.screen(),'61.482.392.006');
 a.reset();a.keys('2.');await a.tick();a.keys('999999999*9=+1=');a.force('-',4174679644);
 a.reset();a.keys('2.');await a.tick();a.keys('1/2=+1=');a.force('+',4174679644);
 a=make(async()=>({ok:true,text:async()=>actualCSV}));
 const rows=actualCSV.trim().split(/\r?\n/).slice(1);
 for(const row of rows){let [rank,,posts,follows,following]=row.split('","').map(s=>s.replace(/^"|"$/g,''));let expected=Number(posts+Math.floor(Number(follows))+following);a.keys(rank+'.');await a.tick();assert.equal(a.state().secret.target,expected);assert.equal(a.screen(),'0');a.keys('1+2=+3=');a.force('+',expected)}
 let b=make(async()=>{throw Error('network')});b.keys('2.');await b.tick();assert.equal(b.state().secret.target,null);assert.equal(b.state().secret.mode,null);b.keys('1+2=+3=');assert.equal(b.hints(),'');
 let c=make(async()=>({ok:true,text:async()=>'<html>login</html>'}));c.keys('2.');await c.tick();assert.equal(c.state().secret.mode,null);
 let resolve;let d=make(()=>new Promise(r=>resolve=r));d.keys('2.');d.keys('1+2=+3=');resolve({ok:true,text:async()=>csv});await d.tick();d.force('+',4174679644);
 let e=make(()=>new Promise(r=>resolve=r));e.keys('2.');e.keys('123');e.el('historyBtn').fire('pointerdown');resolve({ok:true,text:async()=>csv});await e.tick();assert.equal(e.state().secret.target,123);assert.equal(e.state().secret.mode,'classic');
 let f=make((_url,{signal})=>new Promise((res,rej)=>signal.addEventListener('abort',()=>rej(Error('abort')))));f.keys('2.');f.runTimers(10000);await f.tick();assert.equal(f.state().secret.target,null);assert.equal(f.state().secret.mode,null);
 // Result-only scrolling: use layout measurements that scale with the font.
 const longCsv='"Rank","Channel ID","Posts","Followers (In Millions)","Following","ImageURL"\n"1","test","123456789","123.99","456",""';
 let g=make(async()=>({ok:true,text:async()=>longCsv}));
 const display=g.el('display'), text=g.el('displayText');
 Object.defineProperty(text,'scrollWidth',{get(){return Math.ceil(this.textContent.length * 32 * ((parseFloat(this.style.fontSize)||64)/64))}});
 Object.defineProperty(display,'scrollWidth',{get(){return Math.max(this.clientWidth,text.scrollWidth)}});
 display.setPointerCapture=()=>{};
 // Ordinary input retains swipe-to-delete.
 g.keys('123');assert(!display.classList.contains('result-scroll'));
 display.fire('pointerdown',{clientX:200,clientY:10});display.fire('pointerup',{clientX:100,clientY:10});assert.equal(g.screen(),'12');
 g.reset();g.keys('1.');await g.tick();g.keys('1+2=+3=');g.force('+',123456789123456);
 assert(display.classList.contains('result-scroll'));assert(display.scrollLeft>0);
 assert(display.classList.contains('result-hidden-left'));assert(!display.classList.contains('result-hidden-right'));
 const result=g.screen(),start=display.scrollLeft;
 display.fire('pointerdown',{pointerType:'mouse',button:0,clientX:100,clientY:10});
 display.fire('pointermove',{clientX:100+start,clientY:10});
 display.fire('pointerup',{clientX:100+start,clientY:10});
 assert.equal(display.scrollLeft,0);assert(!display.classList.contains('result-hidden-left'));assert(display.classList.contains('result-hidden-right'));
 assert.equal(g.screen(),result);assert.equal(g.state().shown,123456789123456);
 g.press('1');assert(!display.classList.contains('result-scroll'));assert.equal(display.scrollLeft,0);
 let h=make();
 const hd=h.el('display'),ht=h.el('displayText');
 Object.defineProperty(ht,'scrollWidth',{get(){return Math.ceil(this.textContent.length * 32 * ((parseFloat(this.style.fontSize)||64)/64))}});
 Object.defineProperty(hd,'scrollWidth',{get(){return Math.max(this.clientWidth,ht.scrollWidth)}});
 h.keys('17.');await h.tick();h.keys('1+2=+3=');h.force('+',61482392006);
 assert.equal(h.screen(),'61.482.392.006');assert.equal(hd.scrollLeft,0);assert(!hd.classList.contains('result-hidden-left'));assert(!hd.classList.contains('result-hidden-right'));
 hd.fire('pointerdown',{clientX:200,clientY:10});hd.fire('pointerup',{clientX:100,clientY:10});assert.equal(h.screen(),'61.482.392.006');
 console.log('PASS: result-only horizontal dragging, 11-digit fit, both edge indicators, preserved input swipe-to-delete');
 console.log('PASS: arithmetic, percent, delete, classic, new, date, settings, 50 ranks, 10/11-digit + and - force, fractional result, peek, no stale target on network/malformed/timeout and delayed fetch, race prevention');
})().catch(e=>{console.error(e);process.exit(1)});
