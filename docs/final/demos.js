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
var SUBRE=/_\{([^}]+)\}|_([0-9A-Za-z])/g;
function fmtH(s){return String(s).replace(SUBRE,function(m,a,b){return '<sub>'+(a||b)+'</sub>'}).replace(/\^\+/g,'<sup>+</sup>')}
function fmtS(s){return String(s).replace(SUBRE,function(m,a,b){return '<tspan dy="5" font-size="72%">'+(a||b)+'</tspan><tspan dy="-5">​</tspan>'}).replace(/\^\+/g,'<tspan dy="-7" font-size="72%">+</tspan><tspan dy="7">​</tspan>')}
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
  return '<svg viewBox="0 0 '+this.w+' '+this.h+'" role="img" aria-label="'+esc(this.title)+'" style="max-width:'+Math.round(this.maxw||this.w*1.15)+'px">'+this.p.join('')+'</svg>'};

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
+'@media (max-width:880px){.demo{margin-left:-10px;margin-right:-10px;padding:8px 10px 12px}.demo svg{min-width:450px}.demo .stage{text-align:left}.demo .tb{min-width:84px}}'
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
