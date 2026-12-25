'use strict';

// Render the fine needles once. Each animation frame only reveals the next
// tier, lights the bulbs and projects the orbiting particles over the boughs.
function christmasPine(canvas) {
  const ctx=canvas.getContext('2d'), TAU=Math.PI*2;
  const clamp=v=>Math.min(1,Math.max(0,v));
  const mix=(a,b,t)=>a+(b-a)*t;
  const sin=Math.sin, cos=Math.cos;
  let seed=1224;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const pick=arr=>arr[Math.floor(rand()*arr.length)];
  const layer=document.createElement('canvas');
  layer.width=canvas.width;layer.height=canvas.height;
  const ink=layer.getContext('2d',{willReadFrequently:true});
  const lights=[], decorations=[], motes=[];
  const gold='#ffce65',white='#fffce2';
  for(const c of [ctx,ink]) {
    c.setTransform(canvas.width/700,0,0,canvas.height/800,canvas.width/2,0);
    c.lineCap='round';
  }
  function disc(c,x,y,r,color){
    c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();
  }
  function line(c,x,y,u,v,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke();
  }
  const brushes={};
  function halo(c,x,y,r,tint){
    if(!brushes[tint]){
      const el=document.createElement('canvas');el.width=el.height=128;
      const b=el.getContext('2d'),g=b.createRadialGradient(64,64,0,64,64,64);
      for(const [stop,alpha] of [[0,'ff'],[.12,'b8'],[.32,'53'],[.63,'18'],[1,'00']])g.addColorStop(stop,tint+alpha);
      b.fillStyle=g;b.fillRect(0,0,128,128);brushes[tint]=el;
    }
    c.drawImage(brushes[tint],x-r,y-r,r*2,r*2);
  }
  function star(c,x,y,r,angle=0){
    c.save();c.translate(x,y);c.rotate(angle);
    const pts=Array.from({length:10},(_,i)=>{
      const a=TAU*i/10,dist=i%2?r*.44:r;
      return [dist*sin(a),-dist*cos(a)];
    });
    for(let i=0;i<10;i++){
      c.fillStyle=['#ffdc73','#ffba36','#fff1a4','#ffbd44','#fff8b9','#ef8a29','#fff3a2','#ffa62b','#fff7b0','#fffce1'][i];
      c.beginPath();c.moveTo(0,0);c.lineTo(...pts[i]);c.lineTo(...pts[(i+1)%10]);c.fill();
    }
    c.beginPath();pts.forEach(([xx,yy])=>c.lineTo(xx,yy));c.closePath();
    c.strokeStyle='#fff9c4';c.lineWidth=r*.042;c.stroke();
    c.restore();
  }
  function crystal(c,x,y,r,angle){
    c.save();c.translate(x,y);c.rotate(angle);c.beginPath();
    for(let i=0;i<6;i++){
      c.rotate(TAU/6);c.moveTo(0,0);c.lineTo(0,-r);
      for(const side of [-1,1]){c.moveTo(0,-r*.52);c.lineTo(side*r*.27,-r*.77)}
    }
    c.lineWidth=Math.max(1.3,.125*r);c.strokeStyle='#e6faff';c.stroke();c.restore();
  }
  function bauble(c,x,y,r,red){
    const g=c.createRadialGradient(x-r*.35,y-r*.5,0,x,y,r);
    const shades=red?['#ffb29c','#ff4042','#c60829','#7d051e','#fe9251']:['#fffde8','#ffeb91','#f6aa33','#ad4b16','#ffbe39'];
    shades.forEach((v,i)=>g.addColorStop([0,.24,.61,.9,1][i],v));
    line(c,x,y-r*1.27,x,y-r*.7,gold,4);
    disc(c,x,y,r,g);disc(c,x-r*.36,y-r*.44,r*.14,'#fff5c9');
  }
  function twinkle(c,x,y,r){
    c.fillStyle='#fffce0';c.beginPath();
    c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.1,y-r*.1,x+r*.8,y);
    c.quadraticCurveTo(x+r*.1,y+r*.1,x,y+r);
    c.quadraticCurveTo(x-r*.1,y+r*.1,x-r*.8,y);
    c.quadraticCurveTo(x-r*.1,y-r*.1,x,y-r);c.fill();
  }
  function spruce() {
    const dark=['#032f34','#063d3c','#0a4c47','#16463f','#082f3a'];
    const light=['#2d8472','#339575','#529a76','#4a9987','#136554','#78aa8b'];
    const frost=['#538fa2','#c7e9ea','#9ed0da','#90bccb','#d8f9eb'];
    for(let j=0;j<11;j++){
      const k=j/10, y=667-501*k, w=246-217*k;
      const color=ink.createLinearGradient(0,y-106,0,y+27);
      color.addColorStop(0,'#184b43');color.addColorStop(1,'#022833');
      ink.fillStyle=color;ink.beginPath();
      ink.moveTo(0,y-114);ink.lineTo(w,y);ink.quadraticCurveTo(0,y+81,-w,y);ink.fill();
      for(let branch=0;branch<25;branch++){
        const sign=branch%2===0?-1:1;
        const span=sign*w*(1-branch/28)*(.89+rand()*.14);
        const end=y+36*(1-Math.abs(span/w))+rand()*24-14;
        const start=y-119+rand()*53;
        const m=18+Math.ceil(Math.abs(span)/7);
        const snowy=branch%5===0||rand()<.17;
        for(let n=0;n<=m;n++){
          const t=n/m, x=span*t, h=mix(start,end,t)+Math.sin(t*Math.PI)*14;
          const s=(1.1-.55*k)*(1.25-.56*t);
          for(let side of [-1,1]){
            const len=(10+rand()*25)*s, dir=sign*(.7+rand()*.5+side*.73);
            const dx=sin(dir)*len,dy=cos(dir)*len;
            line(ink,x,h,x+dx,h+dy,pick(dark),4*s);
            for(let needle=0;needle<9;needle++){
              const pos=rand(), nx=x+dx*pos,ny=h+dy*pos;
              const a=dir+(rand()-.5)*2.2,l=(6+rand()*11)*s;
              const tint=(snowy&&side===1&&pos>.65&&n>m*.62)?pick(frost):pick(rand()<.49?light:dark);
              line(ink,nx,ny,nx+l*sin(a),ny+l*cos(a),tint,(1.3+rand())*s);
            }
          }
        }
      }
    }
    for(let i=0;i<830;i++){
      const a=Math.sqrt(rand()), y=134+a*565,x=(rand()*2-1)*a*244;
      const tint=pick(['#deffe7','#fdf9d0','#ebcf65','#99e7d9','#d9f1ff']);
      disc(ink,x,y,rand()*1.5+.35,tint);
    }
    // Each light string curves under its own weight across two tiers.
    for(let j=0;j<6;j++){
      const y=184+j*87, span=39+36*j;
      let old;
      for(let n=0;n<=48;n++){
        const p=n/24-1,x=p*span,yy=y+(1-p*p)*(24+j*4)+p*(j%2?15:-16);
        if(old)line(ink,old.x,old.y,x,yy,'#fad582',1.6);
        old={x,y:yy};
        disc(ink,x,yy,rand()*1.6+.8,'#ffefa3');
        if(n%(j<2?8:j<4?4:3)===0)lights.push({x,y:yy,size:3.5+rand()*1.8,phase:rand()*TAU,shade:n%8===0?'#ff7539':'#ffb832'});
      }
      const count=j+2;
      for(let n=0;n<count;n++){
        const p=(n+.5)/count*2-1,x=p*(span+26),yy=y+53+(1-p*p)*(21+j*4)+p*(j%2?13:-13);
        const kind=[0,3,2,4,1,5,0,6,4,2,1,3,5,0,2,4,1,5,3,6,3,2,4,6,0,2,4][decorations.length];
        decorations.push({x,y:yy,kind,r:kind===0||kind===4?17+rand()*4:11+rand()*5,phase:TAU*rand()});
      }
    }
    for(let i=0;i<160;i++){
      const a=Math.sqrt(rand());
      lights.push({x:(rand()*2-1)*a*260,y:139+a*563,size:1+rand()*2.4,phase:rand()*TAU,shade:pick(['#ffcb48','#ff642c','#fffbc3','#87e1fe'])});
    }
    for(let i=0;i<115;i++)motes.push({a:rand()*TAU,p:rand(),r:rand()*11+6});
  }
  spruce();
  // Taper the last needles into the base of the star.
  ink.save();
  ink.globalCompositeOperation='destination-in';
  const tip=ink.createLinearGradient(0,106,0,146);
  tip.addColorStop(0,'#0000');tip.addColorStop(1,'#000');
  ink.fillStyle=tip;ink.fillRect(-350,0,700,800);
  ink.restore();
  function paint(ms){
    const t=ms/1000;
    const growth=clamp(t/3.85),front=745-growth*656;
    const crown=clamp((t-3.71)/.58);
    ctx.clearRect(-350,0,700,800);
    ctx.save();
    ctx.globalAlpha=clamp(t*2)*.86;
    ctx.scale(1,.103);halo(ctx,0,7100,311,'#ffcb6a');ctx.restore();
    for(let i=0;i<3;i++){
      ctx.beginPath();ctx.ellipse(0,719,241+i*21,20+6*i,-.017,0,clamp(t*1.2-i*.2)*TAU);
      ctx.lineWidth=i===1?2:.8;ctx.strokeStyle=['#ffcc607d','#ffdd75d6','#ffca6280'][i];ctx.stroke();
    }
    ctx.save();
    ctx.drawImage(layer,-350,0,700,800);
    if(growth<1){
      const fade=ctx.createLinearGradient(0,front-42,0,front+36);
      fade.addColorStop(0,'#0000');fade.addColorStop(1,'#000');
      ctx.globalCompositeOperation='destination-in';
      ctx.fillStyle=fade;ctx.fillRect(-350,0,700,800);
    }
    ctx.restore();
    for(const l of lights){
      const on=clamp((l.y-front+3)/62);
      if(!on)continue;
      const intensity=.78+.22*sin(l.phase+4*t);
      ctx.globalAlpha=on*intensity;
      halo(ctx,l.x,l.y,l.size*7.5,l.shade);
      disc(ctx,l.x,l.y,l.size*intensity,white);
      if(l.size>3&&intensity>.92)twinkle(ctx,l.x,l.y,l.size*2.5);
    }
    ctx.globalAlpha=1;
    for(const d of decorations){
      const on=clamp((d.y-front)/72);
      if(!on)continue;
      const x=d.x+(1-on)*(d.x<0?-80:80),y=d.y-45*(1-on);
      ctx.globalAlpha=on;
      const r=d.r*on*(1+.12*sin(on*Math.PI));
      if(d.kind===0||d.kind===4){
        halo(ctx,x,y,r*2.3,d.kind===4?'#ffb943':'#97d3ff');
        if(d.kind===4)star(ctx,x,y,r,.21*sin(t+d.phase));
        else crystal(ctx,x,y,r,t*.33+d.phase);
      } else bauble(ctx,x,y,r,d.kind!==3);
    }
    ctx.globalAlpha=1;
    // A comet follows a narrowing helix. Far particles disappear behind
    // the branches, while the near arc casts light on the new needles.
    for(let i=0;i<100;i++){
      const p=t/3.85-i*.001;
      if(p<0||p>1)continue;
      const a=TAU*(p*4.75+.14),r=286*(1-p)+4;
      const x=sin(a)*r,y=735-p*634+cos(a)*r*.077;
      ctx.globalAlpha=(1-i/100)*(.72+.28*cos(a));
      if(i%5===0)halo(ctx,x,y,48-i*.38,'#ffad27');
      disc(ctx,x,y,5.5-i*.05,'#fffcc4');
      if(i===0)twinkle(ctx,x,y,28);
    }
    for(const m of motes){
      const p=(m.p+t*.113)%1, a=m.a+t*.59, r=86+219*(1-p);
      const x=r*sin(a),y=736-p*619+cos(a)*r*.09;
      if(y<front-50 || (cos(a)<0&&Math.abs(x)<r*.83))continue;
      ctx.globalAlpha=clamp((y-front+60)/80)*(.65+.31*sin(m.a+3*t))*sin(p*Math.PI);
      if(m.r>15)crystal(ctx,x,y,m.r*.79,m.a+t*.46);
      else if(m.r>12)star(ctx,x,y,m.r*.64,a);
      else twinkle(ctx,x,y,m.r*.95);
    }
    ctx.globalAlpha=1;
    if(crown>0){
      const s=(1-(1-crown)**3)+.16*sin(crown*Math.PI);
      ctx.globalAlpha=crown;
      halo(ctx,0,104,(141+13*sin(t*4))*s,'#ffad35');
      star(ctx,0,104,54*s,(1-crown)*1.22);
      twinkle(ctx,-6,92,10+5*sin(t*5));
      ctx.globalAlpha=1;
      const pulse=clamp((t-3.99)/1.35);
      if(pulse>0&&pulse<1)for(let i=0;i<47;i++){
        const a=i*TAU/47, d=(1-(1-pulse)**3)*(69+100*(i%5)/5);
        ctx.globalAlpha=sin(pulse*Math.PI);
        twinkle(ctx,sin(a)*d,104+cos(a)*d*.62+30*pulse,4+i%9);
      }
    }
    ctx.globalAlpha=1;
  }
  return paint;
}
