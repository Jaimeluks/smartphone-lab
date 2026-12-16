
const phones = [
  {id:"iphone15",brand:"Apple",name:"iPhone 15",chip:"A16 Bionic",gpu:"Apple GPU",ram:"6 GB",battery:"3.349 mAh",base:60,thermal:0.85,source:"Base demonstrativa — validar com fontes independentes."},
  {id:"x5pro",brand:"Xiaomi",name:"POCO X5 Pro 5G",chip:"Snapdragon 778G",gpu:"Adreno 642L",ram:"6 / 8 GB",battery:"5.000 mAh",base:55,thermal:0.92,source:"Base demonstrativa — validar com fontes independentes."},
  {id:"f5",brand:"Xiaomi",name:"POCO F5 5G",chip:"Snapdragon 7+ Gen 2",gpu:"Adreno 725",ram:"8 / 12 GB",battery:"5.000 mAh",base:75,thermal:0.88,source:"Base demonstrativa — validar com fontes independentes."}
];

const $ = id => document.getElementById(id);

function on(id,event,callback){
  const element = $(id);
  if(element) element.addEventListener(event,callback);
}

function setText(id,value){
  const element = $(id);
  if(element) element.textContent = value;
}

let timer = null;
let gameTimer = null;
let elapsed = 0;
let running = false;
let playerPosition = 0;
let score = 0;
let jumping = false;

function renderPhones(){
  const search = $("search");
  const brandFilter = $("brand-filter");
  const grid = $("phone-grid");

  if(!search || !brandFilter || !grid) return;

  const query = search.value.toLowerCase();
  const brand = brandFilter.value;

  const filtered = phones.filter(p =>
    (p.name + " " + p.brand).toLowerCase().includes(query) &&
    (brand === "all" || p.brand === brand)
  );

  setText("phone-count",`${filtered.length} modelo(s)`);

  grid.innerHTML = filtered.map(p => `
    <article class="device-card">
      <div class="device-top">
        <div class="device-icon">▣</div>
        <span class="tag">${p.brand}</span>
      </div>
      <h3>${p.name}</h3>
      <p>${p.chip}</p>
      <div class="specs">
        <div><span>GPU</span><b>${p.gpu}</b></div>
        <div><span>Memória</span><b>${p.ram}</b></div>
        <div><span>Bateria</span><b>${p.battery}</b></div>
        <div><span>Processador</span><b>${p.chip}</b></div>
      </div>
      <button class="choose-btn" data-id="${p.id}">
        Usar no simulador ↗
      </button>
    </article>
  `).join("") || "<p>Nenhum celular encontrado.</p>";

  document.querySelectorAll(".choose-btn").forEach(button => {
    button.addEventListener("click",() => {
      const device = $("device-select");
      if(device) device.value = button.dataset.id;

      const simulator = $("simulador");
      if(simulator) simulator.scrollIntoView({behavior:"smooth"});

      resetSim();
    });
  });
}

function setup(){
  const brandFilter = $("brand-filter");
  const deviceSelect = $("device-select");

  if(brandFilter){
    phones.forEach(p => {
      if(![...brandFilter.options].some(o => o.value === p.brand)){
        brandFilter.add(new Option(p.brand,p.brand));
      }
    });
  }

  if(deviceSelect){
    phones.forEach(p => {
      if(![...deviceSelect.options].some(o => o.value === p.id)){
        deviceSelect.add(new Option(p.name,p.id));
      }
    });
  }

  renderPhones();
}

function calculate(){
  const device = $("device-select");
  const gameSelect = $("game-select");
  const qualitySelect = $("quality-select");
  const ambientSelect = $("ambient");

  const p = phones.find(x => x.id === (device?.value || "iphone15")) || phones[0];
  const game = gameSelect?.value || "battle";
  const quality = qualitySelect?.value || "medium";
  const ambient = Number(ambientSelect?.value || 25);

  const gameFactor = {light:1.12,battle:0.88,heavy:0.57}[game] || 1;
  const qualityFactor = {low:1.18,medium:1,high:0.78,ultra:0.58}[quality] || 1;

  const heatLoad = {light:0.65,battle:1,heavy:1.25}[game] || 1;
  const qualityHeat = {low:0.75,medium:1,high:1.2,ultra:1.42}[quality] || 1;

  const fps = Math.max(12,Math.min(120,Math.round(p.base*gameFactor*qualityFactor)));
  const cpu = Math.min(99,Math.round((35+heatLoad*25+qualityHeat*9)*(p.base/65)));
  const gpu = Math.min(99,Math.round((25+heatLoad*35+qualityHeat*13)*(p.base/65)));

  const temp = +(ambient+8+heatLoad*5+qualityHeat*3+(cpu+gpu)/45*p.thermal).toFixed(1);

  const battery = Math.max(1,Math.round(
    (1.5+heatLoad*1.8+qualityHeat*1.1)*(1+(ambient-25)*0.012)
  ));

  const stability = Math.max(55,Math.min(99,
    Math.round(100-(temp>42?(temp-42)*2.3:0)-Math.max(0,60-fps)*0.25)
  ));

  return {fps,cpu,gpu,temp,battery,stability};
}

function paint(){
  const r = calculate();

  setText("fps",r.fps);
  setText("temp",r.temp+" °C");
  setText("battery","-"+r.battery+"%/h");
  setText("stability",r.stability+"%");
  setText("cpu",r.cpu+"%");
  setText("gpu",r.gpu+"%");

  if($("cpu-bar")) $("cpu-bar").style.width = r.cpu+"%";
  if($("gpu-bar")) $("gpu-bar").style.width = r.gpu+"%";

  setText("fps-status",running?"Simulação em andamento":"Estimativa calculada");
  setText("scene-title",running?"Sessão de jogo simulada":"Prévia do cenário");
  setText("hero-fps",r.fps);

  if($("scene")) $("scene").classList.toggle("active",running);
}

function start(){
  if(running) return;

  running = true;
  elapsed = 0;

  const button = $("start-btn");
  if(button) button.textContent = "Ⅱ Pausar simulação";

  paint();

  timer = setInterval(() => {
    elapsed++;

    const r = calculate();
    const extra = Math.min(5,Math.floor(elapsed/12));

    setText("temp",(r.temp+extra*0.2).toFixed(1)+" °C");

    if(elapsed%5 === 0){
      const battery = Math.max(1,r.battery+Math.floor(elapsed/30));
      setText("battery","-"+battery+"%/h");
    }
  },1000);

  gameTimer = setInterval(createObject,1800);

  setText("game-message","Jogo iniciado! Desvie dos obstáculos.");
}

function pause(){
  running = false;

  clearInterval(timer);
  clearInterval(gameTimer);

  timer = null;
  gameTimer = null;

  const button = $("start-btn");
  if(button) button.textContent = "▶ Continuar simulação";

  paint();
  setText("game-message","Simulação pausada.");
}

function resetSim(){
  if(running) pause();

  running = false;
  elapsed = 0;
  score = 0;
  playerPosition = 0;
  jumping = false;

  clearInterval(timer);
  clearInterval(gameTimer);
  timer = null;
  gameTimer = null;

  const button = $("start-btn");
  if(button) button.textContent = "▶ Iniciar simulação";

  setText("fps","—");
  setText("temp","—");
  setText("battery","—");
  setText("stability","—");
  setText("cpu","—");
  setText("gpu","—");
  setText("fps-status","Aguardando início");
  setText("scene-title","Aguardando simulação");
  setText("game-message","Use os controles para movimentar o personagem.");

  if($("cpu-bar")) $("cpu-bar").style.width = "0";
  if($("gpu-bar")) $("gpu-bar").style.width = "0";

  const player = $("player");
  if(player){
    player.style.left = "50%";
    player.style.marginLeft = "0px";
    player.classList.remove("jumping");
  }

  const scene = $("scene");
  if(scene){
    scene.querySelectorAll(".game-obstacle,.game-coin").forEach(o => o.remove());
    scene.classList.remove("active");
  }
}

function movePlayer(direction){
  if(!running) return;

  playerPosition += direction*35;
  playerPosition = Math.max(-120,Math.min(120,playerPosition));

  const player = $("player");
  if(player){
    player.style.left = "50%";
    player.style.marginLeft = playerPosition+"px";
  }
}

function jump(){
  if(!running || jumping) return;

  const player = $("player");
  if(!player) return;

  jumping = true;
  player.classList.add("jumping");

  setTimeout(() => {
    player.classList.remove("jumping");
    jumping = false;
  },650);
}

function createObject(){
  const scene = $("scene");
  if(!scene || !running) return;

  const isCoin = Math.random() > 0.55;
  const object = document.createElement("div");

  object.className = isCoin ? "game-coin" : "game-obstacle";
  object.style.left = "100%";

  scene.appendChild(object);

  setTimeout(() => object.remove(),3200);

  if(isCoin){
    score++;
    setText("game-message","Pontuação: "+score+" | Continue jogando!");
  }
}

// Eventos do catálogo
on("search","input",renderPhones);
on("brand-filter","change",renderPhones);

// Eventos do simulador
["device-select","game-select","quality-select","ambient"].forEach(id => {
  on(id,"input",() => {
    if(running) pause();
    paint();
  });
});

on("ambient","input",() => {
  const ambient = $("ambient");
  setText("ambient-output",ambient.value+" °C");
});

on("start-btn","click",() => running ? pause() : start());
on("reset-btn","click",resetSim);

// Controles do jogo
on("left-btn","click",() => movePlayer(-1));
on("right-btn","click",() => movePlayer(1));
on("jump-btn","click",jump);

// Inicialização
setup();
resetSim();
