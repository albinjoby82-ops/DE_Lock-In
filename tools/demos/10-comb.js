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
