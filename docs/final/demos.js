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
/* 2.5 Multiplexers · 2.6 Decoders */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS;

/* ---- a 4-to-1 mux body. Returns pin positions. ins at ys[], selects under it */
function muxBody(g,x,ys,sel){
  var top=ys[0]-30,bot=ys[ys.length-1]+30,w=84,sl=32,mid=(top+bot)/2,i;
  g.add('<path d="M'+x+','+top+' L'+(x+w)+','+(top+sl)+' L'+(x+w)+','+(bot-sl)+' L'+x+','+bot+' Z" class="box"/>');
  for(i=0;i<ys.length;i++)g.text(x+11,ys[i]+5,i,{cls:'t s m'});
  if(sel!=null)g.line([[x+22,ys[sel]],[x+w-8,mid]],true,{dash:1});
  function by(px){return bot-sl*(px-x)/w}
  return {out:[x+w,mid],top:top,bot:bot,by:by,x:x,w:w};
}

/* ================================================================ mux4: what a mux does */
DEMOS.mux4=function(d){
  var s=d.state({i:[0,1,1,0],s1:0,s0:0,f:0});
  d.title('A 4-to-1 multiplexer');
  d.bit('s1','S_1');d.bit('s0','S_0');d.hint('Tap a box on the left to flip that input.');
  function n(){return s.s1*2+s.s0}
  d.acts.i=function(k){k=+k;s.i[k]=s.i[k]?0:1;if(k===2&&n()===2)s.f=1};
  d.draw=function(){
    var g=d.G(560,300,'4-to-1 multiplexer'),ys=[60,115,170,225],k,sel=n();
    var m=muxBody(g,250,ys,sel);
    for(k=0;k<4;k++){
      g.text(52,ys[k]+6,'I_'+k,{cls:'t b'});
      g.val(110,ys[k],s.i[k],{act:'i:'+k,label:'input '+k});
      g.line([[129,ys[k]],[250,ys[k]]],k===sel?true:false);
    }
    g.line([m.out,[430,m.out[1]]],true);
    g.val(462,m.out[1],s.i[sel],{w:64,h:38,txt:'Y = '+s.i[sel]});
    var x1=m.x+28,x0=m.x+58;
    g.line([[x1,m.by(x1)],[x1,270]],s.s1);g.line([[x0,m.by(x0)],[x0,270]],s.s0);
    g.text(x1,290,'S_1 = '+s.s1,{cls:'t b'});g.text(x0+34,290,'S_0 = '+s.s0,{cls:'t b'});
    return g;
  };
  d.say=function(){var k=n();return 'S_1 S_0 = '+s.s1+' '+s.s0+' → number <b>'+k+'</b> → picks <b>I_'+k+'</b> → Y = I_'+k+' = <b>'+s.i[k]+'</b>'};
  d.goals([
    {t:'Make the mux pick I_3.',ok:function(){return n()===3}},
    {t:'Get Y = 1 while it picks I_0.',ok:function(){return n()===0&&s.i[0]===1}},
    {t:'Pick I_2, then flip I_2. Y copies it.',ok:function(){return s.f===1}}
  ]);
};

/* ================================================================ muxF: implement F by reading the pairs */
DEMOS.muxF=function(d){
  var s=d.state({F:[0,1,1,0,0,0,1,1],x:0,y:0,z:0,seen:{}});
  d.title('Implement F with a 4-to-1 mux');
  d.bit('x','x');d.bit('y','y');d.bit('z','z');d.hint('Tap an F in the table to change the function.');
  d.acts.F=function(k){k=+k;s.F[k]=s.F[k]?0:1;s.seen={}};
  function conn(k){var a=s.F[2*k],b=s.F[2*k+1];return a===b?String(a):(b?'z':"z'")}
  function connVal(k){var c=conn(k);return c==='0'?0:c==='1'?1:c==='z'?s.z:1-s.z}
  d.draw=function(){
    var g=d.G(560,336,'Truth table read in pairs onto a 4-to-1 mux'),i,k,row=s.x*4+s.y*2+s.z,sel=s.x*2+s.y,y0=62,rh=30;
    s.seen[row]=1;
    for(k=0;k<4;k++)g.rect(8,y0-rh/2+k*2*rh+1,300,2*rh-2,{cls:k%2?'box none':'hl'});
    g.rect(8,y0-rh/2+row*rh+2,172,rh-4,{cls:'box cur'});
    ['row','x','y','z','F'].forEach(function(h,j){g.text([26,62,92,122,160][j],36,h,{cls:j?'t b':'t s m'})});
    g.line([[8,44],[180,44]]);
    for(i=0;i<8;i++){var yy=y0+i*rh,b=K.bits(i,3);
      g.text(26,yy+6,i,{cls:'t s m'});g.text(62,yy+6,b[0]);g.text(92,yy+6,b[1]);g.text(122,yy+6,b[2]);
      g.val(160,yy,s.F[i],{w:30,h:24,act:'F:'+i,label:'F on row '+i});
    }
    var ys=[];
    for(k=0;k<4;k++){var yc=y0+k*2*rh+rh/2;ys.push(yc);
      g.text(212,yc+6,s.F[2*k]+', '+s.F[2*k+1],{cls:'t m'});
      g.text(244,yc+6,'→',{cls:'t m'});
      g.val(280,yc,k===sel?1:0,{w:44,h:32,txt:conn(k)});
    }
    g.text(212,36,'F pair',{cls:'t s m'});g.text(280,36,'connect',{cls:'t s m'});
    var m=muxBody(g,392,ys,sel);
    for(k=0;k<4;k++){g.line([[302,ys[k]],[392,ys[k]]],k===sel?true:false);g.text(350,ys[k]-7,'I_'+k,{cls:'t s'+(k===sel?' c':' m')})}
    var Y=connVal(sel);
    g.line([m.out,[500,m.out[1]]],true);g.val(524,m.out[1],Y,{w:58,h:36,txt:'Y = '+Y});
    var x1=m.x+26,x0=m.x+56;
    g.line([[x1,m.by(x1)],[x1,m.bot+8]],s.x);g.line([[x0,m.by(x0)],[x0,m.bot+8]],s.y);
    g.text(x1-4,m.bot+26,'x = '+s.x,{cls:'t b s'});g.text(x0+26,m.bot+26,'y = '+s.y,{cls:'t b s'});
    var ms=[];for(i=0;i<8;i++)if(s.F[i])ms.push(i);
    g.text(470,36,'F = Σm('+ms.join(', ')+')',{cls:'t b s'});
    return g;
  };
  d.say=function(){var sel=s.x*2+s.y,row=sel*2+s.z,c=conn(sel),Y=connVal(sel);
    return 'x y = '+s.x+' '+s.y+' → picks <b>I_'+sel+' = '+c+'</b>'+(c.charAt(0)==='z'?'. z = '+s.z:'')+' → Y = <b>'+Y+'</b>. Row '+row+' of the table says F = '+s.F[row]+' ✓'};
  d.goals([
    {t:'Go through all 8 rows with x, y, z. Y always matches F.',ok:function(){var c=0,k;for(k in s.seen)c++;return c>=8}},
    {t:'Change F to Σm(0, 3, 5, 6). Say I_0 to I_3 before you look.',ok:function(){return s.F.join('')==='10010110'}},
    {t:'Make a function that needs no z at all (only 0s and 1s on the inputs).',ok:function(){for(var k=0;k<4;k++)if(s.F[2*k]!==s.F[2*k+1])return false;return s.F.join('')!=='01100011'}}
  ]);
};

/* ================================================================ decoder: 3-to-8 decoder + OR gate */
DEMOS.decoder=function(d){
  var s=d.state({a:0,b:0,c:0,link:[0,0,0,0,0,0,0,0]});
  d.title('A 3-to-8 decoder, then an OR gate');
  d.bit('a','A');d.bit('b','B');d.bit('c','C');d.hint('Tap a circle to wire that output into the OR gate.');
  d.acts.link=function(k){k=+k;s.link[k]=s.link[k]?0:1};
  function n(){return s.a*4+s.b*2+s.c}
  function F(){return s.link[n()]}
  d.draw=function(){
    var g=d.G(560,330,'3-to-8 decoder feeding an OR gate'),i,num=n(),iy=[110,165,220],nm=['A','B','C'],v=[s.a,s.b,s.c];
    g.rect(120,24,96,290,{cls:'box'});
    g.text(158,56,'3-to-8',{cls:'t b'});g.text(158,76,'decoder',{cls:'t s m'});
    for(i=0;i<3;i++){g.text(22,iy[i]+6,nm[i],{cls:'t b'});g.val(58,iy[i],v[i]);g.line([[77,iy[i]],[120,iy[i]]],v[i]);g.text(131,iy[i]+5,nm[i],{cls:'t s m'})}
    var or=g.gate('OR',392,20,8,288,{w:104,on:F()});
    for(i=0;i<8;i++){var y=52+32*i,on=i===num,p=or.ins[i];
      g.text(205,y+5,i,{cls:'t s m'});
      g.line([[216,y],[300,y]],on);
      g.text(252,y-7,'D_'+i+' = '+(on?1:0),{cls:'t s'+(on?' c':' m')});
      if(s.link[i]){g.line([[300,y],[p[0],y]],on);g.circle(312,y,9,{cls:'box fillc tap',act:'link:'+i,label:'unwire output '+i})}
      else{g.line([[324,y],[p[0],y]],undefined,{cls:'faint'});g.circle(312,y,9,{cls:'box tap',act:'link:'+i,label:'wire output '+i+' to the OR gate'});g.text(312,y+5,'+',{cls:'t s m'})}
    }
    g.line([or.out,[510,or.out[1]]],F());
    g.val(530,or.out[1],F(),{w:52,h:36,txt:'F = '+F()});
    return g;
  };
  d.say=function(){var num=n(),ms=[],i;for(i=0;i<8;i++)if(s.link[i])ms.push(i);
    var t='A B C = '+s.a+' '+s.b+' '+s.c+' → number <b>'+num+'</b> → only <b>D_'+num+'</b> is 1. ';
    return t+(ms.length?'The OR gate collects F = Σm('+ms.join(', ')+'), so F = <b>'+F()+'</b>.':'Nothing is wired to the OR gate yet.')};
  d.goals([
    {t:'Light up D_6.',ok:function(){return n()===6}},
    {t:'Wire up F = Σm(1, 2, 4, 7). That is the sum bit of a full adder.',ok:function(){return s.link.join('')==='01101001'}},
    {t:'With that wiring, find an input that gives F = 1.',ok:function(){return s.link.join('')==='01101001'&&F()===1}}
  ]);
};
})();
/* 3 Latches and flip-flops */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS;

/* a flip-flop box with named pins. pins: {l:[[name,y,value]], r:[...]}; clk: y of the clock pin, neg: bubble */
function ffBox(g,x,y,w,h,title,o){o=o||{};
  g.rect(x,y,w,h,{cls:'box'+(o.cur?' cur':'')});
  if(title)g.text(x+w/2,y+h/2+6,title,{cls:'t s m'});
  if(o.clk!=null){var cy=o.clk;g.add('<path d="M'+x+','+(cy-7)+' L'+(x+11)+','+cy+' L'+x+','+(cy+7)+'" class="w"/>');
    if(o.neg)g.circle(x-5,cy,4.5,{cls:'box'})}
}
K.ffBox=ffBox;

/* ================================================================ SR latch from two NOR gates */
DEMOS.srlatch=function(d){
  var s=d.state({s:0,r:0,q:0,qn:1,log:[['00',0]]});
  d.title('The SR latch (two NOR gates)');
  function settle(){for(var i=0;i<6;i++){s.q=(s.r||s.qn)?0:1;s.qn=(s.s||s.q)?0:1}s.log.push([''+s.s+s.r,s.q,s.qn]);if(s.log.length>9)s.log.shift()}
  d.bit('s','S',{after:settle});d.bit('r','R',{after:settle});
  d.draw=function(){
    var g=d.G(560,300,'SR latch built from two NOR gates'),i;
    var g1=g.gate('NOR',262,36,2,56,{on:s.q}),g2=g.gate('NOR',262,160,2,56,{on:s.qn});
    g.text(40,g1.ins[0][1]+6,'R',{cls:'t b'});g.val(82,g1.ins[0][1],s.r);g.line([[101,g1.ins[0][1]],g1.ins[0]],s.r);
    g.text(40,g2.ins[1][1]+6,'S',{cls:'t b'});g.val(82,g2.ins[1][1],s.s);g.line([[101,g2.ins[1][1]],g2.ins[1]],s.s);
    var qy=g1.out[1],ny=g2.out[1];
    g.line([g1.out,[452,qy]],s.q);g.val(488,qy,s.q,{w:72,h:36,txt:'Q = '+s.q});
    g.line([g2.out,[452,ny]],s.qn);g.val(488,ny,s.qn,{w:72,h:36,txt:"Q' = "+s.qn});
    /* cross-coupling: Q feeds the bottom gate, Q' feeds the top gate */
    g.line([[404,qy],[404,qy+34],[226,ny-46],[226,g2.ins[0][1]],g2.ins[0]],s.q);g.dot(404,qy,s.q);
    g.line([[380,ny],[380,ny-34],[226,qy+46],[226,g1.ins[1][1]],g1.ins[1]],s.qn);g.dot(380,ny,s.qn);
    g.line([[20,236],[540,236]],undefined,{cls:'faint'});
    g.text(66,262,'S R',{cls:'t s m',a:'end'});g.text(66,288,'Q',{cls:'t s m',a:'end'});
    for(i=0;i<s.log.length;i++){var x=100+50*i,last=i===s.log.length-1;
      if(last)g.rect(x-22,244,44,52,{cls:'hl'});
      g.text(x,262,s.log[i][0].split('').join(' '),{cls:'t s'+(last?' b':'')});g.text(x,288,s.log[i][1],{cls:'t s b'+(s.log[i][1]?' c':'')});
      if(i)g.text(x-25,275,'→',{cls:'t s m'})}
    return g;
  };
  d.say=function(){
    if(s.s&&s.r)return "S R = 1 1 → <b>not allowed</b>. Q and Q' are both 0, but they must be opposites.";
    if(s.s)return 'S = 1 → <b>set</b>. Q is forced to <b>1</b>.';
    if(s.r)return 'R = 1 → <b>reset</b>. Q is forced to <b>0</b>.';
    return 'S R = 0 0 → <b>hold</b>. Nothing is pushing, so Q stays <b>'+s.q+'</b>. That is the memory.'};
  d.goals([
    {t:'Set the latch: make Q = 1.',ok:function(){return s.q===1&&s.qn===0}},
    {t:'Put S back to 0. Q stays 1. It remembers.',ok:function(){return s._g[0]&&!s.s&&!s.r&&s.q===1}},
    {t:'Reset it, then let go of R. Q stays 0.',ok:function(){return s._g[1]&&!s.s&&!s.r&&s.q===0}},
    {t:'Find the input that is not allowed.',ok:function(){return s.s&&s.r}}
  ]);
};

/* ================================================================ D latch against D flip-flop, with waveforms */
DEMOS.dlatchff=function(d){
  var N=16,s=d.state({d:0,c:0,l:0,f:0,why:'',t:{c:[0],d:[0],l:[0],f:[0]},g1:0,g3:0});
  d.title('D latch against D flip-flop');
  function rec(){var t=s.t;t.c.push(s.c);t.d.push(s.d);t.l.push(s.l);t.f.push(s.f);if(t.c.length>N){t.c.shift();t.d.shift();t.l.shift();t.f.shift()}
    if(s.l===1&&s.f===0)s.g1=1}
  d.bit('d','D',{after:function(){
    if(s.c){s.l=s.d;s.why='CLK = 1, so the latch is <b>open</b>: its Q follows D at once. The flip-flop waits for the falling edge.'}
    else{s.g3=1;s.why='CLK = 0: the latch is shut and the flip-flop is waiting. <b>Neither Q moves.</b>'}
    rec()}});
  d.bit('c','CLK',{after:function(was){
    if(s.c){s.l=s.d;s.why='CLK went up. The latch <b>opens</b> and copies D = '+s.d+'. The flip-flop ignores a rising edge.'}
    else{s.f=s.d;s.why='<b>Falling edge.</b> The flip-flop copies D = '+s.d+' now. The latch shuts and holds '+s.l+'.'}
    rec()}});
  d.draw=function(){
    var g=d.G(560,330,'D latch and D flip-flop with waveforms'),t=s.t,i,x0=128,sw=26,n=t.c.length;
    g.text(24,52,'D',{cls:'t b'});g.val(62,46,s.d);g.text(22,98,'CLK',{cls:'t b s'});g.val(62,92,s.c);
    ffBox(g,150,24,116,90,'');g.text(214,62,'D latch',{cls:'t b s'});g.text(214,84,s.c?'open':'shut',{cls:'t s'+(s.c?' c':' m')});
    ffBox(g,376,24,116,90,'',{clk:92,neg:1});g.text(440,62,'D flip-flop',{cls:'t b s'});g.text(440,84,'edge ↓',{cls:'t s m'});
    g.line([[81,46],[150,46]],s.d);g.line([[81,92],[150,92]],s.c);
    g.line([[110,46],[110,12],[340,12],[340,46],[376,46]],s.d);g.dot(110,46,s.d);
    g.line([[124,92],[124,128],[354,128],[354,92],[366.5,92]],s.c);g.dot(124,92,s.c);
    g.text(161,51,'D',{cls:'t s m'});g.text(161,97,'C',{cls:'t s m'});g.text(387,51,'D',{cls:'t s m'});
    g.line([[266,69],[274,69]],s.l);g.val(302,69,s.l,{w:56,h:34,txt:'Q = '+s.l});
    g.line([[492,69],[498,69]],s.f);g.val(526,69,s.f,{w:56,h:34,txt:'Q = '+s.f});
    var rows=[['CLK',t.c,158,'k'],['D',t.d,200,'k'],['Q latch',t.l,246,''],['Q flip-flop',t.f,288,'']];
    for(i=0;i<n;i++)if(t.c[i])g.rect(x0+i*sw,150,sw,166,{cls:'hl'});
    for(i=1;i<n;i++)if(t.c[i-1]&&!t.c[i]){g.line([[x0+i*sw,150],[x0+i*sw,316]],undefined,{cls:'faint'});g.text(x0+i*sw,147,'↓',{cls:'t s c'})}
    rows.forEach(function(r){g.wave(x0,r[2],sw,22,r[1],r[0],{slots:N,cls:r[3]})});
    return g;
  };
  d.say=function(){return s.why||'Flip D and CLK. Shaded = CLK is 1 (latch open). ↓ = falling edge (flip-flop samples).'};
  d.goals([
    {t:'Make the latch Q = 1 while the flip-flop Q is still 0.',ok:function(){return s.g1===1}},
    {t:'Now make the flip-flop Q = 1 too.',ok:function(){return s._g[0]&&s.l===1&&s.f===1}},
    {t:'Change D while CLK = 0. Does either Q move?',ok:function(){return s.g3===1}}
  ]);
};

/* ================================================================ D, JK, T flip-flops: set inputs, clock, watch Q */
DEMOS.ffplay=function(d){
  var s=d.state({type:'JK',d:0,j:0,k:0,t:0,q:0,hist:[0],why:'',g:{}});
  d.title('D, JK and T flip-flops');
  d.pick('type',[['D','D'],['JK','JK'],['T','T']],function(){s.why=''});
  var bD=d.bit('d','D',{after:wait}),bJ=d.bit('j','J',{after:wait}),bK=d.bit('k','K',{after:wait}),bT=d.bit('t','T',{after:wait});
  function wait(){s.why='Inputs changed. <b>Q waits</b> for the clock edge.'}
  var TAB={D:[['0','0','copy D'],['1','1','copy D']],JK:[['0 0','Q','hold'],['0 1','0','reset'],['1 0','1','set'],['1 1',"Q'",'toggle']],T:[['0','Q','hold'],['1',"Q'",'toggle']]};
  function row(){return s.type==='D'?s.d:s.type==='T'?s.t:s.j*2+s.k}
  d.btn('Clock edge',function(){var was=s.q,r=row(),nm=TAB[s.type][r][2];
    if(s.type==='D')s.q=s.d;else if(s.type==='T')s.q=s.t?1-s.q:s.q;else s.q=s.j&&s.k?1-s.q:s.j?1:s.k?0:s.q;
    s.hist.push(s.q);if(s.hist.length>12)s.hist.shift();
    s.why=(s.type==='D'?'D = '+s.d:s.type==='T'?'T = '+s.t:'J K = '+s.j+' '+s.k)+' → <b>'+nm+'</b>. Q went '+was+' → <b>'+s.q+'</b>.';
    if(s.type==='JK'&&r===2)s.g.set=1;if(s.type==='JK'&&r===3)s.g.tog=1;if(s.type==='T'&&r===0)s.g.hold=1;if(s.type==='D'&&s.d===0)s.g.d0=1});
  d.draw=function(){
    bD.style.display=s.type==='D'?'':'none';bT.style.display=s.type==='T'?'':'none';bJ.style.display=bK.style.display=s.type==='JK'?'':'none';
    var g=d.G(560,250,s.type+' flip-flop and its characteristic table'),i,tab=TAB[s.type],r=row();
    ffBox(g,120,30,110,140,'',{clk:100});
    g.text(175,106,s.type,{cls:'t b'});g.text(92,106,'CLK',{cls:'t s m',a:'end'});g.line([[96,100],[120,100]]);
    var ins=s.type==='JK'?[['J',58,s.j],['K',142,s.k]]:s.type==='D'?[['D',58,s.d]]:[['T',58,s.t]];
    ins.forEach(function(p){g.val(60,p[1],p[2]);g.line([[79,p[1]],[120,p[1]]],p[2]);g.text(132,p[1]+6,p[0],{cls:'t s'})});
    g.text(218,64,'Q',{cls:'t s',a:'end'});g.line([[230,58],[250,58]],s.q);g.val(280,58,s.q,{w:60,h:34,txt:'Q = '+s.q});
    g.text(218,148,"Q'",{cls:'t s',a:'end'});g.line([[230,142],[250,142]],1-s.q);g.val(280,142,1-s.q,{w:60,h:34,txt:"Q' = "+(1-s.q)});
    var tx=350,ty=44;
    g.text(tx+24,ty,s.type==='JK'?'J K':s.type,{cls:'t b'});g.text(tx+90,ty,'Q^+',{cls:'t b'});g.line([[tx-6,ty+9],[tx+200,ty+9]]);
    for(i=0;i<tab.length;i++){var yy=ty+34+30*i;
      if(i===r)g.rect(tx-6,yy-21,206,30,{cls:'box cur'});
      g.text(tx+24,yy,tab[i][0]);g.text(tx+90,yy,tab[i][1],{cls:'t b'});g.text(tx+152,yy,tab[i][2],{cls:'t s'+(i===r?' c':' m')})}
    g.text(20,222,'Q after each edge:',{cls:'t s m',a:'start'});
    for(i=0;i<s.hist.length;i++){g.text(178+30*i,222,s.hist[i],{cls:'t b'+(s.hist[i]?' c':'')});if(i)g.text(163+30*i,222,'→',{cls:'t s m'})}
    return g;
  };
  d.say=function(){return s.why||'Set the inputs, then press <b>Clock edge</b>. Q only changes at the edge.'};
  d.goals([
    {t:'JK: set Q with J K = 1 0, then clock.',ok:function(){return s.g.set}},
    {t:'JK: make Q toggle with J K = 1 1.',ok:function(){return s.g.tog}},
    {t:'T: clock it with T = 0. Q holds.',ok:function(){return s.g.hold}},
    {t:'D: make Q = 0.',ok:function(){return s.g.d0}}
  ]);
};

/* ================================================================ excitation table: the same facts backwards */
DEMOS.excite=function(d){
  var s=d.state({q:0,w:1,j:0,k:0,xf:0});
  d.title('Excitation table: which inputs give the change you want?');
  d.bit('q','Q now');d.bit('w','Q wanted');d.brk();d.hint('Test it on a JK flip-flop:');
  d.bit('j','J',{after:function(){if(s.q===1&&nextq()===s.w)s.xf=1}});
  d.bit('k','K',{after:function(){if(s.q===0&&nextq()===s.w)s.xf=1}});
  var ROWS=[['0 → 0','0 x','0','0'],['0 → 1','1 x','1','1'],['1 → 0','x 1','0','1'],['1 → 1','x 0','1','0']];
  function nextq(){return s.j&&s.k?1-s.q:s.j?1:s.k?0:s.q}
  d.draw=function(){
    var g=d.G(560,236,'Excitation table with the wanted change highlighted'),i,r=s.q*2+s.w,tx=26,ty=44,nq=nextq(),ok=nq===s.w;
    ['Q → Q^+','J K','D','T'].forEach(function(h,j){g.text(tx+[50,150,222,274][j],ty,h,{cls:'t b'})});
    g.line([[tx,ty+9],[tx+300,ty+9]]);
    for(i=0;i<4;i++){var yy=ty+36+32*i;
      if(i===r)g.rect(tx,yy-22,300,32,{cls:'box cur'});
      ROWS[i].forEach(function(c,j){g.text(tx+[50,150,222,274][j],yy,c,{cls:'t'+(i===r?' b':'')})})}
    ffBox(g,410,50,96,120,'',{clk:110});g.text(458,116,'JK',{cls:'t b'});g.text(458,138,'Q = '+s.q,{cls:'t s'});
    g.val(366,74,s.j,{w:34,h:30});g.line([[383,74],[410,74]],s.j);g.text(421,80,'J',{cls:'t s'});
    g.val(366,146,s.k,{w:34,h:30});g.line([[383,146],[410,146]],s.k);g.text(421,152,'K',{cls:'t s'});
    g.text(458,198,'next Q = '+nq,{cls:'t b'+(ok?' c':'')});g.text(458,222,ok?'✓ what you wanted':'✗ you wanted '+s.w,{cls:'t s'+(ok?' c':' m')});
    return g;
  };
  d.say=function(){var r=s.q*2+s.w;
    return (s.q?"Q is 1, so only <b>K</b> matters. K = the opposite of the Q you want. J = x.":'Q is 0, so only <b>J</b> matters. J = the Q you want. K = x.')
      +'<br>J K = <b>'+ROWS[r][1]+'</b> · D = <b>'+ROWS[r][2]+'</b> · T = <b>'+ROWS[r][3]+'</b>'};
  d.goals([
    {t:'Pick Q: 1 → 0. Set J and K so the next Q is right.',ok:function(){return s.q===1&&s.w===0&&nextq()===0}},
    {t:'Now flip the x input. The next Q stays right.',ok:function(){return s.xf===1}},
    {t:'Find the change where D = 1 but T = 0.',ok:function(){return s.q===1&&s.w===1}}
  ]);
};
})();
/* 4 Clocked circuits: state diagrams you can step through */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS;
function r1(n){return Math.round(n*10)/10}

/* sum of products with names like A, x, Q1, y2 and ' for NOT.  sop("Q1'Q0X + Q1X", {Q1:0,Q0:1,X:1}) */
K.sop=function(expr,env){
  expr=String(expr).replace(/\s/g,'');if(expr==='1')return 1;if(expr==='0')return 0;
  return expr.split('+').some(function(term){var re=/([A-Za-z][0-9]?)('?)/g,m,ok=true,any=false;
    while((m=re.exec(term))){any=true;if(!(m[1] in env))throw new Error('unknown variable '+m[1]+' in '+expr);if(m[2]?env[m[1]]:!env[m[1]])ok=false}
    return any&&ok})?1:0};
/* Q1 → Q_1 for display */
K.sub=function(s){return String(s).replace(/([A-Za-z])([0-9])/g,'$1_$2')};

/* ---- state-diagram pieces (same geometry as the static figures) */
function head(g,x,y,a,on){var L=9;
  g.add('<polygon points="'+r1(x)+','+r1(y)+' '+r1(x-L*Math.cos(a-0.45))+','+r1(y-L*Math.sin(a-0.45))+' '+r1(x-L*Math.cos(a+0.45))+','+r1(y-L*Math.sin(a+0.45))+'" class="ah'+(on?' on':'')+'"/>')}
function edge(g,a,b,label,o){o=o||{};var r=o.r||28,bend=o.bend||0,lpos=o.lpos==null?0.5:o.lpos,loff=o.loff||13;
  var dx=b[0]-a[0],dy=b[1]-a[1],d=Math.sqrt(dx*dx+dy*dy),nx=dy/d,ny=-dx/d;
  var cx=(a[0]+b[0])/2+nx*bend,cy=(a[1]+b[1])/2+ny*bend,a1=Math.atan2(cy-a[1],cx-a[0]),a2=Math.atan2(b[1]-cy,b[0]-cx);
  var sx=a[0]+r*Math.cos(a1),sy=a[1]+r*Math.sin(a1),ex=b[0]-(r+2)*Math.cos(a2),ey=b[1]-(r+2)*Math.sin(a2);
  g.path('M'+r1(sx)+','+r1(sy)+' Q'+r1(cx)+','+r1(cy)+' '+r1(ex)+','+r1(ey),o.on?true:undefined);head(g,ex,ey,a2,o.on);
  var t=lpos,px=(1-t)*(1-t)*sx+2*t*(1-t)*cx+t*t*ex,py=(1-t)*(1-t)*sy+2*t*(1-t)*cy+t*t*ey,sg=bend>=0?1:-1;
  var off=loff+Math.abs(nx)*String(label).length*4.6;
  g.text(px+nx*off*sg,py+ny*loff*sg+5,label,{cls:'t s b'+(o.on?' c':'')})}
function loop(g,c,label,side,o){o=o||{};var r=o.r||28,x=c[0],y=c[1];
  /* side: top / bottom / left / right, or an angle in degrees (0 = right, -90 = up) */
  var deg=typeof side==='number'?side:{top:-90,bottom:90,left:180,right:0}[side||'top'],th=deg*Math.PI/180,R=r+54;
  var sx=x+r*Math.cos(th-0.5),sy=y+r*Math.sin(th-0.5),ex=x+(r+2)*Math.cos(th+0.5),ey=y+(r+2)*Math.sin(th+0.5);
  var c1x=x+R*Math.cos(th-0.7),c1y=y+R*Math.sin(th-0.7),c2x=x+R*Math.cos(th+0.7),c2y=y+R*Math.sin(th+0.7);
  g.path('M'+r1(sx)+','+r1(sy)+' C'+r1(c1x)+','+r1(c1y)+' '+r1(c2x)+','+r1(c2y)+' '+r1(ex)+','+r1(ey),o.on?true:undefined);
  head(g,ex,ey,Math.atan2(ey-c2y,ex-c2x),o.on);
  var lx=x+(r+44+Math.abs(Math.cos(th))*label.length*4)*Math.cos(th),ly=y+(r+44)*Math.sin(th)+5+(Math.sin(th)>0.5?6:0);
  g.text(lx,ly,label,{cls:'t s b'+(o.on?' c':'')})}
function node(g,c,label,sub,o){o=o||{};var r=o.r||28;
  g.circle(c[0],c[1],r,{cls:'box'+(o.cur?' cur':'')});
  g.text(c[0],c[1]+(sub?0:6),label,{cls:'t b'});if(sub)g.text(c[0],c[1]+17,sub,{cls:'t s m',size:13})}
/* draw a whole machine. M.nodes {id:[x,y,label,sub]}, M.edges [{f,t,x,l,bend|side,...}]. cur = state id, last = edge index */
function drawFsm(g,M,cur,last){var i,e,r=M.r||28;
  for(i=0;i<M.edges.length;i++){e=M.edges[i];var on=i===last;
    if(e.f===e.t)loop(g,M.nodes[e.f],e.l,e.side,{r:r,on:on});
    else edge(g,M.nodes[e.f],M.nodes[e.t],e.l,{r:r,bend:e.bend,lpos:e.lpos,loff:e.loff,on:on})}
  for(var id in M.nodes){var n=M.nodes[id];node(g,n,n[2]||id,n[3],{r:r,cur:id===cur})}}
function findEdge(M,st,x){for(var i=0;i<M.edges.length;i++)if(M.edges[i].f===st&&String(M.edges[i].x).indexOf(String(x))>=0)return i;return -1}
K.fsm={draw:drawFsm,find:findEdge};

/* ================================================================ sequence detectors: send bits, watch the state move */
var MACH={
  mealy1001:{title:'Mealy detector for 1001',out:'Z',moore:false,start:'A',r:28,h:216,
    note:{A:'nothing useful yet',B:'have 1',C:'have 10',D:'have 100'},
    nodes:{A:[70,128,'A','–'],B:[210,128,'B','1'],C:[350,128,'C','10'],D:[490,128,'D','100']},
    edges:[{f:'A',t:'B',x:1,z:0,l:'1/0'},{f:'B',t:'C',x:0,z:0,l:'0/0'},{f:'C',t:'D',x:0,z:0,l:'0/0'},
      {f:'D',t:'B',x:1,z:1,l:'1/1',bend:-86},{f:'C',t:'B',x:1,z:0,l:'1/0',bend:44,loff:14},{f:'D',t:'A',x:0,z:0,l:'0/0',bend:128},
      {f:'A',t:'A',x:0,z:0,l:'0/0',side:'top'},{f:'B',t:'B',x:1,z:0,l:'1/0',side:'top'}],
    goals:function(s){return [
      {t:'Send 1, 0, 0, 1. Z turns 1 on the last bit.',ok:function(){return s.xs.slice(-4).join('')==='1001'&&s.zs[s.zs.length-1]===1}},
      {t:'Get Z = 1 twice using only 7 bits. The two patterns share a 1.',ok:function(){return s.xs.slice(-7).join('')==='1001001'}},
      {t:'Get to C, then send 1. It falls back to B, not A. Why?',ok:function(){return s.flag.CB}}]}},
  moore1001:{title:'Moore detector for 1001',out:'Y',moore:true,start:'A',r:30,h:250,w:680,
    note:{A:'nothing useful yet',B:'have 1',C:'have 10',D:'have 100',E:'just saw 1001'},
    nodes:{A:[60,150,'A/0'],B:[200,150,'B/0'],C:[340,150,'C/0'],D:[480,150,'D/0'],E:[620,150,'E/1']},
    edges:[{f:'A',t:'B',x:1,l:'1'},{f:'B',t:'C',x:0,l:'0'},{f:'C',t:'D',x:0,l:'0'},{f:'D',t:'E',x:1,l:'1'},
      {f:'A',t:'A',x:0,l:'0',side:'top'},{f:'B',t:'B',x:1,l:'1',side:-115},
      {f:'C',t:'B',x:1,l:'1',bend:40,loff:14},{f:'D',t:'A',x:0,l:'0',bend:118},{f:'E',t:'C',x:0,l:'0',bend:-62},{f:'E',t:'B',x:1,l:'1',bend:-150}],
    outOf:{A:0,B:0,C:0,D:0,E:1},
    goals:function(s){return [
      {t:'Send 1, 0, 0, 1. You land in E, and Y = 1 there.',ok:function(){return s.st==='E'}},
      {t:'From E send 0, 0, 1. Back in E after only 3 more bits.',ok:function(){return s.st==='E'&&s.xs.slice(-7).join('')==='1001001'}},
      {t:'Count the states: Mealy needed 4. How many here, and why one more?',ok:function(){return s.xs.length>=8}}]}}
};
DEMOS.fsm=function(d){
  var M=MACH[d.cfg.m],s=d.state({st:M.start,last:-1,xs:[],zs:[],why:'',flag:{}});
  d.title(M.title);
  function send(x){var i=findEdge(M,s.st,x),e=M.edges[i],from=s.st,z=M.moore?M.outOf[e.t]:e.z;
    s.flag[from+e.t]=1;s.st=e.t;s.last=i;s.xs.push(x);s.zs.push(z);if(s.xs.length>15){s.xs.shift();s.zs.shift()}
    s.why='In <b>'+from+'</b> ('+M.note[from]+'). X = '+x+' → go to <b>'+e.t+'</b> ('+M.note[e.t]+'). '+M.out+' = <b>'+z+'</b>.'+(z?' Pattern found.':'')}
  d.btn('Send 0',function(){send(0)});d.btn('Send 1',function(){send(1)});
  d.hint(M.moore?'Label on an arrow = input. Output is inside the circle.':'Label on an arrow = input / output.');
  d.draw=function(){
    var W=M.w||560,g=d.G(W,M.h+74,M.title),i,ty=M.h+22,x0=W/2-180;
    drawFsm(g,M,s.st,s.last);
    g.text(x0-26,ty+6,'X in',{cls:'t s m',a:'end'});g.text(x0-26,ty+34,M.out+' out',{cls:'t s m',a:'end'});
    for(i=0;i<15;i++){var x=x0+30*i;g.rect(x-13,ty-12,26,24,{cls:'box soft'});g.rect(x-13,ty+16,26,24,{cls:'box soft'+(s.zs[i]?' tint':'')});
      if(i<s.xs.length){g.text(x,ty+6,s.xs[i],{cls:'t s'});g.text(x,ty+34,s.zs[i],{cls:'t s b'+(s.zs[i]?' c':'')})}}
    return g;
  };
  d.say=function(){return s.why||'You start in <b>'+M.start+'</b>. Press Send 0 or Send 1. Each press is one clock edge.'};
  d.goals(M.goals(s));
};

/* ================================================================ analysis: equations, state table and diagram in step */
var CIRC={
  an2:{title:'Analysing a clocked circuit',ff:['A','B'],inp:'x',out:'y',r:26,
    eq:[['D_A','Ax + Bx','Ax + Bx'],['D_B',"A'x","A'x"],['y',"(A + B)x'","Ax' + Bx'"]],
    nodes:{'00':[322,84,'00'],'01':[500,84,'01'],'11':[500,244,'11'],'10':[322,244,'10']},
    edges:[{f:'00',t:'01',x:1,bend:22},{f:'01',t:'00',x:0,bend:22},{f:'01',t:'11',x:1},{f:'11',t:'00',x:0},{f:'11',t:'10',x:1},{f:'10',t:'00',x:0},
      {f:'00',t:'00',x:0,side:'top'},{f:'10',t:'10',x:1,side:'bottom'}],
    start:'00',
    goals:function(s,c){return [
      {t:'Start in 00. Keep x = 1 and clock until the state stops changing.',ok:function(){return s.flag['10>10']}},
      {t:'Now set x = 0. Before you clock, y is already 1 (Mealy output).',ok:function(){return s.x===0&&c.out()===1}},
      {t:'Clock once. Every state goes back to 00 when x = 0.',ok:function(){return s.st==='00'&&s.x===0}}]}},
  ones3:{title:'One machine, three ways: diagram, table, equations',ff:['Q1','Q0'],inp:'X',out:'Z',r:26,
    names:{'00':'A','01':'B','10':'C'},
    eq:[['D_1','Q_0X + Q_1X','Q0X + Q1X'],['D_0',"Q_1'Q_0'X","Q1'Q0'X"],['Z','Q_1X','Q1X']],
    nodes:{'00':[322,140,'A','00'],'01':[426,140,'B','01'],'10':[526,140,'C','10']},
    edges:[{f:'00',t:'01',x:1,bend:18},{f:'01',t:'10',x:1},{f:'01',t:'00',x:0,bend:18},{f:'10',t:'00',x:0,bend:150},
      {f:'00',t:'00',x:0,side:'top'},{f:'10',t:'10',x:1,side:'top'}],
    start:'00',
    goals:function(s,c){return [
      {t:'Keep X = 1 and clock twice. Z turns 1 as the third 1 arrives.',ok:function(){return s.st==='10'&&s.x===1}},
      {t:'Clock again with X = 1. It stays in C, so Z stays 1.',ok:function(){return s.flag['10>10']}},
      {t:'Set X = 0 and clock. One 0 sends it back to A.',ok:function(){return s.st==='00'&&s.x===0}}]}}
};
DEMOS.analyse=function(d){
  var C=CIRC[d.cfg.m],s=d.state({st:C.start,x:0,last:-1,flag:{}}),nf=C.ff.length;
  d.title(C.title);
  function env(st,x){var e={},i;for(i=0;i<nf;i++)e[C.ff[i]]=+st.charAt(i);e[C.inp]=x;return e}
  function next(st,x){var e=env(st,x),n='',i;for(i=0;i<nf;i++)n+=K.sop(C.eq[i][2],e);return n}
  function out(st,x){return K.sop(C.eq[nf][2],env(st,x))}
  var api={out:function(){return out(s.st,s.x)}};
  /* label every edge from the equations, so the drawing can never disagree with them */
  C.edges.forEach(function(e){e.l=e.x+'/'+out(e.f,e.x);if(next(e.f,e.x)!==e.t)throw new Error('edge '+e.f+' '+e.x+' should go to '+next(e.f,e.x))});
  d.bit('x',C.inp);
  d.btn('Clock edge',function(){var n=next(s.st,s.x);s.flag[s.st+'>'+n]=1;s.last=findEdge(C,s.st,s.x);s.st=n});
  var states=[];for(var id in C.nodes)states.push(id);states.sort();
  d.draw=function(){
    var g=d.G(560,330,C.title),i,e=env(s.st,s.x),ty=118,rh=24,row=0;
    for(i=0;i<C.eq.length;i++){var v=K.sop(C.eq[i][2],e);
      g.text(14,30+26*i,C.eq[i][0]+' = '+C.eq[i][1],{a:'start',cls:'t'});g.text(196,30+26*i,'= '+v,{a:'start',cls:'t b'+(v?' c':'')})}
    var cols=[40,92,150,206],hd=[C.ff.map(K.sub).join(' '),C.inp,'next',C.out];
    hd.forEach(function(h,j){g.text(cols[j],ty,h,{cls:'t s b'})});g.line([[10,ty+8],[236,ty+8]]);
    states.forEach(function(st){[0,1].forEach(function(x){var yy=ty+30+rh*row,cur=st===s.st&&x===s.x;
      if(cur)g.rect(10,yy-18,226,rh,{cls:'box cur'});
      g.text(cols[0],yy,(C.names?C.names[st]+' = ':'')+st.split('').join(' '),{cls:'t s'});g.text(cols[1],yy,x,{cls:'t s'});
      g.text(cols[2],yy,next(st,x).split('').join(' '),{cls:'t s'+(cur?' b':'')});g.text(cols[3],yy,out(st,x),{cls:'t s'+(cur?' b':'')});row++})});
    drawFsm(g,C,s.st,s.last);
    return g;
  };
  d.say=function(){var n=next(s.st,s.x),nm=C.names?C.names:null;
    return 'State <b>'+(nm?nm[s.st]+' ('+s.st+')':s.st)+'</b>, '+C.inp+' = '+s.x+'. The equations give next state <b>'+(nm&&nm[n]?nm[n]+' ('+n+')':n)+'</b> and '+C.out+' = <b>'+out(s.st,s.x)+'</b>. That is the highlighted table row.'};
  d.goals(C.goals(s,api));
};

/* ================================================================ state table row → flip-flop inputs (excitation) */
var TABS={
  det:{title:'From the state table to the flip-flop inputs',ff:['Q_1','Q_0'],inp:'X',out:'Z',
    rows:[['00',0,'00',0],['00',1,'01',0],['01',0,'10',0],['01',1,'01',0],['10',0,'11',0],['10',1,'01',0],['11',0,'00',0],['11',1,'01',1]],
    kinds:['JK','D','T'],note:'Mealy 1001 detector · A = 00, B = 01, C = 10, D = 11'},
  cnt:{title:'Counter state table → J and K',ff:['A','B','C'],inp:null,out:null,
    rows:[['000',null,'001'],['001',null,'010'],['010',null,'011'],['011',null,'100'],['100',null,'000'],['101',null,null],['110',null,null],['111',null,null]],
    kinds:['JK'],note:'Counts 000 → 001 → 010 → 011 → 100 → 000. The last three states are unused.'}
};
var JKX={'00':'0 x','01':'1 x','10':'x 1','11':'x 0'};
function need(kind,a,b){if(b==null)return kind==='JK'?'x x':'x';return kind==='JK'?JKX[a+b]:kind==='D'?b:String(a===b?0:1)}
DEMOS.excrow=function(d){
  var T=TABS[d.cfg.m],s=d.state({kind:T.kinds[0],shown:{},sel:-1}),nf=T.ff.length;
  d.title(T.title);
  if(T.kinds.length>1)d.pick('kind',T.kinds.map(function(k){return [k,k+' flip-flops']}),function(){s.shown={};s.sel=-1});
  d.btn('Show all',function(){for(var i=0;i<T.rows.length;i++)s.shown[i]=1},'plain');
  d.btn('Hide all',function(){s.shown={};s.sel=-1},'plain');
  d.hint('Say the inputs for a row, then tap the row to check.');
  d.acts.row=function(i){i=+i;s.shown[i]=1;s.sel=i};
  d.draw=function(){
    var n=T.rows.length,rh=30,ty=40,g=d.G(560,ty+22+rh*n+26,T.title),i,j;
    var c0=T.inp?[58,116,176,228]:[70,170],fx=T.inp?290:250,fw=T.inp?(540-290)/nf:(540-250)/nf;
    g.text(c0[0],ty,T.ff.join(' '),{cls:'t s b'});
    if(T.inp){g.text(c0[1],ty,T.inp,{cls:'t s b'});g.text(c0[2],ty,'next',{cls:'t s b'});g.text(c0[3],ty,T.out,{cls:'t s b'})}else g.text(c0[1],ty,'next',{cls:'t s b'});
    for(j=0;j<nf;j++){var nm=T.ff[j].replace('Q_','_').replace(/^([A-C])$/,'_$1');
      g.text(fx+fw*j+fw/2,ty,s.kind==='JK'?'J'+nm+' K'+nm:s.kind+nm,{cls:'t s b c'})}
    g.line([[10,ty+9],[550,ty+9]]);g.line([[fx-8,ty-16],[fx-8,ty+14+rh*n]],undefined,{cls:'faint'});
    for(i=0;i<n;i++){var r=T.rows[i],yy=ty+32+rh*i,sh=s.shown[i];
      g.rect(10,yy-21,540,rh,{cls:(i===s.sel?'box cur':'box none')+' tap',act:'row:'+i,label:'row '+r[0]});
      g.text(c0[0],yy,r[0].split('').join(' '),{cls:'t s'});
      if(T.inp){g.text(c0[1],yy,r[1],{cls:'t s'});g.text(c0[2],yy,r[2].split('').join(' '),{cls:'t s'});g.text(c0[3],yy,r[3],{cls:'t s'})}
      else g.text(c0[1],yy,r[2]?r[2].split('').join(' '):'unused',{cls:'t s'+(r[2]?'':' m')});
      for(j=0;j<nf;j++)g.text(fx+fw*j+fw/2,yy,sh?need(s.kind,r[0].charAt(j),r[2]?r[2].charAt(j):null):'?',{cls:'t s'+(sh?' b':' m')});
    }
    g.text(280,ty+32+rh*n+8,T.note,{cls:'it'});
    return g;
  };
  d.say=function(){if(s.sel<0)return 'For each flip-flop compare its bit <b>now</b> with its bit <b>next</b>. The excitation table turns that change into inputs.';
    var r=T.rows[s.sel],p=[],j;
    if(!r[2])return 'State '+r[0]+' is never used, so we do not care what happens: every input is <b>x</b>. The x’s make the K-map groups bigger.';
    for(j=0;j<nf;j++){var a=r[0].charAt(j),b=r[2].charAt(j),nm=T.ff[j];
      p.push(nm+': '+a+' → '+b+' so '+(s.kind==='JK'?'J K':s.kind)+' = <b>'+need(s.kind,a,b)+'</b>')}
    return p.join(' · ')};
  d.goals(T.inp?[
    {t:'Check all 8 rows, one at a time.',ok:function(){var c=0,k;for(k in s.shown)c++;return s.kind==='JK'&&c>=8&&s.sel>=0}},
    {t:'Switch to D flip-flops and check a row. What is D always equal to?',ok:function(){return s.kind==='D'&&s.sel>=0}},
    {t:'Switch to T flip-flops. T = 1 only where the bit changes.',ok:function(){return s.kind==='T'&&s.sel>=0}}
  ]:[
    {t:'Check the 5 counting rows, one at a time.',ok:function(){for(var i=0;i<5;i++)if(!s.shown[i])return false;return true}},
    {t:'Tap an unused state. Why is everything x?',ok:function(){return s.sel>=5}}
  ]);
};
})();
/* 5 Counters */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS,ffBox=K.ffBox;

/* ================================================================ a finished synchronous counter, running */
DEMOS.counter=function(d){
  var EQ={A:['BC','1'],B:['C','C'],C:["A'",'1']},N=['A','B','C'];
  var s=d.state({q:'000',hist:['000'],why:'',n:0,flag:{}});
  d.title('The mod-5 counter, running');
  function env(){return {A:+s.q.charAt(0),B:+s.q.charAt(1),C:+s.q.charAt(2)}}
  function act(j,k){return j&&k?'toggle':j?'set':k?'reset':'hold'}
  function jump(v){s.q=v;s.hist=[v];s.n=0;s.why='Started in <b>'+v+'</b>, a state the count never uses. Clock it and see where it goes.';s.from=v}
  d.btn('Clock edge',function(){var e=env(),nx='',p=[],was=s.q;
    N.forEach(function(n){var j=K.sop(EQ[n][0],e),k=K.sop(EQ[n][1],e),q=e[n],nq=j&&k?1-q:j?1:k?0:q;nx+=nq;p.push(n+': J K = '+j+' '+k+' → '+act(j,k))});
    s.q=nx;s.hist.push(nx);if(s.hist.length>9)s.hist.shift();s.n++;
    if(nx==='000'&&was==='100')s.flag.round=1;
    if(s.from){s.flag[s.from]=1;s.why='From '+was+' it went to <b>'+nx+'</b>'+(parseInt(nx,2)<5?', which is back in the count ✓':'')+'. '+p.join(' · ');s.from=null}
    else s.why=p.join(' · ')+' → <b>'+nx+'</b>'});
  d.brk();d.hint('Start in an unused state:');
  ['101','110','111'].forEach(function(v){d.btn(v,function(){jump(v)},'plain')});
  function cx3(){return 20+180*2+80}
  d.draw=function(){
    var g=d.G(560,270,'Three JK flip-flops wired as a mod-5 counter'),e=env(),i;
    N.forEach(function(n,i){var x=20+180*i,q=e[n],j=K.sop(EQ[n][0],e),k=K.sop(EQ[n][1],e),cx=x+80;
      g.rect(x,26,160,122,{cls:'box'+(q?' cur':'')});
      g.text(cx,56,n+' = '+q,{cls:'t b'+(q?' c':''),size:20});
      g.text(cx,90,'J_'+n+' = '+EQ[n][0]+(EQ[n][0]==='1'?'':' = '+j),{cls:'t s'+(j?' b':'')});
      g.text(cx,116,'K_'+n+' = '+EQ[n][1]+(EQ[n][1]==='1'?'':' = '+k),{cls:'t s'+(k?' b':'')});
      g.add('<path d="M'+(cx-7)+',148 L'+cx+',137 L'+(cx+7)+',148" class="w"/>');
      g.line([[cx,148],[cx,172]]);g.dot(cx,172)});
    g.line([[20,172],[cx3(),172]]);g.text(20,194,'CLK: the same clock goes to all three',{a:'start',cls:'it'});
    g.text(20,236,'states so far:',{a:'start',cls:'t s m'});
    for(i=0;i<s.hist.length;i++){var unused=parseInt(s.hist[i],2)>4,last=i===s.hist.length-1;
      g.text(150+46*i,236,s.hist[i],{cls:'t s'+(last?' b c':unused?' m':'')});if(i)g.text(127+46*i,236,'→',{cls:'t s m'})}
    g.text(20,260,'count = 000 → 001 → 010 → 011 → 100 → back to 000',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){return s.why||'Every J and K is worked out from the state <b>now</b>. Predict the next state, then press Clock edge.'};
  d.goals([
    {t:'Clock it all the way round, from 000 back to 000.',ok:function(){return s.flag.round}},
    {t:'Start in 101 and clock once. Is it back in the count?',ok:function(){return s.flag['101']}},
    {t:'Check 110 and 111 the same way.',ok:function(){return s.flag['110']&&s.flag['111']}}
  ]);
};

/* ================================================================ ripple counter with waveforms */
DEMOS.ripple=function(d){
  var MAXP=14,s=d.state({mode:'up',q:[0,0,0],n:0,why:'',t:{c:[0],q0:[0],q1:[0],q2:[0]},flag:{}});
  d.title('3-bit ripple counter');
  function val(){return s.q[2]*4+s.q[1]*2+s.q[0]}
  function push(c){var t=s.t;t.c.push(c);t.q0.push(s.q[0]);t.q1.push(s.q[1]);t.q2.push(s.q[2]);
    if(t.c.length>2*MAXP+1){t.c.splice(0,2);t.q0.splice(0,2);t.q1.splice(0,2);t.q2.splice(0,2)}}
  d.pick('mode',[['up','Clock from Q (up)'],['down',"Clock from Q' (down)"]],function(){s.why=''});
  d.btn('Clock pulse',function(){var p=[],i,up=s.mode==='up',cause='CLK fell';
    push(1);
    for(i=0;i<3;i++){var was=s.q[i];s.q[i]=1-was;
      p.push(cause+' → Q_'+i+' toggles to '+s.q[i]);
      if(i===2)break;
      /* the next stage is clocked by Q (up) or Q' (down), and needs a falling edge on it */
      var fell=up?was===1:was===0;
      if(fell)cause=up?'Q_'+i+' fell':'Q_'+i+" rose, so Q_"+i+"' fell";
      else{p.push((up?'Q_'+i+' rose':'Q_'+i+" fell, so Q_"+i+"' rose")+': no falling edge for the next stage, so it stops there');break}}
    push(0);s.n++;var v=val();
    if(up&&v===0&&s.n>=8)s.flag.wrap=1;if(!up&&v===5)s.flag.five=1;
    s.why=p.join('. ')+'. Count = <b>'+s.q[2]+s.q[1]+s.q[0]+' = '+v+'</b>'});
  d.draw=function(){
    var g=d.G(560,350,'Ripple counter and its waveforms'),i,up=s.mode==='up',t=s.t,x0=96,hw=15;
    g.text(34,104,'CLK',{cls:'t b s'});
    for(i=0;i<3;i++){var x=96+160*i,q=s.q[i];
      ffBox(g,x,40,92,84,'',{clk:98,neg:1});
      g.text(x+12,66,'T = 1',{a:'start',cls:'t s m'});g.text(x+84,66,'Q',{a:'end',cls:'t s'});g.text(x+84,104,"Q'",{a:'end',cls:'t s'});
      g.text(x+46,28,'Q_'+i+' = '+q,{cls:'t b'+(q?' c':'')});
      if(i<2){var nx=x+160-9.5;
        if(up)g.line([[x+92,60],[x+118,60],[x+118,98],[nx,98]],q);
        else g.line([[x+92,98],[nx,98]],1-q)}
    }
    g.line([[56,98],[86.5,98]]);
    g.text(548,150,'Q_2 Q_1 Q_0 = '+s.q[2]+' '+s.q[1]+' '+s.q[0]+' = '+val(),{a:'end',cls:'t b'});
    g.text(14,150,(up?'up':'down')+' counter · pulses so far: '+s.n,{a:'start',cls:'it'});
    [['CLK',t.c,'k'],['Q_0',t.q0,''],['Q_1',t.q1,''],['Q_2',t.q2,'']].forEach(function(r,j){g.wave(x0,176+42*j,hw,24,r[1],r[0],{slots:2*MAXP+1,cls:r[2]})});
    return g;
  };
  d.say=function(){return s.why||'Each flip-flop toggles on a <b>falling edge</b> of its own clock. Only the first one gets CLK. Press Clock pulse.'};
  d.goals([
    {t:'Count up: pulse until it wraps from 111 back to 000.',ok:function(){return s.flag.wrap}},
    {t:'Look at the waves. Q_0 is half the clock frequency, Q_1 a quarter, Q_2 an eighth.',ok:function(){return s.flag.wrap&&s.n>=9}},
    {t:"Switch to clock from Q'. Pulse until it shows 101. Which way is it counting?",ok:function(){return s.flag.five}}
  ]);
};

/* ================================================================ BCD ripple counter */
DEMOS.bcd=function(d){
  var s=d.state({q:{1:0,2:0,4:0,8:0},tens:0,why:'',flag:{}});
  d.title('BCD ripple counter (0 to 9)');
  function val(){return s.q[8]*8+s.q[4]*4+s.q[2]*2+s.q[1]}
  function jk(j,k,q){return j&&k?1-q:j?1:k?0:q}
  d.btn('Count pulse',function(){var q=s.q,o={1:q[1],2:q[2],4:q[4],8:q[8]},was=val(),p=[];
    q[1]=1-o[1];p.push('Q_1 toggles to '+q[1]);
    if(o[1]===1){ /* Q1 fell: it clocks Q2 and Q8, which see the values from before the edge */
      var j2=1-o[8];q[2]=jk(j2,1,o[2]);p.push("Q_1 fell → Q_2 has J = Q_8' = "+j2+', K = 1 → '+(q[2]!==o[2]?'toggles to '+q[2]:'stays 0'));
      var j8=o[2]&o[4];q[8]=jk(j8,1,o[8]);p.push('Q_8 has J = Q_2Q_4 = '+j8+', K = 1 → '+(q[8]!==o[8]?(q[8]?'sets to 1':'resets to 0'):'stays '+q[8]));
      if(o[2]===1&&q[2]===0){q[4]=1-o[4];p.push('Q_2 fell → Q_4 toggles to '+q[4])}
      if(o[8]===1&&q[8]===0){s.tens=(s.tens+1)%10;p.push('Q_8 fell → that is the carry: the tens digit goes up')}}
    var v=val();if(v===9)s.flag.nine=1;if(was===9&&v===0)s.flag.wrap=1;if(s.tens===1&&v===3)s.flag.t13=1;
    s.why='<b>'+was+' → '+v+'</b>. '+p.join('. ')+'.'});
  d.draw=function(){
    var g=d.G(560,250,'BCD ripple counter'),q=s.q,i,v=val();
    var F=[[1,'pulses','1','1'],[2,'Q_1',"Q_8'",'1'],[4,'Q_2','1','1'],[8,'Q_1','Q_2Q_4','1']];
    var jv={1:1,2:1-q[8],4:1,8:q[2]&q[4]};
    F.forEach(function(f,i){var x=14+112*i,on=q[f[0]];
      g.rect(x,60,100,118,{cls:'box'+(on?' cur':'')});
      g.text(x+50,86,'Q_'+f[0]+' = '+on,{cls:'t b'+(on?' c':'')});
      g.text(x+50,112,'clock: '+f[1],{cls:'t s m'});
      g.text(x+50,138,'J = '+f[2]+(f[2]==='1'?'':' = '+jv[f[0]]),{cls:'t s'});
      g.text(x+50,162,'K = 1',{cls:'t s'})});
    g.text(14,40,'Q_8 Q_4 Q_2 Q_1 = '+q[8]+' '+q[4]+' '+q[2]+' '+q[1],{a:'start',cls:'t b'});
    g.rect(470,28,34,44,{cls:'box soft'});g.rect(508,28,34,44,{cls:'box'});
    g.text(487,60,s.tens,{cls:'t b m',size:26});g.text(525,60,v,{cls:'t b c',size:26});
    g.text(487,22,'tens',{cls:'t s m',size:12});g.text(525,22,'units',{cls:'t s m',size:12});
    g.text(14,212,'All four are falling-edge JK flip-flops. Q_2 and Q_8 are both clocked by Q_1.',{a:'start',cls:'it'});
    g.text(14,236,'After 9 it must go to 0, not to 10: Q_8 blocks Q_2 and clears itself.',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){return s.why||'Press Count pulse. It counts 0, 1, 2 … 9 in binary, then goes back to 0.'};
  d.goals([
    {t:'Count up to 9 (1001).',ok:function(){return s.flag.nine}},
    {t:'One more pulse: 9 → 0. Read why Q_2 stays 0.',ok:function(){return s.flag.wrap}},
    {t:'Keep going to 13. The tens digit is a second decade counter.',ok:function(){return s.flag.t13}}
  ]);
};
})();
/* 6 Registers */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS;
function cell(g,x,y,v,o){o=o||{};var w=o.w||56,h=o.h||52;
  g.rect(x-w/2,y-h/2,w,h,{cls:'box'+(v?' cur':'')+(o.act?' tap':''),act:o.act,label:o.label});
  g.text(x,y+7,v,{cls:'t b'+(v?' c':''),size:22});if(o.name)g.text(x,y+h/2+20,o.name,{cls:'t s m'})}

/* ================================================================ register with parallel load */
DEMOS.regload=function(d){
  var s=d.state({inp:[1,0,1,0],q:[0,0,0,0],load:0,why:'',flag:{}});
  d.title('4-bit register with Load');
  d.bit('load','Load');
  d.btn('Clock edge',function(){var was=s.q.join('');
    if(s.load){s.q=s.inp.slice();s.why='Load = 1, so every flip-flop copied its input. The register now holds <b>'+s.q.join('')+'</b>.'}
    else{if(s.inp.join('')!==was)s.flag.kept=1;s.why='Load = 0, so each Q was fed back into its own D. The word <b>'+was+'</b> is kept.'}});
  d.btn('Clear',function(){s.q=[0,0,0,0];s.flag.clr=1;s.why='Clear acts <b>at once</b>, without waiting for the clock. The register holds 0000.'},'plain');
  d.hint('Tap an input bit to flip it.');
  d.acts.inp=function(k){k=+k;s.inp[k]=s.inp[k]?0:1;s.why=''};
  d.draw=function(){
    var g=d.G(560,250,'Register with parallel load'),i;
    g.text(20,52,'inputs',{a:'start',cls:'t s m'});g.text(20,150,'register',{a:'start',cls:'t s m'});
    for(i=0;i<4;i++){var x=170+100*i;
      g.val(x,46,s.inp[i],{act:'inp:'+i,label:'input bit '+(3-i),w:44,h:36});
      g.arrow([[x,66],[x,112]],s.load?true:false);
      cell(g,x,144,s.q[i],{name:'A_'+(3-i)});
      if(!s.load)g.path('M'+(x+28)+',134 C'+(x+52)+',120 '+(x+52)+',168 '+(x+30)+',154',true),g.add('<polygon points="'+(x+28)+',155 '+(x+38)+',153 '+(x+34)+',162" class="ah on"/>');
    }
    g.text(280,224,s.load?'Load = 1: the inputs go in on the next edge':'Load = 0: every bit loops back to itself (hold)',{cls:'it'});
    return g;
  };
  d.say=function(){return s.why||'The register is 4 flip-flops on one clock. <b>Load</b> decides whether a clock edge takes in new data.'};
  d.goals([
    {t:'Store 1010 in the register.',ok:function(){return s.q.join('')==='1010'}},
    {t:'Change the inputs, keep Load = 0, and clock. The stored word must not change.',ok:function(){return s.flag.kept}},
    {t:'Clear it.',ok:function(){return s.flag.clr&&s.q.join('')==='0000'}}
  ]);
};

/* ================================================================ shift register */
DEMOS.shiftreg=function(d){
  var s=d.state({q:[0,0,0,0],si:1,out:[],why:'',flag:{}});
  d.title('4-bit shift register (shift right)');
  d.bit('si','Serial in');
  d.btn('Clock edge',function(){var o=s.q[3],was=s.q.join('');s.q=[s.si].concat(s.q.slice(0,3));s.out.push(o);if(s.out.length>10)s.out.shift();
    if(was==='1011'&&s.si===0)s.flag.a=1;else if(s.flag.a===1&&was==='0101'&&s.si===0)s.flag.a=2;else if(s.flag.a!==2)s.flag.a=0;
    s.why='Every bit moved one place right. <b>'+s.si+'</b> came in on the left. <b>'+o+'</b> left on the right.'});
  d.btn('Load 1011',function(){s.q=[1,0,1,1];s.out=[];s.flag.a=0;s.why='Loaded 1011.'},'plain');
  d.draw=function(){
    var g=d.G(560,210,'Shift register'),i;
    g.text(46,52,'serial in',{cls:'t s m'});g.val(46,84,s.si,{w:44,h:36});
    for(i=0;i<4;i++){var x=150+92*i;cell(g,x,84,s.q[i]);g.arrow([[i?x-92+28:68,84],[x-30,84]],i?s.q[i-1]:s.si)}
    g.arrow([[150+92*3+28,84],[500,84]],s.q[3]);g.text(516,58,'serial',{cls:'t s m'});g.text(516,76,'out',{cls:'t s m'});g.text(516,104,s.q[3],{cls:'t b'+(s.q[3]?' c':'')});
    g.text(20,170,'bits that have left:',{a:'start',cls:'t s m'});
    for(i=0;i<s.out.length;i++)g.text(190+26*i,170,s.out[i],{cls:'t s b'+(s.out[i]?' c':'')});
    if(!s.out.length)g.text(190,170,'none yet',{a:'start',cls:'it'});
    g.text(20,196,'Each Q feeds the D of the flip-flop on its right.',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){return s.why||'Set the serial input, then clock. Watch every bit step one place to the right.'};
  d.goals([
    {t:'Fill the register with 1111.',ok:function(){return s.q.join('')==='1111'}},
    {t:'Load 1011, then clock twice with serial in = 0. What is left?',ok:function(){return s.flag.a===2&&s.q.join('')==='0010'}},
    {t:'Make it hold 0101 using only the serial input.',ok:function(){return s.q.join('')==='0101'}}
  ]);
};

/* ================================================================ serial adder */
DEMOS.serialadd=function(d){
  var s=d.state({a0:[0,1,0,1],b0:[0,1,1,0],A:[0,1,0,1],B:[0,1,1,0],c:0,n:0,sums:[],cin:[],why:'',flag:{}});
  d.title('Serial adder: one column per clock');
  function restart(){s.A=s.a0.slice();s.B=s.b0.slice();s.c=0;s.n=0;s.sums=[];s.cin=[];s.why=''}
  d.btn('Clock edge',function(){if(s.n>=4){restart();return}
    var a=s.A[3],b=s.B[3],c=s.c,sum=a^b^c,co=(a&b)|(a&c)|(b&c);
    s.cin.push(c);s.sums.push(sum);s.A=[sum].concat(s.A.slice(0,3));s.B=[0].concat(s.B.slice(0,3));s.c=co;s.n++;
    s.why='Clock '+s.n+': '+a+' + '+b+' + carry '+c+' = sum <b>'+sum+'</b>, carry <b>'+co+'</b>. The sum bit shifts into A. The carry waits in the flip-flop.'
      +(s.n===4?' <b>Done:</b> A now holds '+s.A.join('')+(co?' (and the final carry is 1)':'')+'.':'');
    if(s.n===4){s.flag.done=1;if(s.a0.join('')==='0011'&&s.b0.join('')==='0111')s.flag.second=1}});
  d.hint('Tap a bit in the sum on the right to change A or B.');
  d.acts.a=function(k){s.a0[+k]^=1;restart()};d.acts.b=function(k){s.b0[+k]^=1;restart()};
  d.draw=function(){
    var g=d.G(560,300,'Serial adder'),i,a=s.A[3],b=s.B[3],sum=a^b^s.c,co=(a&b)|(a&s.c)|(b&s.c),live=s.n<4;
    g.text(20,56,'A',{cls:'t b'});g.text(20,136,'B',{cls:'t b'});
    for(i=0;i<4;i++){cell(g,62+42*i,50,s.A[i],{w:38,h:38});cell(g,62+42*i,130,s.B[i],{w:38,h:38})}
    /* full adder */
    g.rect(280,30,84,120,{cls:'box'});g.text(322,84,'full',{cls:'t s b'});g.text(322,104,'adder',{cls:'t s b'});
    g.line([[207,50],[280,50]],a);g.line([[207,130],[240,130],[240,90],[280,90]],b);
    g.text(290,55,'x',{a:'start',cls:'t s m'});g.text(290,95,'y',{a:'start',cls:'t s m'});g.text(290,137,'z',{a:'start',cls:'t s m'});
    g.text(356,55,'S',{a:'end',cls:'t s m'});g.text(356,137,'C',{a:'end',cls:'t s m'});
    /* sum back into A */
    g.arrow([[364,50],[392,50],[392,12],[30,12],[30,34],[38,40]],live?sum:0);g.text(400,40,'sum = '+(live?sum:'–'),{a:'start',cls:'t s b'+(live&&sum?' c':'')});
    /* carry flip-flop */
    g.rect(420,150,96,58,{cls:'box'+(s.c?' cur':'')});g.text(468,174,'carry D',{cls:'t s m'});g.text(468,196,'Q = '+s.c,{cls:'t b'+(s.c?' c':'')});
    g.arrow([[364,132],[468,132],[468,150]],live?co:0);g.text(374,124,'carry out = '+(live?co:'–'),{a:'start',cls:'t s'+(live&&co?' c':'')});
    g.arrow([[420,180],[256,180],[256,132],[280,132]],s.c);
    g.text(62,172,'both registers shift right →',{a:'start',cls:'it'});
    /* the same sum on paper */
    var px=120,py=214,cw=30;
    g.text(px-14,py+6,'carry',{a:'end',cls:'t s m'});g.text(px-14,py+30,'A',{a:'end',cls:'t s'});g.text(px-14,py+54,'B',{a:'end',cls:'t s'});g.text(px-14,py+80,'sum',{a:'end',cls:'t s b'});
    g.line([[px-8,py+62],[px+4*cw,py+62]]);
    for(i=0;i<4;i++){var x=px+cw*i+cw/2,col=3-i,doing=col===s.n&&live; /* col 0 = least significant = rightmost */
      if(doing)g.rect(x-cw/2+2,py-12,cw-4,98,{cls:'hl'});
      g.text(x,py+6,col<s.cin.length?s.cin[col]:(doing?s.c:''),{cls:'t s m'});
      g.val(x,py+24,s.a0[i],{w:24,h:22,act:'a:'+i,label:'bit of A'});g.val(x,py+48,s.b0[i],{w:24,h:22,act:'b:'+i,label:'bit of B'});
      g.text(x,py+80,col<s.sums.length?s.sums[col]:'·',{cls:'t s b'+(s.sums[col]?' c':'')})}
    g.text(px+4*cw+16,py+30,'the same sum on paper:',{a:'start',cls:'it'});g.text(px+4*cw+16,py+52,'one column per clock,',{a:'start',cls:'it'});g.text(px+4*cw+16,py+74,'right-hand column first',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){return s.why||'The two right-hand bits go into <b>one</b> full adder. Press Clock edge to add one column.'};
  d.goals([
    {t:'Clock 4 times. A ends up holding A + B.',ok:function(){return s.flag.done}},
    {t:'Set A = 0011 and B = 0111, then run it. Watch the carry get passed on.',ok:function(){return s.flag.second}}
  ]);
};

/* ================================================================ universal shift register */
DEMOS.universal=function(d){
  var s=d.state({q:[0,0,0,0],par:[1,0,1,1],s1:1,s0:1,sr:0,sl:1,why:'',step:0});
  d.title('Universal shift register');
  var NAME=['no change','shift right','shift left','parallel load'];
  d.bit('s1','s_1');d.bit('s0','s_0');
  d.btn('Clock edge',function(){var m=s.s1*2+s.s0,was=s.q.join('');
    if(m===1)s.q=[s.sr].concat(s.q.slice(0,3));else if(m===2)s.q=s.q.slice(1).concat([s.sl]);else if(m===3)s.q=s.par.slice();
    var now=s.q.join('');
    if(s.step===0&&m===3&&now==='1011')s.step=1;else if(s.step===1&&m===1&&was==='1011'&&now==='0101')s.step=2;else if(s.step===2&&m===2&&was==='0101'&&now==='1011')s.step=3;
    s.why='s_1 s_0 = '+s.s1+' '+s.s0+' → <b>'+NAME[m]+'</b>. '+was+' → <b>'+now+'</b>.'});
  d.hint('Tap the parallel inputs or the two serial inputs to flip them.');
  d.acts.par=function(k){s.par[+k]^=1};d.acts.sr=function(){s.sr^=1};d.acts.sl=function(){s.sl^=1};
  d.draw=function(){
    var g=d.G(560,280,'Universal shift register'),i,m=s.s1*2+s.s0;
    g.text(280,24,'parallel inputs',{cls:'t s m'});
    for(i=0;i<4;i++){var x=160+80*i;
      g.val(x,50,s.par[i],{w:40,h:32,act:'par:'+i,label:'parallel input'});
      g.arrow([[x,68],[x,104]],m===3?true:false);
      cell(g,x,134,s.q[i],{name:'A_'+(3-i)});
      if(i){g.arrow([[x-80+30,124],[x-30,124]],m===1?true:false);g.arrow([[x-30,146],[x-80+30,146]],m===2?true:false)}
      if(m===0)g.path('M'+(x-10)+',108 C'+(x-24)+',84 '+(x+24)+',84 '+(x+10)+',106',true)}
    g.val(56,124,s.sr,{w:40,h:32,act:'sr',label:'serial input for shift right'});g.arrow([[76,124],[130,124]],m===1?true:false);g.text(56,96,'serial in →',{cls:'t s m',size:13});
    g.val(504,146,s.sl,{w:40,h:32,act:'sl',label:'serial input for shift left'});g.arrow([[484,146],[430,146]],m===2?true:false);g.text(504,184,'← serial in',{cls:'t s m',size:13});
    var tx=[76,206,336,466];
    ['0 0  no change','0 1  shift right','1 0  shift left','1 1  load'].forEach(function(t,j){if(j===m)g.rect(tx[j]-62,222,124,30,{cls:'box cur'});g.text(tx[j],243,t,{cls:'t s'+(j===m?' b':' m')})});
    g.text(280,272,'s_1 s_0 choose what every flip-flop loads on the next clock edge',{cls:'it'});
    return g;
  };
  d.say=function(){var m=s.s1*2+s.s0;return s.why||'s_1 s_0 = '+s.s1+' '+s.s0+' → the next clock edge will do: <b>'+NAME[m]+'</b>.'};
  d.goals([
    {t:'Load 1011 (s_1 s_0 = 1 1, then clock).',ok:function(){return s.step>=1}},
    {t:'Shift it right once with serial in = 0. You get 0101.',ok:function(){return s.step>=2}},
    {t:'Shift it left once with serial in = 1. You get 1011 back.',ok:function(){return s.step>=3}}
  ]);
};

/* ================================================================ ring counter and Johnson counter */
DEMOS.ringjohnson=function(d){
  var s=d.state({mode:'ring',q:[1,0,0,0],hist:['1000'],first:'1000',n:0,why:'',flag:{}});
  d.title('Ring counter and Johnson counter');
  function start(m){s.q=m==='ring'?[1,0,0,0]:[0,0,0,0];s.first=s.q.join('');s.hist=[s.first];s.n=0;s.why=''}
  d.pick('mode',[['ring','Ring (feed back E)'],['johnson',"Johnson (feed back E')"]],start);
  d.btn('Clock edge',function(){var e=s.q[3],inb=s.mode==='ring'?e:1-e;s.q=[inb].concat(s.q.slice(0,3));s.n++;
    var now=s.q.join(''),back=now===s.first;s.hist.push(now);if(s.hist.length>8)s.hist.shift();
    if(back&&s.n===(s.mode==='ring'?4:8))s.flag[s.mode]=1;if(s.mode==='johnson'&&now==='0111')s.flag.j7=1;
    s.why=(s.mode==='ring'?'E was '+e+', so '+e+' went round into A.':"E was "+e+", so its inverse <b>"+inb+'</b> went into A.')
      +(back?' <b>Back at the start after '+s.n+' clocks</b>: 4 flip-flops give '+s.n+' states.':'')});
  d.draw=function(){
    var g=d.G(560,250,'Ring and Johnson counters'),i,nm=['A','B','C','E'],J=s.mode==='johnson',fb=J?1-s.q[3]:s.q[3];
    for(i=0;i<4;i++){var x=130+100*i;cell(g,x,70,s.q[i],{name:nm[i]});if(i)g.arrow([[x-100+30,70],[x-30,70]],s.q[i-1])}
    /* feedback from E round to A */
    g.line([[458,70],[500,70],[500,142],[J?340:60,142]],s.q[3]);
    if(J){ /* inverter pointing left on the way back */
      g.add('<path d="M340,127 L310,142 L340,157 Z" class="gate"/>');g.circle(305.5,142,4.5,{cls:'gate'});
      g.line([[301,142],[60,142]],fb);g.text(322,178,"E'",{cls:'t s b'})}
    g.arrow([[60,142],[60,70],[98,70]],fb);
    g.text(20,212,'states so far:',{a:'start',cls:'t s m'});
    for(i=0;i<s.hist.length;i++){g.text(152+54*i,212,s.hist[i],{cls:'t s'+(i===s.hist.length-1?' b c':'')});if(i)g.text(125+54*i,212,'→',{cls:'t s m'})}
    g.text(20,238,J?'Johnson: k flip-flops give 2k states. It fills with 1s, then with 0s.':'Ring: one 1 goes round and round. n flip-flops give n states.',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){return s.why||(s.mode==='ring'?'A shift register joined into a circle, holding a single 1. Press Clock edge.':'Same circle, but the <b>inverse</b> of E is fed back. It starts at 0000.')};
  d.goals([
    {t:'Ring: clock until it is back at 1000. How many states?',ok:function(){return s.flag.ring}},
    {t:'Johnson: clock until it is back at 0000. How many states now?',ok:function(){return s.flag.johnson}},
    {t:'Johnson: stop on 0111. Which two bits tell it apart from the other states?',ok:function(){return s.mode==='johnson'&&s.q.join('')==='0111'}}
  ]);
};
})();
/* 7 Asynchronous logic */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS;
var G2=['00','01','11','10'];

/* ================================================================ walk around a transition table */
var TT={
  osc:{title:"Transition table of Y = AB + Ay'",inputs:['A','B'],vars:['y'],Y:["AB + Ay'"],show:["Y = AB + Ay'"],
    goals:function(s,a){return [
      {t:'Make B = 1, then A = 1. Press Step until it is stable. Which row?',ok:function(){return a.col()==='11'&&s.row==='1'}},
      {t:'Now make B = 0 and press Step a few times. What does y do?',ok:function(){return s.flag.osc}},
      {t:'That column has no circle. Get back to a stable state.',ok:function(){return s.flag.osc&&a.stable()}}]}},
  two:{title:'Two state variables: four rows',inputs:['x'],vars:['y1','y2'],Y:["xy1 + x'y2","xy1' + x'y2"],show:["Y_1 = xy_1 + x'y_2","Y_2 = xy_1' + x'y_2"],
    goals:function(s,a){return [
      {t:'Change x to 1 and step until it is stable. It settles in row 01.',ok:function(){return a.col()==='1'&&s.row==='01'}},
      {t:'Change x back to 0 and step. It settles in 11, not where it started.',ok:function(){return a.col()==='0'&&s.row==='11'}},
      {t:'Keep going until it is back in row 00.',ok:function(){return s.row==='00'&&a.stable()}}]}},
  flow:{title:'Flow table → transition table → Y',inputs:['x1','x2'],vars:['y'],Y:["x1y + x1x2'"],z:'x1x2y',show:["Y = x_1y + x_1x_2'","z = x_1x_2y"],letters:{'0':'a','1':'b'},
    goals:function(s,a){return [
      {t:'Make x_1 = 1 and step. The circuit moves from state a to state b.',ok:function(){return s.row==='1'&&a.stable()}},
      {t:'Now make x_2 = 1 as well. The output z turns 1.',ok:function(){return s.row==='1'&&a.col()==='11'}},
      {t:'Switch to binary (a = 0, b = 1). The same grid is now the K-map of Y.',ok:function(){return s.view==='bin'}}]}}
};
DEMOS.asyncwalk=function(d){
  var T=TT[d.cfg.m],ni=T.inputs.length,nv=T.vars.length,cols=ni===2?G2:['0','1'],rows=nv===2?G2:['0','1'];
  var init={row:rows[0],i0:0,i1:0,last:null,steps:0,flag:{},view:T.letters?'let':'bin'},s=d.state(init);
  d.title(T.title);
  function col(){return ni===2?''+s.i0+s.i1:''+s.i0}
  function env(r,c){var e={},k;for(k=0;k<ni;k++)e[T.inputs[k]]=+c.charAt(k);for(k=0;k<nv;k++)e[T.vars[k]]=+r.charAt(k);return e}
  function entry(r,c){var e=env(r,c),o='',k;for(k=0;k<nv;k++)o+=K.sop(T.Y[k],e);return o}
  function stable(){return entry(s.row,col())===s.row}
  var api={col:col,stable:stable};
  function moved(){s.steps=0;s.last={r:s.row,c:s.prevc};s.msg=''}
  T.inputs.forEach(function(n,k){var key='i'+k;d.bit(key,K.sub(n),{after:function(was){var c=col();s.prevc=ni===2?(k===0?''+was+s.i1:''+s.i0+was):''+was;moved()}})});
  d.btn('Step (one loop delay)',function(){var c=col(),e=entry(s.row,c);
    if(e===s.row){s.msg='Already stable. Nothing moves until an input changes.';return}
    s.last={r:s.row,c:c};s.row=e;s.steps++;s.msg='';if(s.steps>=3&&!stable())s.flag.osc=1});
  if(T.letters)d.pick('view',[['let','Letters (flow table)'],['bin','Binary (transition table)']]);
  function name(r){return s.view==='let'&&T.letters?T.letters[r]:r}
  d.draw=function(){
    var cw=ni===2?82:110,ch=44,x0=ni===2?170:200,y0=64+24*T.show.length,g=d.G(560,y0+ch*rows.length+52,T.title),i,j,c=col();
    T.show.forEach(function(t,k){g.text(18,30+24*k,t,{a:'start',cls:'t'})});
    g.text(x0-14,y0-16,(s.view==='let'&&T.letters?'state':T.vars.map(K.sub).join(''))+' \\ '+T.inputs.map(K.sub).join(''),{a:'end',cls:'t s m'});
    for(j=0;j<cols.length;j++)g.text(x0+cw*j+cw/2,y0-16,cols[j],{cls:'t b'+(cols[j]===c?' c':'')});
    for(i=0;i<rows.length;i++){g.text(x0-14,y0+ch*i+ch/2+6,name(rows[i]),{a:'end',cls:'t b'+(rows[i]===s.row?' c':'')});
      for(j=0;j<cols.length;j++){var e=entry(rows[i],cols[j]),st=e===rows[i],cur=rows[i]===s.row&&cols[j]===c,cx=x0+cw*j+cw/2,cy=y0+ch*i+ch/2;
        g.rect(x0+cw*j,y0+ch*i,cw,ch,{cls:'box'+(cur?' cur':'')});
        var txt=name(e)+(T.z&&s.view==='let'?', '+K.sop(T.z,env(rows[i],cols[j])):'');
        if(st)g.add('<rect x="'+(cx-22-(txt.length>2?8:0))+'" y="'+(cy-14)+'" width="'+(44+(txt.length>2?16:0))+'" height="28" rx="14" ry="14" class="ring"/>');
        g.text(cx,cy+6,txt,{cls:'t'+(st?' b':'')})}}
    /* the last move, as an arrow from cell to cell */
    if(s.last&&s.last.c!=null){var a=[x0+cw*cols.indexOf(s.last.c)+cw/2,y0+ch*rows.indexOf(s.last.r)+ch/2],b=[x0+cw*cols.indexOf(c)+cw/2,y0+ch*rows.indexOf(s.row)+ch/2];
      if(a[1]===b[1]&&a[0]!==b[0]){var sx=b[0]>a[0]?1:-1;g.arrow([[a[0]+sx*28,a[1]],[b[0]-sx*28,b[1]]],true)}
      else if(a[1]!==b[1]){var sy=b[1]>a[1]?1:-1,ax=b[0]+cw/2-13;g.arrow([[ax,a[1]+sy*2],[ax,b[1]-sy*9]],true)}}
    g.text(x0,y0+ch*rows.length+26,'circled = stable (the entry equals its own row)',{a:'start',cls:'it'});
    if(s.view==='bin'&&T.letters)g.text(x0,y0+ch*rows.length+46,'rows y, columns x_1x_2, entries Y: group the 1s like any K-map',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){if(s.msg)return s.msg;var c=col(),e=entry(s.row,c),nm=T.inputs.map(K.sub).join(' '),vn=T.vars.map(K.sub).join(''),YN=nv===2?'Y_1Y_2':'Y';
    var head=nm+' = '+c.split('').join(' ')+', '+vn+' = '+s.row+'. The table gives '+YN+' = <b>'+e+'</b>. ';
    if(e===s.row)return head+'It equals '+vn+', so this state is <b>stable</b>.'+(T.z?' Output z = <b>'+K.sop(T.z,env(s.row,c))+'</b>.':'');
    if(s.flag.osc&&s.steps>=3)return head+'Still not stable. This column has <b>no circle</b>, so it never settles: it <b>oscillates</b>.';
    return head+'It is different from '+vn+', so the state is <b>not stable</b>. Press Step: '+vn+' becomes '+e+'.'};
  d.goals(T.goals(s,api));
};

/* ================================================================ races: which state variable changes first? */
var RACE={
  1:{name:'Example 1',col:{'00':'11','01':'01','11':'01','10':'11'}},
  2:{name:'Example 2',col:{'00':'11','01':'11','11':'11','10':'10'}}
};
DEMOS.race=function(d){
  var s=d.state({ex:1,path:null,who:'',ends:{1:{},2:{}}});
  d.title('A race: two state variables must change at once');
  d.pick('ex',[[1,'Example 1'],[2,'Example 2']],function(){s.path=null;s.who=''});
  var ORD=[['y1','y_1 changes first','10'],['y2','y_2 changes first','01'],['both','Both together','11']];
  ORD.forEach(function(o){d.btn(o[1],function(){var R=RACE[s.ex].col,p=['00',o[2]],r=o[2],n=0;
    while(R[r]!==r&&n++<6){r=R[r];p.push(r)}
    s.path=p;s.who=o[0];s.ends[s.ex][o[0]]=r},'plain')});
  d.draw=function(){
    var R=RACE[s.ex].col,g=d.G(560,300,'Transition table with a race'),x0=190,y0=70,cw=96,ch=44,i,j;
    g.text(x0-14,y0-16,'y_1y_2 \\ x',{a:'end',cls:'t s m'});g.text(x0+cw/2,y0-16,'0',{cls:'t b'});g.text(x0+cw*1.5,y0-16,'1',{cls:'t b c'});
    for(i=0;i<4;i++){var r=G2[i];g.text(x0-14,y0+ch*i+ch/2+6,r,{a:'end',cls:'t b'});
      for(j=0;j<2;j++){var e=j?R[r]:(i===0?'00':''),st=e===r,cx=x0+cw*j+cw/2,cy=y0+ch*i+ch/2,k=s.path&&j===1?s.path.lastIndexOf(r):-1,end=s.path&&j===1&&r===s.path[s.path.length-1];
        g.rect(x0+cw*j,y0+ch*i,cw,ch,{cls:'box'+(end?' cur':k>=0?' tint':'')});
        if(st)g.add('<rect x="'+(cx-22)+'" y="'+(cy-14)+'" width="44" height="28" rx="14" ry="14" class="ring"/>');
        g.text(cx,cy+6,e||'–',{cls:'t'+(st?' b':'')+(e?'':' m')});
        if(k>0)g.text(x0+cw*j+cw-12,y0+ch*i+16,k,{cls:'t s c',size:13})}}
    if(s.path)g.arrow([[x0+cw/2+26,y0+ch/2],[x0+cw+20,y0+ch/2]],true);
    g.text(x0+2*cw+16,y0+16,'start: stable in 00',{a:'start',cls:'it'});g.text(x0+2*cw+16,y0+38,'with x = 0.',{a:'start',cls:'it'});
    g.text(x0+2*cw+16,y0+66,'Then x → 1 and the',{a:'start',cls:'it'});g.text(x0+2*cw+16,y0+88,'table asks for 11:',{a:'start',cls:'it'});g.text(x0+2*cw+16,y0+110,'both bits must flip.',{a:'start',cls:'it'});
    var en=s.ends[s.ex],yy=y0+ch*4+30;
    g.text(20,yy,'ends in:',{a:'start',cls:'t s m'});
    ORD.forEach(function(o,q){g.text(110+150*q,yy,o[1].replace(' changes','').replace('Both together','both')+': '+(en[o[0]]||'?'),{a:'start',cls:'t s'+(en[o[0]]?' b':' m')})});
    return g;
  };
  d.say=function(){if(!s.path)return 'Both y_1 and y_2 have to change. They never switch at exactly the same moment. Pick which one is faster.';
    var en=s.ends[s.ex],v=[],k,same=true;for(k in en)v.push(en[k]);for(k=1;k<v.length;k++)if(v[k]!==v[0])same=false;
    var t=s.path.join(' → ')+'. It ends in <b>'+s.path[s.path.length-1]+'</b>.';
    if(v.length<2)return t+' Now try another order.';
    return t+(same?(v.length===3?' All three orders end in the same state: a <b>non-critical</b> race. Harmless.':' Same end so far. Try the last order.'):' Different orders end in <b>different states</b>: a <b>critical</b> race. It must be removed.')};
  function count(e){var n=0,k;for(k in e)n++;return n}
  d.goals([
    {t:'Example 1: try all three orders. Is the end state always the same?',ok:function(){return count(s.ends[1])===3}},
    {t:'Example 2: find two orders that end in different states.',ok:function(){var e=s.ends[2],v=[],k;for(k in e)v.push(e[k]);return v.length>=2&&v.some(function(x){return x!==v[0]})}}
  ]);
};

/* ================================================================ static-1 hazard, one gate delay at a time */
DEMOS.hazard=function(d){
  var N=15,s=d.state({x:1,inv:0,a1:1,a2:0,f:1,extra:0,msg:'',tr:{x:[1,1],inv:[0,0],a1:[1,1],a2:[0,0],f:[1,1]},flag:{},run:0});
  d.title("Static-1 hazard in F = XY + X'Z (with Y = Z = 1)");
  function push(){var t=s.tr,k;['x','inv','a1','a2','f'].forEach(function(n){t[n].push(s[n]);if(t[n].length>N)t[n].shift()})}
  d.bit('x','X',{after:function(was){s.msg='X changed to '+s.x+'. The gates have not reacted yet. Press <b>Step</b> to let one gate delay pass.';s.run=1;s.dip=0}});
  d.btn('Step: one gate delay',function(){
    var ni=1-s.x,n1=s.x,n2=s.inv,nf=(s.a1||s.a2||s.extra)?1:0,ch=[];
    if(ni!==s.inv)ch.push("X' → "+ni);if(n1!==s.a1)ch.push('XY → '+n1);if(n2!==s.a2)ch.push("X'Z → "+n2);if(nf!==s.f)ch.push('F → '+nf);
    var bothOff=!s.a1&&!s.a2;
    s.inv=ni;s.a1=n1;s.a2=n2;s.f=nf;push();
    if(!ch.length){s.msg='Nothing changed: the circuit has <b>settled</b>. F = '+s.f+'.'+(s.run&&s.dip?' F dipped to 0 on the way. That dip is the hazard.':'');s.run=0;return}
    s.msg=ch.join(' · ')+'. ';
    if(nf===0){s.dip=1;s.flag.glitch=1;s.msg+="Both AND gates were 0 for a moment (X' was late), so <b>F dips to 0</b>. That is the glitch."}
    else if(bothOff&&s.extra){s.flag.safe=1;s.msg+='Both AND gates were 0 for a moment, but <b>YZ is still 1</b>, so F stays 1.'}
    else if(n1===0&&ni===1)s.msg+="XY switched off at once. X' has only just become 1, so X'Z is still 0.";
    else if(nf===1&&s.dip&&ch.length===1)s.msg+="X'Z has caught up, so F is back to 1."});
  d.bit('extra','Extra gate YZ',{after:function(){s.msg=s.extra?'Added the gate YZ. It is 1 the whole time X changes, so it covers the gap.':'Removed the extra gate.';if(s.extra)s.f=1}});
  d.draw=function(){
    var g=d.G(560,426,'AND-OR circuit with an inverter, and its timing'),t=s.tr,j;
    g.text(24,72,'X',{cls:'t b'});g.val(58,66,s.x);
    var a1=g.gate('AND',300,50,2,48,{on:s.a1}),nt=g.gate('NOT',156,151,1,30),a2=g.gate('AND',300,142,2,48,{on:s.a2});
    var or=g.gate('OR',430,72,s.extra?3:2,s.extra?96:78,{on:s.f});
    g.line([[77,66],[300,66]],s.x);g.dot(118,66,s.x);g.line([[118,66],[118,166],[156,166]],s.x);
    g.line([nt.out,[240,166],[240,158],[300,158]],s.inv);g.text(214,150,"X' = "+s.inv,{cls:'t s'+(s.inv?' c':'')});
    g.text(262,88,'Y = 1',{a:'end',cls:'t s'});g.line([[268,82],[300,82]],1);
    g.text(262,180,'Z = 1',{a:'end',cls:'t s'});g.line([[268,174],[300,174]],1);
    g.wire(a1.out,or.ins[0],388,s.a1);g.text(322,79,'XY',{cls:'t s'+(s.a1?' c b':''),size:13});
    g.wire(a2.out,or.ins[1],s.extra?400:388,s.a2);g.text(322,171,"X'Z",{cls:'t s'+(s.a2?' c b':''),size:13});
    if(s.extra){var a3=g.gate('AND',300,212,2,44,{on:1});g.text(262,227,'Y',{a:'end',cls:'t s'});g.text(262,249,'Z',{a:'end',cls:'t s'});
      g.line([[268,a3.ins[0][1]],a3.ins[0]],1);g.line([[268,a3.ins[1][1]],a3.ins[1]],1);g.wire(a3.out,or.ins[2],412,1);g.text(322,239,'YZ',{cls:'t s c b',size:13})}
    else g.text(300,240,'(no third gate)',{a:'start',cls:'it'});
    g.line([or.out,[506,or.out[1]]],s.f);g.val(530,or.out[1],s.f,{w:54,h:36,txt:'F = '+s.f});
    [['X',t.x,'k'],["X'",t.inv,'k'],['XY',t.a1,'k'],["X'Z",t.a2,'k'],['F',t.f,'']].forEach(function(r,j){g.wave(110,286+28*j,28,18,r[1],r[0],{slots:N,cls:r[2]})});
    g.text(530,274,'one slot = one gate delay',{a:'end',cls:'it'});
    return g;
  };
  d.say=function(){return s.msg||'F should stay 1 when X changes (Y = Z = 1). Flip X to 0, then press Step to watch the change travel through the gates.'};
  d.goals([
    {t:'Flip X to 0 and step until it settles. Did F stay at 1 the whole time?',ok:function(){return s.flag.glitch&&!s.run}},
    {t:'Turn on the extra gate YZ. Set X back to 1 and let it settle.',ok:function(){return s.extra&&s.x===1&&!s.run&&s.a1===1&&s.inv===0}},
    {t:'Flip X to 0 again and step. This time F never dips.',ok:function(){return s.flag.safe&&!s.run}}
  ]);
};
})();
/* 8 Memory, programmable logic, transistors */
(function(){
'use strict';
var K=window.__demoKit,DEMOS=K.DEMOS;

/* address inputs + a 2-to-4 decoder; returns the y of each word line */
function decoder2(g,a1,a0,ys){
  var top=ys[0]-26,bot=ys[3]+26,sel=a1*2+a0,i;
  g.text(22,ys[1]+6,'A_1',{cls:'t b s'});g.val(58,ys[1],a1,{w:34,h:30});g.line([[75,ys[1]],[100,ys[1]]],a1);
  g.text(22,ys[2]+6,'A_0',{cls:'t b s'});g.val(58,ys[2],a0,{w:34,h:30});g.line([[75,ys[2]],[100,ys[2]]],a0);
  g.rect(100,top,78,bot-top,{cls:'box'});g.text(132,(top+bot)/2-4,'2-to-4',{cls:'t s b'});g.text(132,(top+bot)/2+14,'decoder',{cls:'t s m',size:13});
  for(i=0;i<4;i++)g.text(168,ys[i]+5,i,{cls:'t s m'});
  return sel;
}

/* ================================================================ a 4 x 3 RAM */
DEMOS.ram=function(d){
  var s=d.state({a1:0,a0:0,din:[1,0,1],mem:[[0,1,1],[1,0,0],[0,0,0],[0,1,0]],why:'',flag:{}});
  d.title('A 4 × 3 RAM: 4 words of 3 bits');
  function sel(){return s.a1*2+s.a0}
  function moved(){s.why='';if(s.flag.w3&&sel()!==3)s.flag.away=1;if(s.flag.away&&sel()===3&&s.mem[3].join('')==='101')s.flag.back=1}
  d.bit('a1','A_1',{after:moved});d.bit('a0','A_0',{after:moved});
  d.btn('Write data in → this word',function(){var k=sel();s.mem[k]=s.din.slice();if(k===3&&s.din.join('')==='101')s.flag.w3=1;
    s.why='<b>Write:</b> data in ('+s.din.join('')+') is stored in word '+k+'. The other three words are untouched.'});
  d.hint('Tap a data-in bit to flip it.');
  d.acts.din=function(k){s.din[+k]^=1};
  d.draw=function(){
    var g=d.G(560,310,'4 by 3 RAM'),ys=[84,128,172,216],cx=[290,360,430],i,j,k=decoder2(g,s.a1,s.a0,ys);
    g.text(232,34,'data in',{a:'end',cls:'t s m'});g.text(232,278,'data out',{a:'end',cls:'t s m'});
    for(j=0;j<3;j++){g.val(cx[j],28,s.din[j],{w:36,h:30,act:'din:'+j,label:'data in bit'});g.line([[cx[j],43],[cx[j],58]],undefined,{cls:'faint'});
      g.line([[cx[j],236],[cx[j],256]],s.mem[k][j]);g.val(cx[j],272,s.mem[k][j],{w:36,h:30})}
    for(i=0;i<4;i++){var on=i===k;
      g.line([[178,ys[i]],[cx[0]-26,ys[i]]],on);g.text(214,ys[i]-8,'word '+i,{cls:'t s'+(on?' c':' m'),size:13});
      if(on)g.rect(cx[0]-30,ys[i]-19,cx[2]-cx[0]+60,38,{cls:'hl'});
      for(j=0;j<3;j++){g.rect(cx[j]-22,ys[i]-15,44,30,{cls:'box'+(on?' cur':'')});g.text(cx[j],ys[i]+6,s.mem[i][j],{cls:'t b'+(s.mem[i][j]?' c':'')})}}
    g.text(478,ys[1]+4,'k address lines',{a:'start',cls:'it',size:13});g.text(478,ys[1]+22,'pick one of',{a:'start',cls:'it',size:13});g.text(478,ys[1]+40,'2^k words',{a:'start',cls:'it',size:13});
    return g;
  };
  d.say=function(){var k=sel();return s.why||'Address '+s.a1+' '+s.a0+' → the decoder turns on <b>word line '+k+'</b>. <b>Read:</b> that word appears on data out: <b>'+s.mem[k].join('')+'</b>.'};
  d.goals([
    {t:'Write 101 into word 3 (address 1 1).',ok:function(){return s.flag.w3}},
    {t:'Go to another address, then come back to word 3. Is 101 still there?',ok:function(){return s.flag.back}},
    {t:'Write 110 into word 0.',ok:function(){return s.mem[0].join('')==='110'}}
  ]);
};

/* ================================================================ ROM = decoder + OR gates + links */
DEMOS.rom=function(d){
  var s=d.state({a1:0,a0:0,link:[[0,1,1],[1,0,0],[1,0,1],[0,1,0]],seen:{0:1}});
  d.title('A 4 × 3 ROM: decoder + links + OR gates');
  function sel(){return s.a1*2+s.a0}
  function mark(){s.seen[sel()]=1}
  d.bit('a1','A_1',{after:mark});d.bit('a0','A_0',{after:mark});d.hint('Tap a crossing to make or break that link (programming the ROM).');
  d.acts.link=function(i,j){s.link[+i][+j]^=1};
  d.draw=function(){
    var g=d.G(560,330,'ROM as decoder, links and OR gates'),ys=[70,112,154,196],cx=[290,360,430],i,j,k=decoder2(g,s.a1,s.a0,ys);
    for(j=0;j<3;j++){var o=s.link[k][j];
      g.line([[cx[j],50],[cx[j],236]],o);g.rect(cx[j]-20,236,40,24,{cls:'box'+(o?' cur':'')});g.text(cx[j],254,'OR',{cls:'t s',size:13});
      g.line([[cx[j],260],[cx[j],276]],o);g.val(cx[j],292,o,{w:58,h:30,txt:'F_'+(2-j)+' = '+o})}
    for(i=0;i<4;i++){var on=i===k;g.line([[178,ys[i]],[cx[2]+34,ys[i]]],on);g.text(214,ys[i]-8,'word '+i,{cls:'t s'+(on?' c':' m'),size:13});
      for(j=0;j<3;j++)g.circle(cx[j],ys[i],9,{cls:(s.link[i][j]?'box fillc':'box dashb')+' tap',act:'link:'+i+':'+j,label:'link word '+i+' to output '+(2-j)})}
    g.text(478,ys[1]+26,'filled = linked',{a:'start',cls:'it',size:13});g.text(478,ys[1]+44,'= a stored 1',{a:'start',cls:'it',size:13});
    g.text(20,322,'stored words: '+s.link.map(function(w,i){return K.bits(i,2)+' → '+w.join('')}).join('   ·   '),{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){var k=sel(),w=s.link[k],on=[];w.forEach(function(v,j){if(v)on.push('F_'+(2-j))});
    return 'Address '+s.a1+' '+s.a0+' → word line '+k+' is on. It is linked to '+(on.length?on.join(' and '):'nothing')+', so the output is <b>'+w.join('')+'</b>.'};
  d.goals([
    {t:'Read all four addresses. A ROM is a stored truth table.',ok:function(){return s.seen[0]&&s.seen[1]&&s.seen[2]&&s.seen[3]}},
    {t:'Program it so that F_0 = A_1 XOR A_0.',ok:function(){return s.link.map(function(w){return w[2]}).join('')==='0110'}},
    {t:'Program F_2 = A_1 AND A_0.',ok:function(){return s.link.map(function(w){return w[0]}).join('')==='0001'}}
  ]);
};

/* ================================================================ PROM / PAL / PLA: which array can you program? */
DEMOS.pla=function(d){
  function blank(n,m){var a=[],i,j;for(i=0;i<n;i++){a.push([]);for(j=0;j<m;j++)a[i].push(0)}return a}
  var MINT=[[0,1,0,1],[0,1,1,0],[1,0,0,1],[1,0,1,0]]; /* columns A, A', B, B' : A'B', A'B, AB', AB */
  var s=d.state({dev:'PROM',a:0,b:0,
    and:{PROM:MINT,PAL:blank(4,4),PLA:blank(4,4)},
    or:{PROM:blank(4,2),PAL:[[1,0],[1,0],[0,1],[0,1]],PLA:blank(4,2)}});
  d.title('PROM, PAL, PLA: an AND array feeding an OR array');
  d.pick('dev',[['PROM','PROM'],['PAL','PAL'],['PLA','PLA']]);
  d.bit('a','A');d.bit('b','B');
  var LIT=['A',"A'",'B',"B'"];
  function canAnd(){return s.dev!=='PROM'}function canOr(){return s.dev!=='PAL'}
  d.acts.and=function(k,i){if(canAnd())s.and[s.dev][+k][+i]^=1};
  d.acts.or=function(k,j){if(canOr())s.or[s.dev][+k][+j]^=1};
  function prod(k,a,b){var r=s.and[s.dev][k],v=[a,1-a,b,1-b],any=false,i;for(i=0;i<4;i++)if(r[i]){any=true;if(!v[i])return 0}return any?1:0}
  function term(k){var r=s.and[s.dev][k],t='',i;for(i=0;i<4;i++)if(r[i])t+=LIT[i];return t}
  function out(j,a,b){for(var k=0;k<4;k++)if(s.or[s.dev][k][j]&&prod(k,a,b))return 1;return 0}
  function truth(j){return ''+out(j,0,0)+out(j,0,1)+out(j,1,0)+out(j,1,1)}
  function expr(j){var t=[],k;for(k=0;k<4;k++)if(s.or[s.dev][k][j]&&term(k))t.push(term(k));return t.length?t.join(' + '):'0'}
  d.draw=function(){
    var g=d.G(560,348,'AND array and OR array'),ix=[66,120,184,238],py=[98,142,186,230],ox=[428,500],v=[s.a,1-s.a,s.b,1-s.b],k,i,j;
    g.text(152,20,'AND array'+(canAnd()?': yours to program':': fixed'),{cls:'t s b'+(canAnd()?' c':' m')});
    g.text(464,20,'OR array'+(canOr()?': yours':': fixed'),{cls:'t s b'+(canOr()?' c':' m')});
    for(i=0;i<4;i++){g.text(ix[i],46,LIT[i],{cls:'t s b'});g.text(ix[i],64,v[i],{cls:'t s'+(v[i]?' c b':' m')});g.line([[ix[i],72],[ix[i],252]],v[i])}
    for(j=0;j<2;j++){var o=out(j,s.a,s.b);g.line([[ox[j],76],[ox[j],262]],o);g.rect(ox[j]-20,262,40,24,{cls:'box'+(o?' cur':'')});g.text(ox[j],280,'OR',{cls:'t s',size:13});
      g.line([[ox[j],286],[ox[j],298]],o);g.val(ox[j],314,o,{w:60,h:30,txt:'F_'+(j+1)+' = '+o})}
    for(k=0;k<4;k++){var p=prod(k,s.a,s.b),t=term(k);
      g.line([[44,py[k]],[276,py[k]]],p);var ag=g.gate('AND',276,py[k]-15,1,30,{w:40,on:p});g.line([ag.out,[ox[1]+26,py[k]]],p);
      g.text(366,py[k]-8,t||'not used',{cls:'t s'+(t?(p?' c b':''):' m'),size:13});
      for(i=0;i<4;i++){var c=s.and[s.dev][k][i];
        if(canAnd())g.circle(ix[i],py[k],8,{cls:(c?'box fillc':'box dashb')+' tap',act:'and:'+k+':'+i,label:'link '+LIT[i]+' to product line '+k});
        else if(c)g.dot(ix[i],py[k])}
      for(j=0;j<2;j++){var c2=s.or[s.dev][k][j];
        if(canOr())g.circle(ox[j],py[k],8,{cls:(c2?'box fillc':'box dashb')+' tap',act:'or:'+k+':'+j,label:'link product line '+k+' to output '+(j+1)});
        else if(c2)g.dot(ox[j],py[k])}}
    g.text(20,326,'circle = a link you can tap',{a:'start',cls:'it'});g.text(20,344,'small dot = a fixed link',{a:'start',cls:'it'});
    return g;
  };
  d.say=function(){var w={PROM:'the AND array is <b>fixed</b> (every minterm is already made). You program the <b>OR</b> array.',PAL:'you program the <b>AND</b> array. The OR array is fixed: two product lines per output.',PLA:'you program <b>both</b> arrays.'}[s.dev];
    return '<b>'+s.dev+':</b> '+w+'<br>F_1 = '+expr(0)+' · F_2 = '+expr(1)};
  d.goals([
    {t:'PROM: tap OR links to make F_1 = A XOR B.',ok:function(){return s.dev==='PROM'&&truth(0)==='0110'}},
    {t:'PAL: now only the AND array can be tapped. Make F_2 = A.',ok:function(){return s.dev==='PAL'&&truth(1)==='0011'}},
    {t:'PLA: make F_1 = AB using one product line.',ok:function(){return s.dev==='PLA'&&truth(0)==='0001'}}
  ]);
};

/* ================================================================ CMOS NOT / NAND / NOR */
/* one MOS transistor, drawn vertically. type 'n' or 'p'. v = gate value. Returns its top and bottom terminals */
function mos(g,x,y,type,v,label){
  var on=type==='n'?v===1:v===0,c=on?true:false;
  g.line([[x,y-24],[x,y-13],[x-8,y-13]],c);g.line([[x-8,y+13],[x,y+13],[x,y+24]],c);
  g.line([[x-8,y-13],[x-8,y+13]],c,on?{}:{dash:1});
  g.line([[x-15,y-11],[x-15,y+11]]);
  if(type==='p'){g.circle(x-20,y,4.5,{cls:'box'});g.line([[x-24.5,y],[x-44,y]],v)}else g.line([[x-15,y],[x-44,y]],v);
  g.text(x-50,y+6,label+' = '+v,{a:'end',cls:'t s'+(v?' c':'')});
  g.text(x+10,y+5,on?'ON':'off',{a:'start',cls:'t s'+(on?' c b':' m'),size:13});
  return {top:[x,y-24],bot:[x,y+24],on:on};
}
DEMOS.cmos=function(d){
  var s=d.state({kind:'NOT',a:0,b:0,seen:{}});
  d.title('CMOS gates: which transistors are on?');
  d.pick('kind',[['NOT','NOT'],['NAND','NAND'],['NOR','NOR']]);
  d.bit('a','A');var bB=d.bit('b','B');
  function Y(){return s.kind==='NOT'?1-s.a:s.kind==='NAND'?1-(s.a&s.b):1-(s.a|s.b)}
  d.draw=function(){
    bB.style.display=s.kind==='NOT'?'none':'';
    var g=d.G(560,340,'CMOS '+s.kind+' gate'),y=Y(),up=y===1,dn=y===0,X=290,p,n,pa,pb,na,nb;
    if(s.kind==='NOT')s.seen[s.a]=1;
    g.line([[190,30],[390,30]],up);g.text(400,36,'V_{DD} (logic 1)',{a:'start',cls:'t s m'});
    g.line([[190,306],[390,306]],dn);g.text(400,312,'ground (logic 0)',{a:'start',cls:'t s m'});
    g.text(30,84,'PMOS: on when',{cls:'t s m',size:13,a:'start'});g.text(30,102,'its gate is 0',{cls:'t s m',size:13,a:'start'});g.text(30,240,'NMOS: on when',{cls:'t s m',size:13,a:'start'});g.text(30,258,'its gate is 1',{cls:'t s m',size:13,a:'start'});
    if(s.kind==='NOT'){
      p=mos(g,X,100,'p',s.a,'A');n=mos(g,X,236,'n',s.a,'A');
      g.line([[X,30],p.top],p.on);g.line([p.bot,[X,168]],p.on);g.line([[X,168],n.top],n.on);g.line([n.bot,[X,306]],n.on);
    }else if(s.kind==='NAND'){
      pa=mos(g,230,92,'p',s.a,'A');pb=mos(g,370,92,'p',s.b,'B');na=mos(g,X,204,'n',s.a,'A');nb=mos(g,X,262,'n',s.b,'B');
      g.line([[230,30],pa.top],pa.on);g.line([[370,30],pb.top],pb.on);
      g.line([pa.bot,[230,136],[X,136]],pa.on);g.line([pb.bot,[370,136],[X,136]],pb.on);g.line([[X,136],[X,168]],up);
      g.line([[X,168],na.top],dn);g.line([na.bot,nb.top],dn);g.line([nb.bot,[X,306]],dn);
    }else{
      pa=mos(g,X,74,'p',s.a,'A');pb=mos(g,X,130,'p',s.b,'B');na=mos(g,230,244,'n',s.a,'A');nb=mos(g,370,244,'n',s.b,'B');
      g.line([[X,30],pa.top],up);g.line([pa.bot,pb.top],up);g.line([pb.bot,[X,168]],up);
      g.line([[X,168],[X,200]],dn);g.line([[X,200],[230,200],na.top],na.on);g.line([[X,200],[370,200],nb.top],nb.on);
      g.line([na.bot,[230,288],[X,288]],na.on);g.line([nb.bot,[370,288],[X,288]],nb.on);g.line([[X,288],[X,306]],dn);
    }
    g.dot(X,168,y);g.line([[X,168],[452,168]],y);g.val(486,168,y,{w:64,h:36,txt:'Y = '+y});
    return g;
  };
  d.say=function(){var y=Y(),ins=s.kind==='NOT'?'A = '+s.a:'A = '+s.a+', B = '+s.b;
    var how={NOT:'',NAND:' NMOS are in <b>series</b> (both must be on). PMOS are in <b>parallel</b> (one is enough).',NOR:' PMOS are in <b>series</b> (both must be on). NMOS are in <b>parallel</b> (one is enough).'}[s.kind];
    return ins+'. NMOS turns on with a 1, PMOS turns on with a 0.'+how+' Path to '+(y?'V_{DD}: yes':'ground: yes')+', so <b>Y = '+y+'</b>.'};
  d.goals([
    {t:'NOT: flip A both ways. Exactly one transistor is on each time.',ok:function(){return s.seen[0]&&s.seen[1]}},
    {t:'NAND: find the only input that gives Y = 0.',ok:function(){return s.kind==='NAND'&&s.a===1&&s.b===1}},
    {t:'NOR: find the only input that gives Y = 1.',ok:function(){return s.kind==='NOR'&&s.a===0&&s.b===0}}
  ]);
};
/* ================================================================ XOR from two transmission gates: A chooses B or B' */
DEMOS.tgxor=function(d){
  var s=d.state({a:0,b:0,seen:{}});
  d.title('XOR from two transmission gates');
  function mark(){s.seen[''+s.a+s.b]=1}
  d.bit('a','A',{after:mark});d.bit('b','B',{after:mark});
  d.hint('A picks the gate. B is what gets passed.');
  d.draw=function(){
    mark();
    var g=d.G(560,300,'XOR from two transmission gates'),c1=s.a===0,c2=s.a===1,nb=1-s.b,y=s.a^s.b,X=250,W=110,H=62,y1=60,y2=190;
    function tg(yy,name,closed,inLab,inVal,pass){
      g.rect(X,yy,W,H,{cls:'box'+(closed?' cur':'')});
      g.text(X+W/2,yy+26,name,{cls:'t b'});
      g.text(X+W/2,yy+46,closed?'CLOSED':'open',{cls:'t s'+(closed?' c b':' m'),size:13});
      g.line([[150,yy+H/2],[X,yy+H/2]],inVal);
      g.text(142,yy+H/2+6,inLab+' = '+inVal,{a:'end',cls:'t s'+(inVal?' c':'')});
      g.line([[X+W,yy+H/2],[430,yy+H/2]],closed?inVal:null,closed?{}:{dash:1});
      g.text(X+W+8,yy+H/2-8,closed?'passes '+pass:'blocked',{a:'start',cls:'it',size:13});
    }
    tg(y1,'TG1',c1,'B',s.b,'B');
    tg(y2,'TG2',c2,"B'",nb,"B'");
    g.text(X+W/2,y1-10,'closed when A = 0',{cls:'t s m',size:13});
    g.text(X+W/2,y2+H+18,'closed when A = 1',{cls:'t s m',size:13});
    g.line([[430,y1+H/2],[430,y2+H/2]],y);g.dot(430,156,y);g.line([[430,156],[470,156]],y);
    g.val(506,156,y,{w:64,h:36,txt:'Y = '+y});
    return g;
  };
  d.say=function(){var y=s.a^s.b;
    return 'A = '+s.a+' → '+(s.a?"TG2 is closed, so Y = B' = ":'TG1 is closed, so Y = B = ')+'<b>'+y+'</b>. The other gate is open, so the two outputs never fight.'};
  d.goals([
    {t:'Try all four input pairs. Only one gate is ever closed.',ok:function(){return s.seen['00']&&s.seen['01']&&s.seen['10']&&s.seen['11']}},
    {t:'Set A = 1. Y is now the opposite of B.',ok:function(){return s.a===1}},
    {t:'Find an input with Y = 1. The inputs are different: that is XOR.',ok:function(){return (s.a^s.b)===1}}
  ]);
};

/* ================================================================ static against dynamic: the latch stays, the capacitor drains */
DEMOS.dram=function(d){
  var s=d.state({bit:1,q:4,t:0,lost:0,kept:0,ref:0});
  d.title('Static stays. Dynamic drains.');
  d.btn('Time passes',function(){s.t++;if(s.bit===1&&s.q>0){s.q--;if(s.q===0)s.lost=1;else if(s.ref)s.kept++}});
  d.btn('Refresh',function(){if(s.bit===1&&s.q>0){s.q=4;s.ref=1}},'');
  d.btn('Write a 1 again',function(){s.bit=1;s.q=4;s.t=0;s.ref=0;s.kept=0},'');
  d.hint('Nothing moves until you press a button.');
  d.draw=function(){
    var g=d.G(560,250,'A static cell and a dynamic cell'),i,ok=s.q>0;
    g.text(140,26,'Static cell (SRAM)',{cls:'t b'});
    g.rect(80,56,120,84,{cls:'box cur'});g.text(140,88,'latch',{cls:'t b'});g.text(140,108,'6 transistors',{cls:'t s m',size:13});
    g.val(140,170,1,{w:92,h:34,txt:'holds 1'});
    g.text(140,214,'no refresh needed',{cls:'it',size:13});
    g.text(410,26,'Dynamic cell (DRAM)',{cls:'t b'});
    for(i=0;i<4;i++)g.rect(370,116-i*22,80,20,{cls:'box'+(i<s.q?' fillc':' dashb')});
    g.text(410,160,'charge on the capacitor',{cls:'t s m',size:13});
    g.text(464,90,s.q*25+'%',{a:'start',cls:'t b'+(ok?' c':'')});
    g.val(410,190,ok?1:0,{w:150,h:34,txt:ok?'reads 1':'reads 0: data lost'});
    g.text(410,232,'1 transistor + 1 capacitor',{cls:'it',size:13});
    g.line([[280,40],[280,236]],null,{dash:1});
    return g;
  };
  d.say=function(){
    if(s.q===0)return 'The charge has <b>leaked away</b>. The DRAM cell now reads 0, but the latch still holds its 1. That is why DRAM must be <b>refreshed</b>.';
    if(s.q===4)return 'Both cells hold a 1. Press <b>Time passes</b> and watch the capacitor.';
    return 'The latch still holds 1. The capacitor is down to <b>'+s.q*25+'%</b>. Press <b>Refresh</b> before it is gone.'};
  d.goals([
    {t:'Let time pass until the DRAM bit is lost.',ok:function(){return s.lost}},
    {t:'Write a 1 again, then keep it alive: refresh, and let time pass 3 more times.',ok:function(){return s.kept>=3&&s.q>0}}
  ]);
};
})();
