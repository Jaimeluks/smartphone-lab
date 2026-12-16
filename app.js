const phones = [
 {id:"iphone15",brand:"Apple",name:"iPhone 15",chip:"A16 Bionic",gpu:"Apple GPU",ram:"6 GB",battery:"3.349 mAh",base:60,thermal:0.85,source:"Base demonstrativa — validar com fontes independentes."},
 {id:"x5pro",brand:"Xiaomi",name:"POCO X5 Pro 5G",chip:"Snapdragon 778G",gpu:"Adreno 642L",ram:"6 / 8 GB",battery:"5.000 mAh",base:55,thermal:0.92,source:"Base demonstrativa — validar com fontes independentes."},
 {id:"f5",brand:"Xiaomi",name:"POCO F5 5G",chip:"Snapdragon 7+ Gen 2",gpu:"Adreno 725",ram:"8 / 12 GB",battery:"5.000 mAh",base:75,thermal:0.88,source:"Base demonstrativa — validar com fontes independentes."}
];
const $ = id => document.getElementById(id);
let timer=null, elapsed=0, running=false;
function renderPhones(){
 const query=$("search").value.toLowerCase(), brand=$("brand-filter").value;
 const filtered=phones.filter(p=>(p.name+" "+p.brand).toLowerCase().includes(query)&&(brand==="all"||p.brand===brand));
 $("phone-count").textContent=`${filtered.length} modelo(s)`;
 $("phone-grid").innerHTML=filtered.map(p=>`<article class="device-card"><div class="device-top"><div class="device-icon">▣</div><span class="tag">${p.brand}</span></div><h3>${p.name}</h3><p>${p.chip}</p><div class="specs"><div><span>GPU</span><b>${p.gpu}</b></div><div><span>Memória</span><b>${p.ram}</b></div><div><span>Bateria</span><b>${p.battery}</b></div><div><span>Processador</span><b>${p.chip}</b></div></div><button class="choose-btn" data-id="${p.id}">Usar no simulador ↗</button></article>`).join("")||'<p>Nenhum celular encontrado.</p>';
 document.querySelectorAll(".choose-btn").forEach(b=>b.addEventListener("click",()=>{$("device-select").value=b.dataset.id;$("simulador").scrollIntoView({behavior:"smooth"});resetSim()}));
}
function setup(){
 const brands=[...new Set(phones.map(p=>p.brand))];
 brands.forEach(b=>$("brand-filter").add(new Option(b,b)));
 phones.forEach(p=>$("device-select").add(new Option(p.name,p.id)));
 renderPhones();
}
function calculate(){
 const p=phones.find(x=>x.id===$("device-select").value)||phones[0];
 const game=$("game-select").value, quality=$("quality-select").value, ambient=+$("ambient").value;
 const gameFactor={light:1.12,battle:.88,heavy:.57}[game], qualityFactor={low:1.18,medium:1,high:.78,ultra:.58}[quality];
 const heatLoad={light:0.65,battle:1,heavy:1.25}[game], qualityHeat={low:.75,medium:1,high:1.2,ultra:1.42}[quality];
 const fps=Math.max(12,Math.min(120,Math.round(p.base*gameFactor*qualityFactor)));
 const cpu=Math.min(99,Math.round((35+heatLoad*25+qualityHeat*9)*(p.base/65)));
 const gpu=Math.min(99,Math.round((25+heatLoad*35+qualityHeat*13)*(p.base/65)));
 const temp=+(ambient+8+heatLoad*5+qualityHeat*3+(cpu+gpu)/45*p.thermal).toFixed(1);
 const battery=Math.max(1,Math.round((1.5+heatLoad*1.8+qualityHeat*1.1)*(1+(ambient-25)*.012)));
 const stability=Math.max(55,Math.min(99,Math.round(100-(temp>42?(temp-42)*2.3:0)-Math.max(0,60-fps)*.25)));
 return {fps,cpu,gpu,temp,battery,stability};
}
function paint(){
 const r=calculate();
 $("fps").textContent=r.fps; $("temp").textContent=r.temp+" °C"; $("battery").textContent="-"+r.battery+"%/h"; $("stability").textContent=r.stability+"%";
 $("cpu").textContent=r.cpu+"%";$("gpu").textContent=r.gpu+"%";$("cpu-bar").style.width=r.cpu+"%";$("gpu-bar").style.width=r.gpu+"%";
 $("fps-status").textContent=running?"Simulação em andamento":"Estimativa calculada";
 $("scene-title").textContent=running?"Sessão de jogo simulada":"Prévia do cenário";
 $("scene").classList.toggle("active",running);
 $("hero-fps").textContent=r.fps;
}
function start(){if(running)return;running=true;elapsed=0;$("start-btn").textContent="Ⅱ Pausar simulação";paint();timer=setInterval(()=>{elapsed++;const r=calculate();const extra=Math.min(5,Math.floor(elapsed/12));$("temp").textContent=(r.temp+extra*.2).toFixed(1)+" °C";if(elapsed%5===0){const batt=Math.max(1,r.battery+Math.floor(elapsed/30));$("battery").textContent="-"+batt+"%/h"}},1000)}
function pause(){running=false;clearInterval(timer);timer=null;$("start-btn").textContent="▶ Continuar simulação";paint()}
function resetSim(){pause();elapsed=0;$("start-btn").textContent="▶ Iniciar simulação";$("fps").textContent="—";$("temp").textContent="—";$("battery").textContent="—";$("stability").textContent="—";$("cpu").textContent="—";$("gpu").textContent="—";$("cpu-bar").style.width="0";$("gpu-bar").style.width="0";$("fps-status").textContent="Aguardando início";$("scene-title").textContent="Aguardando simulação"}
$("search").addEventListener("input",renderPhones);$("brand-filter").addEventListener("change",renderPhones);
["device-select","game-select","quality-select","ambient"].forEach(id=>$(id).addEventListener("input",()=>{if(running){pause()}paint()}));
$("ambient").addEventListener("input",()=>{$("ambient-output").textContent=$("ambient").value+" °C"});
$("start-btn").addEventListener("click",()=>running?pause():start());$("reset-btn").addEventListener("click",resetSim);
setup();resetSim();
