'use strict';
const money = n => (n / 100).toLocaleString('en-US', {style:'currency',currency:'USD'});
// Amounts are integer cents. Percentages are in basis points.
function compare(cart,fixed,rate,cap,minA,minB){
  const okA=cart>=minA, okB=cart>=minB;
  const raw=Math.round(cart*rate/10000);
  const a=okA?Math.min(cart,fixed):0, b=okB?Math.min(raw,cap):0;
  const diff=Math.abs(a-b);
  const title=!okA&&!okB?'Neither code qualifies':!okA?'Only the % code qualifies':!okB?'Only the flat code qualifies':
    !diff?'Both totals are equal':(a>b?'Flat code':'% code')+' wins by '+money(diff);
  const line=!okA&&!okB?'Compare the extra spend with the savings before adding items.':
    (okB&&raw>cap?money(raw)+' reduced to '+money(cap)+' by the cap. ':'')+
    'Best total before tax and shipping: '+money(cart-Math.max(a,b))+'.';
  const crossing=fixed*10000/rate, floor=Math.max(minA,minB);
  let point=money(Math.round(crossing)), hint='Before rounding, the flat discount wins below this amount and the percentage wins above it when both qualify.';
  if(cap<fixed){
    point='No crossover';
    hint='Once both qualify, the percentage code cannot beat the flat code. Its savings stop at '+money(cap)+'.';
  }else if(cap===fixed){
    point='Tie from '+money(Math.max(floor,Math.ceil(crossing)));
    hint='The cap matches the flat discount. Above this point neither code can save more than the other.';
  }else if(floor>crossing){
    point='Minimum above break-even';
    hint='Both codes qualify from '+money(floor)+'. The percentage discount is already larger before rounding.';
  }else if(rate===10000){
    point='Full discount up to '+money(fixed);
    hint='Where both codes qualify, they tie up to this amount. The percentage code wins above it.';
  }
  return {a,b,okA,okB,title,line,point,hint};
}
const el=id=>document.getElementById(id);
const ids=['subtotal','fixed-discount','percent-discount','cap','minA','minB'];
const form=el('savings-form');
function update(){
  const valid=ids.every(id=>el(id).validity.valid);
  el('detail').hidden=!valid;
  el('results-heading').textContent='Check your amounts';
  el('result-intro').textContent='Use a positive subtotal and discount, and a percentage up to 100. Optional fields may be blank.';
  if(!valid)return;
  const values=ids.map(id=>el(id).value===''?(id==='cap'?Infinity:0):Math.round(el(id).valueAsNumber*100));
  const [cart,fixed,rate,cap,minA,minB]=values;
  const r=compare(...values);
  el('results-heading').textContent=r.title;
  el('result-intro').textContent=r.line;
  for(const [key,amount,ok,minimum] of [['fixed',r.a,r.okA,minA],['percent',r.b,r.okB,minB]]){
    el(key+'-savings').textContent=ok?money(cart-amount):'Ineligible';
    el(key+'-savings').classList.toggle('large',money(cart-amount).length>9);
    el(key+'-subtotal').textContent=ok?'Save '+money(amount):money(minimum-cart)+' short of minimum';
    el(key+'-savings').parentElement.classList.toggle('best',ok&&amount===Math.max(r.a,r.b));
  }
  el('break-even').textContent=r.point;
  el('threshold-note').textContent=r.hint;
}
form.addEventListener('input',update);
form.addEventListener('submit',event=>{event.preventDefault();update();el('results-heading').focus({preventScroll:true});el('results-heading').scrollIntoView({block:'nearest'})});
const samples=[[100,20,20,'','',''],[160,20,20,18,'',''],[80,20,20,'',100,75]];
document.querySelectorAll('.examples button').forEach((button,k)=>button.addEventListener('click',()=>{
  ids.forEach((id,i)=>el(id).value=samples[k][i]);
  el('rules').open=k!==0;
  update();
}));
update();