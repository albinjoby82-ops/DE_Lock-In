/* DE Lock-In · interactive demos for the notes.
   Sources live in tools/demos/*.js; tools/build_final.py joins them into docs/final/demos.js.
   A demo is DEMOS[name] = function(d){...}. In the notes it is placed with
   <div class="demo-slot" data-demo="name"></div> and mounted by mountDemos().
   Text markup: Q_1 → subscript, Q^+ → superscript. */
(function(){
'use strict';
var DEMOS = window.DEMOS = {};
var STORE = window.__demoStore = window.__demoStore || {};

function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')}
function r1(n){return Math.round(n*10)/10}
var SUBRE=/_\{([^}]+)\}|_([0-9A-Za-z])/g,SUPRE=/\^\{([^}]+)\}|\^([0-9A-Za-z+])/g;
function fmtH(s){return String(s).replace(SUBRE,function(m,a,b){return '<sub>'+(a||b)+'</sub>'}).replace(SUPRE,function(m,a,b){return '<sup>'+(a||b)+'</sup>'})}
function fmtS(s){return String(s).replace(SUBRE,function(m,a,b){return '<tspan dy="5" font-size="72%">'+(a||b)+'</tspan><tspan dy="-5">​</tspan>'}).replace(SUPRE,function(m,a,b){return '<tspan dy="-7" font-size="72%">'+(a||b)+'</tspan><tspan dy="7">​</tspan>'})}
function el(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}
function clone(o){return JSON.parse(JSON.stringify(o))}
function bits(n,w){var s=n.toString(2);while(s.length<w)s='0'+s;return s}

/* ------------------------------------------------------------------ SVG builder */
function G(w,h,title){this.w=w;this.h=h;this.title=title||'diagram';this.p=[]}
function oc(on){return on===true||on===1?' on':on===false||on===0?' off':''}
function act(o){return o&&o.act?' data-act="'+o.act+'" tabindex="0" role="button" aria-label="'+esc(o.label||'tap to change')+'"':''}
G.prototype.add=function(s){this.p.push(s);return this};
G.prototype.line=function(pts,on,o){o=o||{};
  var d=pts.map(function(p){return r1(p[0])+','+r1(p[1])}).join(' ');
  return this.add('<polyline points="'+d+'" class="w'+oc(on)+(o.dash?' dash':'')+(o.cls?' '+o.cls:'')+'"/>')};
G.prototype.wire=function(a,b,midx,on){
  if(Math.abs(a[1]-b[1])<0.5)return this.line([a,b],on);
  var mx=midx==null?(a[0]+b[0])/2:midx;return this.line([a,[mx,a[1]],[mx,b[1]],b],on)};
G.prototype.path=function(d,on,o){o=o||{};return this.add('<path d="'+d+'" class="w'+oc(on)+(o.dash?' dash':'')+(o.cls?' '+o.cls:'')+'"/>')};
G.prototype.dot=function(x,y,on){return this.add('<circle cx="'+r1(x)+'" cy="'+r1(y)+'" r="3.6" class="dot'+oc(on)+'"/>')};
G.prototype.text=function(x,y,s,o){o=o||{};
  return this.add('<text x="'+r1(x)+'" y="'+r1(y)+'" text-anchor="'+(o.a||'middle')+'" class="'+(o.cls||'t')+'"'+(o.size?' style="font-size:'+o.size+'px"':'')+'>'+fmtS(s)+'</text>')};
G.prototype.rect=function(x,y,w,h,o){o=o||{};
  return this.add('<rect x="'+r1(x)+'" y="'+r1(y)+'" width="'+r1(w)+'" height="'+r1(h)+'" class="'+(o.cls||'box')+'"'+act(o)+'/>')};
G.prototype.circle=function(x,y,r,o){o=o||{};
  return this.add('<circle cx="'+r1(x)+'" cy="'+r1(y)+'" r="'+r+'" class="'+(o.cls||'box')+'"'+act(o)+'/>')};
G.prototype.arrow=function(pts,on,o){this.line(pts,on,o);
  var a=pts[pts.length-2],b=pts[pts.length-1],t=Math.atan2(b[1]-a[1],b[0]-a[0]),L=9;
  return this.add('<polygon points="'+r1(b[0])+','+r1(b[1])+' '+r1(b[0]-L*Math.cos(t-0.45))+','+r1(b[1]-L*Math.sin(t-0.45))+' '+r1(b[0]-L*Math.cos(t+0.45))+','+r1(b[1]-L*Math.sin(t+0.45))+'" class="ah'+oc(on)+'"/>')};
/* a value in a small box. o.act makes it tappable */
G.prototype.val=function(x,y,v,o){o=o||{};var w=o.w||38,h=o.h||32;
  this.add('<rect x="'+r1(x-w/2)+'" y="'+r1(y-h/2)+'" width="'+w+'" height="'+h+'" class="vb'+(v==1?' on':'')+(o.act?' tap':'')+(o.cls?' '+o.cls:'')+'"'+act(o)+'/>');
  return this.text(x,y+6,o.txt!=null?o.txt:v,{cls:'t b'})};
/* logic gates, same shapes as the static figures. Returns {ins:[[x,y]..], out:[x,y]} */
G.prototype.gate=function(kind,x,y,n,h,o){o=o||{};n=n||2;h=h||Math.max(44,20*n+8);
  var small=kind==='NOT'||kind==='BUF', base=kind==='NAND'?'AND':kind==='NOR'?'OR':kind==='XNOR'?'XOR':kind;
  var w=o.w||(small?30:Math.max(52,h*(base==='AND'?0.5:0.42)+(base==='AND'?14:0))), bub=/^(NAND|NOR|NOT|XNOR)$/.test(kind), r=4.5, c='gate'+oc(o.on), ox=x+w, oy=y+h/2, i, ins=[];
  if(base==='AND'){var fl=w-h/2;this.add('<path d="M'+x+','+y+' H'+r1(x+fl)+' A'+h/2+','+h/2+' 0 0 1 '+r1(x+fl)+','+(y+h)+' H'+x+' Z" class="'+c+'"/>')}
  else if(base==='OR'||base==='XOR'){
    this.add('<path d="M'+x+','+y+' Q'+r1(x+w*0.62)+','+y+' '+(x+w)+','+oy+' Q'+r1(x+w*0.62)+','+(y+h)+' '+x+','+(y+h)+' Q'+r1(x+w*0.25)+','+oy+' '+x+','+y+' Z" class="'+c+'"/>');
    if(base==='XOR')this.add('<path d="M'+(x-8)+','+y+' Q'+r1(x-8+w*0.25)+','+oy+' '+(x-8)+','+(y+h)+'" class="w"/>')}
  else this.add('<path d="M'+x+','+y+' L'+(x+w)+','+oy+' L'+x+','+(y+h)+' Z" class="'+c+'"/>');
  if(bub){this.add('<circle cx="'+(ox+r)+'" cy="'+oy+'" r="'+r+'" class="'+c+'"/>');ox+=2*r}
  for(i=0;i<n;i++){var f=n>1?(i+1)/(n+1):0.5,py=y+h*f,px=x;
    if(base==='OR'||base==='XOR'){px=x+0.5*w*f*(1-f);if(base==='XOR')px-=8}
    ins.push([px,py])}
  return {ins:ins,out:[ox,oy],x:x,y:y,w:w,h:h}};
/* a step waveform. arr = one value per time slot */
G.prototype.wave=function(x,y,sw,h,arr,label,o){o=o||{};var pts=[],i,yy;
  this.text(x-10,y+h/2+6,label,{a:'end',cls:'t'});
  this.add('<line x1="'+x+'" y1="'+(y+h)+'" x2="'+r1(x+sw*(o.slots||arr.length))+'" y2="'+(y+h)+'" class="base"/>');
  for(i=0;i<arr.length;i++){yy=arr[i]?y:y+h;pts.push([x+i*sw,yy]);pts.push([x+(i+1)*sw,yy])}
  if(pts.length)this.line(pts,undefined,{cls:'wv'+(o.cls?' '+o.cls:'')});
  return this};
G.prototype.html=function(){
  return '<svg viewBox="0 0 '+this.w+' '+this.h+'" role="img" aria-label="'+esc(this.title)+'" style="max-width:'+Math.round(this.maxw||this.w*1.15)+'px;--mw:'+Math.round(this.w*0.8)+'px">'+this.p.join('')+'</svg>'};

/* ------------------------------------------------------------------ one demo on the page */
function Ctx(root,store,cfg){
  var d=this;this.s=store;this.cfg=cfg||{};this.acts={};this._bits=[];this._picks=[];this._goals=[];this._init={};
  root.className='demo';root.innerHTML='';
  this.head=el('div','dh','<span class="dt">Try it</span><span class="dn"></span>');
  var rb=el('button','dr','↺ Reset');rb.type='button';rb.onclick=function(){d.reset()};this.head.appendChild(rb);
  this.stage=el('div','stage');this.ctl=el('div','ctl');this.sayEl=el('div','say');this.sayEl.setAttribute('aria-live','polite');this.goalEl=el('ul','goals');
  [this.head,this.stage,this.ctl,this.sayEl,this.goalEl].forEach(function(e){root.appendChild(e)});
  function fire(t){while(t&&t!==d.stage){if(t.getAttribute&&t.getAttribute('data-act')){var a=t.getAttribute('data-act').split(':');if(d.acts[a[0]]){d.acts[a[0]](a[1],a[2]);d.update()}return true}t=t.parentNode}return false}
  this.stage.addEventListener('click',function(e){fire(e.target)});
  this.stage.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){if(fire(e.target))e.preventDefault()}});
}
Ctx.prototype.G=function(w,h,title){return new G(w,h,title)};
Ctx.prototype.title=function(t){this.head.querySelector('.dn').innerHTML=fmtH(t)};
Ctx.prototype.state=function(init){this._init=clone(init);for(var k in init)if(!(k in this.s))this.s[k]=clone(init[k]);if(!this.s._g)this.s._g={};return this.s};
Ctx.prototype.reset=function(){var k;for(k in this.s)delete this.s[k];this.state(this._init);if(this.onreset)this.onreset();this.update()};
Ctx.prototype.bit=function(key,label,o){o=o||{};var d=this,b=el('button','tb');b.type='button';
  b.onclick=function(){var was=d.s[key];d.s[key]=was?0:1;if(o.after)o.after(was);d.update()};
  this._bits.push({b:b,key:key,label:label});this.ctl.appendChild(b);return b};
Ctx.prototype.btn=function(label,fn,cls){var d=this,b=el('button','tb '+(cls==null?'go':cls),fmtH(label));b.type='button';
  b.onclick=function(){fn();d.update()};this.ctl.appendChild(b);return b};
Ctx.prototype.pick=function(key,opts,after){var d=this,box=el('div','seg');
  opts.forEach(function(o){var b=el('button','',fmtH(o[1]));b.type='button';b.onclick=function(){if(d.s[key]===o[0])return;d.s[key]=o[0];if(after)after(o[0]);d.update()};box.appendChild(b);d._picks.push({b:b,key:key,v:o[0]})});
  this.ctl.appendChild(box);return box};
Ctx.prototype.brk=function(){this.ctl.appendChild(el('span','brk'))};
Ctx.prototype.hint=function(t){this.ctl.appendChild(el('span','hint',fmtH(t)))};
Ctx.prototype.goals=function(g){this._goals=g};
Ctx.prototype.update=function(){var d=this,s=this.s;
  if(this.draw){var g=this.draw();this.stage.innerHTML=g?g.html():''}
  this._bits.forEach(function(x){x.b.innerHTML=fmtH(x.label)+' = <b>'+(s[x.key]?1:0)+'</b>';x.b.className='tb'+(s[x.key]?' on':'')});
  this._picks.forEach(function(x){x.b.className=s[x.key]===x.v?'on':''});
  this.sayEl.innerHTML=this.say?fmtH(this.say()):'';this.sayEl.style.display=this.say?'':'none';
  var h='',open=true; /* goals tick in order: one at a time, top to bottom */
  this._goals.forEach(function(q,i){if(!s._g[i]&&open){var ok=false;try{ok=q.ok()}catch(e){}if(ok)s._g[i]=1}if(!s._g[i])open=false;h+='<li'+(s._g[i]?' class="ok"':'')+'>'+fmtH(q.t)+'</li>'});
  this.goalEl.innerHTML=h;this.goalEl.style.display=h?'':'none';
};

window.mountDemos=function(node,scope){
  var slots=node.querySelectorAll('.demo-slot[data-demo]'),i;
  for(i=0;i<slots.length;i++){(function(e){
    var name=e.getAttribute('data-demo'),cfg={};
    try{cfg=JSON.parse(e.getAttribute('data-cfg')||'{}')}catch(x){}
    var key=(scope||'')+'/'+name+'/'+(cfg.key||''),st=STORE[key]||(STORE[key]={});
    try{if(!DEMOS[name])throw new Error('no demo '+name);var d=new Ctx(e,st,cfg);DEMOS[name](d);d.update()}
    catch(err){e.className='demo';e.innerHTML='<p><i>This demo could not load.</i></p>';if(window.console)console.error(name,err)}
  })(slots[i])}
};

var css=''
+'.demo{border:1px solid var(--c);background:#fff;margin:12px 0 20px;padding:10px 16px 14px}'
+'.demo .dh{display:flex;align-items:baseline;gap:10px;border-bottom:1px solid var(--hair);padding-bottom:4px;margin-bottom:10px}'
+'.demo .dt{font-weight:700;color:var(--c);font-variant:small-caps;letter-spacing:.06em;white-space:nowrap}'
+'.demo .dn{flex:1;font-weight:700}'
+'.demo .dr{font-size:15px;color:var(--mute);white-space:nowrap;padding:4px 0 4px 8px}.demo .dr:hover{text-decoration:underline}'
+'.demo .stage{overflow-x:auto;text-align:center}'
+'.demo svg{width:100%;height:auto;display:inline-block;vertical-align:top;font-family:inherit}'
+'.demo svg text{pointer-events:none;font-size:17px;fill:#111}'
+'.demo svg text.b{font-weight:700}.demo svg text.m{fill:#666}.demo svg text.s{font-size:15px}.demo svg text.c{fill:var(--c);font-weight:700}.demo svg text.it{font-style:italic;fill:#666;font-size:15px}'
+'.demo svg .w{fill:none;stroke:#111;stroke-width:1.7;stroke-linejoin:round;stroke-linecap:round}'
+'.demo svg .w.off{stroke:#a2a2a2}'
+'.demo svg .w.on{stroke:var(--c);stroke-width:3.4}'
+'.demo svg .w.dash{stroke-dasharray:5 4}'
+'.demo svg .w.faint{stroke:#c9c9c9;stroke-dasharray:3 4}'
+'.demo svg .w.wv{stroke:var(--c);stroke-width:2.4;stroke-linejoin:miter;stroke-linecap:butt}'
+'.demo svg .w.wv.k{stroke:#111}'
+'.demo svg .base{stroke:#dcdcdc;stroke-width:1}'
+'.demo svg .dot{fill:#111}.demo svg .dot.on{fill:var(--c)}.demo svg .dot.off{fill:#a2a2a2}'
+'.demo svg .ah{fill:#111}.demo svg .ah.on{fill:var(--c)}.demo svg .ah.off{fill:#a2a2a2}'
+'.demo svg .box{fill:#fff;stroke:#111;stroke-width:1.7}'
+'.demo svg .box.tint{fill:var(--ct)}.demo svg .box.cur{fill:var(--ct);stroke:var(--c);stroke-width:3}.demo svg .box.soft{stroke:#bbb;stroke-width:1}.demo svg .box.none{stroke:none;fill:none}.demo svg .box.fillc{fill:var(--c);stroke:var(--c)}.demo svg .box.dashb{stroke-dasharray:5 4;stroke:#999}'
+'.demo svg .hl{fill:var(--ct);stroke:none}.demo svg .hl2{fill:#fff7d6;stroke:none}'
+'.demo svg .ring{fill:none;stroke:var(--c);stroke-width:2}'
+'.demo svg .gate{fill:#fff;stroke:#111;stroke-width:1.7}.demo svg .gate.on{stroke:var(--c);stroke-width:2.6;fill:var(--ct)}.demo svg .gate.off{stroke:#111}'
+'.demo svg .vb{fill:#fff;stroke:#111;stroke-width:1.5}.demo svg .vb.on{fill:var(--ct);stroke:var(--c);stroke-width:2.6}'
+'.demo svg .tap{cursor:pointer}.demo svg .tap:hover{stroke:var(--c)}.demo svg [data-act]:focus-visible{outline:2px solid var(--c);outline-offset:2px}'
+'.demo svg .vb.tap{stroke-dasharray:none;filter:none}'
+'.demo .ctl{display:flex;flex-wrap:wrap;gap:10px;margin:12px 0 4px;align-items:center}'
+'.demo .tb{min-height:44px;min-width:96px;border:1px solid var(--rule);padding:6px 14px;background:#fff;font-size:18px;line-height:1.2}'
+'.demo .tb:hover{background:var(--tint)}'
+'.demo .tb.on{background:var(--ct);border-color:var(--c);box-shadow:inset 0 -4px 0 var(--c)}'
+'.demo .tb.go{background:var(--c);border-color:var(--c);color:#fff}.demo .tb.go:hover{filter:brightness(.9);background:var(--c)}'
+'.demo .tb.plain{background:#fff}'
+'.demo .tb:disabled{opacity:.4;cursor:default}'
+'.demo .seg{display:inline-flex;border:1px solid var(--rule)}'
+'.demo .seg button{min-height:42px;padding:6px 14px;font-size:17px}'
+'.demo .seg button+button{border-left:1px solid var(--rule)}'
+'.demo .seg button.on{background:var(--c);color:#fff}'
+'.demo .brk{flex-basis:100%;height:0}'
+'.demo .hint{color:var(--mute);font-style:italic;font-size:16px}'
+'.demo .say{border-left:3px solid var(--c);background:var(--ct);padding:8px 12px;margin:10px 0 6px;font-size:18px;line-height:1.45}'
+'.demo .say b{color:var(--c)}'
+'.demo .goals{list-style:none;padding:0;margin:10px 0 0;font-size:17.5px}'
+'.demo .goals:before{content:"Try this";display:block;font-weight:700;font-variant:small-caps;letter-spacing:.06em;color:var(--mute)}'
+'.demo .goals li{padding:2px 0 2px 1.6em;position:relative;margin:0}'
+'.demo .goals li:before{content:"";position:absolute;left:1px;top:.42em;width:.8em;height:.8em;border:1.5px solid #888;background:#fff}'
+'.demo .goals li.ok:before{content:"✓";border:0;background:none;top:0;left:0;color:var(--ok);font-weight:700}'
+'.demo .goals li.ok{color:#555}'
+'@media (max-width:880px){.demo{margin-left:-10px;margin-right:-10px;padding:8px 10px 12px}.demo svg{min-width:var(--mw,450px)}.demo .stage{text-align:left}.demo .tb{min-width:84px}}'
+'.dlead{font-size:20px;margin:4px 0 0}'
+'.dnext{font-weight:700;color:var(--acc);border-top:1px solid var(--hair);padding-top:10px;margin-top:18px}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);

window.__demoKit={DEMOS:DEMOS,G:G,fmtH:fmtH,fmtS:fmtS,bits:bits,clone:clone,el:el};
})();
