(() => {
  const $ = id => document.getElementById(id);
  const SIM_SECONDS_PER_REAL_SECOND = 4;
  const MAX_LOG = 80;
  let lambda = 0.8, mu = 1.0, speed = SIM_SECONDS_PER_REAL_SECOND;
  let running = false, timer = null, simTime = 0, arrivals = 0, served = 0, nextId = 1;
  let queue = [], serving = null, totalWait = 0, busyTime = 0, events = [];
  let lastTick = null, nextArrival = Infinity, nextDeparture = Infinity;

  const exponential = rate => -Math.log(1 - Math.random()) / rate;
  const log = msg => { events.push(`[${simTime.toFixed(2)} min] ${msg}`); if(events.length > MAX_LOG) events.shift(); };
  const startService = () => {
    if (!serving && queue.length) {
      serving = queue.shift();
      serving.serviceStart = simTime;
      nextDeparture = simTime + exponential(mu);
      log(`Guest #${serving.id} began boarding (wait: ${(simTime-serving.arrivalTime).toFixed(2)} min).`);
    }
  };
  function eventStep() {
    if (nextArrival <= nextDeparture) {
      simTime = nextArrival;
      const guest = {id:nextId++, arrivalTime:simTime}; arrivals++;
      log(`Guest #${guest.id} arrived.`);
      if (serving) { queue.push(guest); log(`Guest #${guest.id} joined the line (${queue.length} waiting).`); }
      else { serving=guest; serving.serviceStart=simTime; nextDeparture=simTime+exponential(mu); log(`Guest #${guest.id} started boarding immediately.`); }
      nextArrival = simTime + exponential(lambda);
    } else {
      simTime = nextDeparture;
      if(serving) { totalWait += serving.serviceStart-serving.arrivalTime; served++; log(`Guest #${serving.id} boarded and departed.`); }
      serving=null; nextDeparture=Infinity; startService();
    }
  }
  function advance(dt) {
    const end = simTime + dt;
    while(nextArrival <= end || nextDeparture <= end) {
      const eventTime = Math.min(nextArrival, nextDeparture);
      if(serving) busyTime += Math.max(0, eventTime - simTime);
      eventStep();
    }
    if(serving) busyTime += Math.max(0, end - simTime);
    simTime=end;
  }
  function tick() {
    if(!running) return;
    const now=performance.now();
    const dt=lastTick===null?0:((now-lastTick)/1000)*speed;
    lastTick=now;
    if(dt>0) advance(dt);
    render();
  }
  function render() {
    $('queueLength').textContent=queue.length; $('arrivals').textContent=arrivals; $('served').textContent=served;
    $('averageWait').textContent=served?(totalWait/served).toFixed(2):'0.00'; $('simTime').textContent=simTime.toFixed(2);
    $('utilization').textContent=simTime>0?`${Math.min(100,busyTime/simTime*100).toFixed(1)}%`:'0%';
    $('serverStatus').textContent=serving?'Boarding guest':'Idle';
    $('serving').textContent=serving?`Guest #${serving.id} · ${(simTime-serving.serviceStart).toFixed(2)} min elapsed`:'No guest boarding';
    $('lineCount').textContent=`${queue.length} waiting`;
    $('line').innerHTML=queue.length?queue.map(g=>`<div class="guest" aria-label="Guest ${g.id} waiting">🧍<span>#${g.id}</span></div>`).join(''):'<div class="empty">No guests waiting — guests are either boarding or the line is empty.</div>';
    $('events').innerHTML=events.slice().reverse().map(e=>`<li>${escapeHtml(e)}</li>`).join('')||'<li>Ready to simulate. Press Start.</li>';
    $('start').disabled=running; $('pause').disabled=!running;
    $('stability').textContent=lambda<mu?'With the current rates, the queue is stable in the long run (λ < μ).':'Arrival rate meets or exceeds service rate (λ ≥ μ); the line can grow without bound.';
  }
  function escapeHtml(s){return s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
  function begin() { if(running)return; running=true; lastTick=performance.now(); timer=setInterval(tick,100); render(); }
  function pause(){running=false;lastTick=null;if(timer){clearInterval(timer);timer=null;}render();}
  function reset(){pause();simTime=0;arrivals=0;served=0;nextId=1;queue=[];serving=null;totalWait=0;busyTime=0;events=[];nextArrival=exponential(lambda);nextDeparture=Infinity;log('Simulation reset. Ready to run.');render();}
  function applyRates(){const l=parseFloat($('lambda').value),m=parseFloat($('mu').value);if(!Number.isFinite(l)||!Number.isFinite(m)||l<=0||m<=0||l>20||m>20){log('Rates must be between 0.01 and 20.');render();return;}pause();lambda=l;mu=m;reset();log(`Rates applied: λ=${lambda.toFixed(2)}, μ=${mu.toFixed(2)} per minute.`);render();}
  $('start').addEventListener('click',begin);$('pause').addEventListener('click',pause);$('reset').addEventListener('click',reset);$('apply').addEventListener('click',applyRates);
  $('speed').addEventListener('change',e=>{speed=Number(e.target.value);});
  reset();
  // Expose the model's pure probability helper for optional automated tests.
  window.MM1Simulation={exponential, getState:()=>({lambda,mu,simTime,arrivals,served,queue:queue.slice(),serving,averageWait:served?totalWait/served:0})};
})();
