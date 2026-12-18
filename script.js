// ===== FASES: tudo que o jogo ensina fica nestes dados =====
const NIVEIS=[
 {ic:"🔍",t:"Controle de Qualidade",
  c:"Na indústria, sensores e câmeras de visão inspecionam cada peça. Peças com defeito são retiradas da linha para evitar desperdício e reclamações de clientes.",
  fato:"Visão computacional faz inspeção em alta velocidade e é uma das bases da Indústria 4.0.",
  btns:[["ok","✅ Aprovar"],["no","❌ Rejeitar"]],
  tipos:[["🍾","Garrafa ok","ok"],["🥫","Lata ok","ok"],["🧴","Frasco ok","ok"],["💥","Trincada","no"],["🕳️","Furada","no"],["🫥","Sem rótulo","no"]],
  leitura:a=>"👁️ Câmera de visão: "+(a==="ok"?"peça dentro do padrão":"DEFEITO detectado"),
  vel:16,gap:1800,meta:12},
 {ic:"🧲",t:"Sensor Indutivo",
  c:"O sensor indutivo detecta apenas metais, sem tocar na peça. O capacitivo detecta também plástico, líquidos e pó. Aqui o indutivo separa metal de plástico.",
  fato:"Sensores indutivos não têm contato físico, por isso quase não se desgastam e duram muito.",
  btns:[["m","🧲 Caixa Metal"],["p","🧴 Caixa Plástico"]],
  tipos:[["🔩","Parafuso","m"],["🥫","Lata de aço","m"],["⚙️","Engrenagem","m"],["🧴","Frasco PET","p"],["🪣","Balde","p"],["🧸","Brinquedo","p"]],
  leitura:a=>"🧲 Indutivo: "+(a==="m"?"ACIONADO (metal)":"livre (não metal)"),
  vel:20,gap:1500,meta:14},
 {ic:"🛑",t:"Segurança em Primeiro Lugar",
  c:"Máquinas precisam de proteção. O botão de emergência usa contato NF (normalmente fechado) e corta a energia com segurança. A NR-12 trata da segurança em máquinas e equipamentos.",
  fato:"Cortinas de luz e botões de emergência existem para proteger pessoas: nenhuma produção vale um acidente.",
  btns:[["m","🧲 Metal"],["p","🧴 Plástico"],["e","🛑 PARAR"]],
  tipos:[["🔩","Parafuso","m"],["🥫","Lata de aço","m"],["🧴","Frasco PET","p"],["🧸","Brinquedo","p"],["🖐️","Mão na esteira!","e"],["🔥","Fogo no painel!","e"]],
  perigo:["e"],
  leitura:a=>a==="e"?"⚠️ Cortina de luz: INVADIDA! Aperte PARAR":a==="m"?"🧲 Indutivo: ACIONADO (metal)":"🧲 Indutivo: livre (não metal)",
  vel:24,gap:1300,meta:16}
];
const S={pts:0,base:0,vidas:3,n:0,combo:0,ac:0,sp:0,fila:[],run:false,last:0,acc:0};
const $=s=>document.querySelector(s),app=$("#app");
let best=0;try{best=+localStorage.getItem("linha_best")||0}catch(e){}
const rnd=a=>a[Math.floor(Math.random()*a.length)];

function hud(){
  $("#hP").innerHTML=S.pts+"<small>pontos</small>";
  $("#hN").innerHTML=(S.n+1)+"/3<small>fase</small>";
  $("#hC").innerHTML="x"+Math.min(1+Math.floor(S.combo/3),5)+"<small>combo</small>";
  $("#hL").innerHTML=("❤".repeat(Math.max(S.vidas,0))||"💀")+"<small>vidas</small>";
}
function inicio(){
  Object.assign(S,{pts:0,n:0,combo:0});hud();
  app.innerHTML=`<div class="card"><p class="tag">INDÚSTRIA 4.0</p><h1>🏭 Linha de Produção</h1>
  <p>Você assumiu o turno na esteira! Peças chegam sem parar e você decide o que fazer com cada uma. Aprenda como sensores e a segurança funcionam na prática.</p>
  <ul><li>🔍 Fase 1: controle de qualidade</li><li>🧲 Fase 2: sensor indutivo</li><li>🛑 Fase 3: segurança</li></ul>
  <p>Recorde neste aparelho: <b>${best}</b> pontos</p>
  <button class="btn" onclick="briefing()">▶ Começar turno</button></div>`;
}
function briefing(){
  const N=NIVEIS[S.n];hud();
  app.innerHTML=`<div class="card"><p class="tag">FASE ${S.n+1}</p><h2>${N.ic} ${N.t}</h2>
  <p>${N.c}</p><div class="box"><b>Como jogar:</b> a peça com brilho é a da vez. Toque no botão certo antes que ela saia da esteira. Erros e peças perdidas custam uma vida.</div>
  <button class="btn" onclick="jogar()">Ligar esteira ▶</button></div>`;
}
function jogar(){
  const N=NIVEIS[S.n];
  Object.assign(S,{vidas:3,base:S.pts,combo:0,ac:0,sp:0,fila:[],acc:N.gap,run:true,last:0});hud();
  app.innerHTML=`<div class="stage" id="stage"><div class="zone"></div><div class="belt"></div><div id="alerta"></div></div>
  <div class="read" id="read">Aguardando peça…</div>
  <div class="row">${N.btns.map(b=>`<button class="${b[0]==="e"?"e":""}" onclick="press('${b[0]}')">${b[1]}</button>`).join("")}</div>`;
  requestAnimationFrame(loop);
}
function loop(t){
  if(!S.run)return;const N=NIVEIS[S.n],dt=S.last?Math.min(t-S.last,50):16;S.last=t;
  S.acc+=dt;
  if(S.sp<N.meta&&S.acc>=N.gap){S.acc=0;S.sp++;spawn(N)}
  for(const it of S.fila){
    if(it.done)continue;it.x+=N.vel*dt/1000;it.el.style.left=it.x+"%";
    if(it.x>=106){it.done=true;it.el.remove();perde("Peça perdida!")}
  }
  S.fila=S.fila.filter(i=>!i.done||i.el.isConnected);
  mark();
  if(S.vidas<=0)return fimFase(false);
  if(S.sp>=N.meta&&S.fila.every(i=>i.done))return fimFase(true);
  requestAnimationFrame(loop);
}
function spawn(N){
  let pool=N.tipos;
  if(N.perigo)pool=Math.random()<.25?N.tipos.filter(x=>x[2]==="e"):N.tipos.filter(x=>x[2]!=="e");
  const t=rnd(pool),el=document.createElement("div");
  el.className="it";el.innerHTML=`<b>${t[0]}</b><small>${t[1]}</small>`;el.style.left="-8%";
  $("#stage").appendChild(el);S.fila.push({t,el,x:-8,done:false});
}
function alvo(){let a=null;for(const i of S.fila)if(!i.done&&i.x>4&&(!a||i.x>a.x))a=i;return a}
function mark(){
  const a=alvo();S.fila.forEach(i=>i.el.classList.toggle("tgt",i===a));
  const r=$("#read");if(r)r.textContent=a?NIVEIS[S.n].leitura(a.t[2]):"Aguardando peça…";
}
function press(id){
  if(!S.run)return;const a=alvo();if(!a)return;
  a.done=true;
  if(id===a.t[2]){
    S.combo++;S.ac++;S.pts+=10*Math.min(1+Math.floor(S.combo/3),5);
    a.el.classList.add("up");flash(id==="e"?"🛑 PARADA DE EMERGÊNCIA!":S.combo>2?"🔥 Combo!":"Boa!",true);
    if(id==="e"){const s=$("#stage");s.classList.remove("estop");void s.offsetWidth;s.classList.add("estop")}
  }else{a.el.classList.add("bad");perde(id==="e"?"Era só uma peça!":a.t[2]==="e"?"PERIGO ignorado!":"Peça errada!")}
  setTimeout(()=>a.el.remove(),350);hud();
}
function perde(m){S.vidas--;S.combo=0;flash(m,false);hud();if(navigator.vibrate)try{navigator.vibrate(80)}catch(e){}}
function flash(m,ok){const a=$("#alerta");if(!a)return;a.textContent=m;a.className="on "+(ok?"ok":"no");clearTimeout(flash.t);flash.t=setTimeout(()=>a.className="",700)}

function fimFase(venceu){
  S.run=false;const N=NIVEIS[S.n],pc=S.ac/N.meta;
  if(!venceu){
    S.pts=S.base;hud();
    app.innerHTML=`<div class="card"><p class="tag">FÁBRICA PARADA</p><h2>Acabaram as vidas 😵</h2>
    <p>Releia a dica: ${N.c}</p>
    <button class="btn" onclick="jogar()">🔁 Tentar a fase de novo</button></div>`;return;
  }
  const est=pc>=.9?3:pc>=.7?2:1;S.pts+=est*20;hud();
  app.innerHTML=`<div class="card"><p class="tag">FASE ${S.n+1} CONCLUÍDA</p><h2>${N.ic} ${N.t}</h2>
  <div class="stars">${"⭐".repeat(est)}</div>
  <p>Acertos: <b>${S.ac}</b> de ${N.meta} · Bônus de estrelas: +${est*20}</p>
  <div class="box">💡 <b>Você sabia?</b> ${N.fato}</div>
  <button class="btn" onclick="${S.n<2?"proxima()":"final()"}">${S.n<2?"Próxima fase ➜":"Ver resultado 🏆"}</button></div>`;
}
function proxima(){S.n++;briefing()}
function final(){
  if(S.pts>best){best=S.pts;try{localStorage.setItem("linha_best",best)}catch(e){}}
  const tit=S.pts>=700?"Engenheiro(a) de Produção 🏆":S.pts>=450?"Técnico(a) de Automação ⚙️":"Aprendiz de Fábrica 🔧";
  app.innerHTML=`<div class="card"><p class="tag">TURNO ENCERRADO</p><h2>${tit}</h2>
  <div class="stars">🏭</div><p style="text-align:center;font-size:24px"><b>${S.pts}</b> pontos<br><small style="font-size:13px;color:var(--mut)">Recorde: ${best}</small></p>
  <p>Você aprendeu sobre inspeção de qualidade, sensor indutivo e segurança com botão de emergência.</p>
  <button class="btn" onclick="inicio()">🔁 Jogar de novo</button></div>`;
}
inicio();
