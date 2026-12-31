/* The page the shop reads its totals on: /clicks#KEY. The key sits after the
 * #, which a browser never sends in the address, so it stays out of logs. It
 * is kept on that device afterwards, so a bookmark of /clicks is enough.
 *
 * It is served from here, not built with the site, so it is in no menu, no
 * sitemap and no search. */
const page = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow"><title>Call and WhatsApp taps</title>
<style>
body{margin:0;background:#F3FAF6;color:#10261d;font:16px/1.5 system-ui,sans-serif}
main{max-width:720px;margin:auto;padding:24px 16px 60px}
h1{font-size:26px;margin:0 0 4px}h2{font-size:18px;margin:32px 0 8px}
p{margin:0 0 14px;color:#47594f}
nav{display:flex;gap:8px;margin:16px 0}
button{font:inherit;min-height:44px;padding:0 16px;border-radius:99px;border:1px solid #036146;background:#fff;color:#036146;cursor:pointer}
button[aria-pressed=true]{background:#036146;color:#fff}
.sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.sum div{background:#036146;color:#fff;border-radius:14px;padding:14px 10px;text-align:center}
.sum b{display:block;font-size:30px;line-height:1.1;color:#FACC15}
table{width:100%;border-collapse:collapse;background:#fff;border-radius:12px;overflow:hidden}
th,td{padding:9px 12px;text-align:left;border-bottom:1px solid #dcebe3;overflow-wrap:anywhere}
th{font-size:13px;color:#47594f;white-space:nowrap}
td:not(:first-child),th:not(:first-child){text-align:right;font-variant-numeric:tabular-nums}
input{font:inherit;min-height:44px;padding:0 12px;border:1px solid #47594f;border-radius:10px;width:100%;box-sizing:border-box;margin:6px 0 12px}
</style></head><body><main>
<h1>Call and WhatsApp taps</h1>
<p>A tap means someone pressed the button on the website. It does not prove the call connected or the message was sent.</p>
<form hidden><label>Key<input name="key" type="password" autocomplete="current-password" required></label><button>Open</button></form>
<nav hidden><button data-d="7">7 days</button><button data-d="30">30 days</button><button data-d="90">90 days</button></nav>
<div id="out" aria-live="polite"></div>
</main><script>
(function(){
var out=document.getElementById('out'),form=document.querySelector('form'),nav=document.querySelector('nav');
var store={get:function(){try{return localStorage.getItem('stats-key')||''}catch(e){return ''}},set:function(v){try{v?localStorage.setItem('stats-key',v):localStorage.removeItem('stats-key')}catch(e){}}};
var key=location.hash.slice(1)||store.get();
if(location.hash)history.replaceState(null,'',location.pathname);
function el(t,x,p){var e=document.createElement(t);if(x!==undefined)e.textContent=x;if(p)p.appendChild(e);return e}
function table(title,heads,rows){if(!rows.length)return;el('h2',title,out);var t=el('table',undefined,out),h=el('tr',undefined,el('thead',undefined,t)),b=el('tbody',undefined,t);
heads.forEach(function(x){el('th',x,h)});rows.forEach(function(r){var tr=el('tr',undefined,b);r.forEach(function(c){el('td',c,tr)})})}
function ask(m){form.hidden=false;nav.hidden=true;out.textContent=m||''}
function load(d){if(!key)return ask();
nav.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(+b.dataset.d===d))});
fetch('/api/clicks?days='+d,{headers:{authorization:'Bearer '+key}}).then(function(r){
if(r.status===401){store.set('');key='';ask('That key did not work.');return}
if(!r.ok)throw 0;
return r.json().then(function(j){store.set(key);form.hidden=true;nav.hidden=false;out.textContent='';
var sum={call:0,whatsapp:0,enquiry:0},by={};
j.byDay.forEach(function(r){sum[r.kind]+=r.n;(by[r.day]=by[r.day]||{call:0,whatsapp:0,enquiry:0})[r.kind]=r.n});
var s=el('div',undefined,out);s.className='sum';
[['call','Call'],['whatsapp','WhatsApp'],['enquiry','Enquiry form']].forEach(function(k){var c=el('div',undefined,s);el('b',sum[k[0]],c);el('span',k[1],c)});
if(!j.byDay.length)el('p','No taps in this period yet.',out).style.marginTop='16px';
function of(k){return j.byAbout.filter(function(r){return r.kind===k}).map(function(r){return[r.label,r.n]})}
table('Which number was called',['Branch','Taps'],of('call'));
table('What WhatsApp was asked about',['Machine, range or shop','Taps'],of('whatsapp'));
table('Which page they were on',['Page','Taps'],j.byPage.map(function(r){return[r.page==='/'?'Home':r.page==='/ta/'?'Home (Tamil)':r.page,r.n]}));
table('Day by day',['Day','Call','WhatsApp','Enquiry'],Object.keys(by).map(function(d){return[d.split('-').reverse().join('-'),by[d].call,by[d].whatsapp,by[d].enquiry]}))})
}).catch(function(){out.textContent='The totals could not be loaded. Try again in a minute.'})}
nav.addEventListener('click',function(e){if(e.target.dataset.d)load(+e.target.dataset.d)});
form.addEventListener('submit',function(e){e.preventDefault();key=form.key.value.trim();load(30)});
load(30)})();
</script></body></html>`;

export const onRequestGet = () =>
  new Response(page, {
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
      'referrer-policy': 'no-referrer',
    },
  });
