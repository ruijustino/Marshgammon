'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');
const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
// The DOM test double exercises actual UI bindings and engine transitions, not rendered layout.
function harness({humans=2, seats=6, storage=true}={}) {
  const elements={}, names=Array.from({length:humans},(_,i)=>({value:i===0?'Rui':'Friend '+i})), timers=new Map(), memory=new Map();
  let timerId=0;
  function el(id) {
    if(!elements[id]){
      const cls=new Set(id==='game'?['hide']:[]);
      elements[id]={id,value:id==='humanCount'?String(humans):id==='seatCount'?String(seats):'',hidden:true,innerHTML:'',textContent:'',disabled:false,options:[2,3,4,5,6].map(value=>({value:String(value)})),classList:{add(x){cls.add(x)},remove(x){cls.delete(x)},toggle(x,on){if(on)cls.add(x);else cls.delete(x)},contains(x){return cls.has(x)}},querySelectorAll(){return[]},querySelector(){return null},focus(){},setAttribute(){},contains(){return true}};
    }
    return elements[id];
  }
  const context=vm.createContext({
    console,document:{getElementById:el,querySelectorAll:s=>s==='.name-input'?names:[],addEventListener(){}},
    localStorage:{setItem:(k,v)=>{if(!storage)throw Error('Storage disabled');memory.set(k,v)},getItem:k=>{if(!storage)throw Error('Storage disabled');return memory.get(k)||null}},
    setTimeout:f=>{timers.set(++timerId,f);return timerId}, clearTimeout:id=>timers.delete(id)
  });
  vm.runInContext(script,context);
  return {el,run:code=>vm.runInContext(code,context),timers,memory};
}
test('setup and guaranteed opening VHS: play, see result, then manually throw dice',()=>{
  const {el,run}=harness();
  assert.equal((el('previewBoard').innerHTML.match(/class="tile/g)||[]).length,30);
  assert.equal(el('startBtn').disabled,false);
  el('setupForm').onsubmit({preventDefault(){}});
  assert.match(el('dialog').innerHTML,/Rui, you’re up/);
  el('readyBtn').onclick();
  assert.equal(run('state.phase'),'tape');
  assert.match(el('dialog').innerHTML,/Barney’s VHS has arrived!/);
  assert.equal(run('state.dice'),null);
  assert.equal(run('readSave().phase'),'tape');
  el('modalPlayTape').onclick();
  assert.equal(run('state.phase'),'tapeResult');
  assert.equal(run('state.lastCards.length'),2);
  assert.match(el('dialog').innerHTML,/Flashback prompt/);
  assert.equal(run('readSave().phase'),'tapeResult');
  el('continueTapeBtn').onclick();
  assert.equal(run('state.phase'),'roll');
  assert.match(el('turnCard').innerHTML,/Throw dice/);
  el('rollBtn').onclick();
  assert.equal(run('state.phase'),'move');
  assert.match(el('dialog').innerHTML,/Challenge Accepted!/);
  assert.match(el('dialog').innerHTML,/Play your one-time stunt/);
  el('popupReviewBoard').onclick();assert.equal(el('modal').hidden,true);
  assert.match(el('turnCard').innerHTML,/Choose your move/);
  el('openActionBtn').onclick();assert.match(el('dialog').innerHTML,/Make your move/);
  assert.equal(run('state.tapeSeen'),true);
});
test('VHS eject gives coins, no cards, then enables throw dice',()=>{
  const {el,run}=harness({humans:1,seats:2});
  run('startGame()');el('readyBtn').onclick();
  const coins=run('current().coins');
  el('modalEjectTape').onclick();
  assert.equal(run('current().coins'),coins+3);
  assert.equal(run('state.lastCards.length'),0);
  assert.match(el('dialog').innerHTML,/Tape ejected/);
  el('continueTapeBtn').onclick();
  assert.equal(run('state.phase'),'roll');
  el('rollBtn').onclick();assert.equal(run('state.phase'),'move');
});
test('stunt, guaranteed interruption with doubles, card reveal, pass to second human and batched computers',()=>{
  const {el,run,timers}=harness();
  run('startGame()');el('readyBtn').onclick();el('modalEjectTape').onclick();el('continueTapeBtn').onclick();el('rollBtn').onclick();
  run('state.players[1].pos=6;applyStunt("swap",1)');
  assert.equal(run('state.players[0].pos'),6);
  assert.equal(run('state.players[0].stunts'),0);
  assert.equal(run('state.players[1].pos'),0);
  run('state.dice=[1,1];state.rule="blitz";applyMove(0)');
  assert.equal(run('state.phase'),'interrupt');
  assert.equal(run('state.lastCards.length'),4);
  assert.match(el('dialog').innerHTML,/Surprise interruption/);
  run('state.interrupt="gamble";chooseInterrupt(0)');
  assert.equal(run('state.phase'),'done');
  assert.equal(run('state.lastCards.length'),6);
  assert.match(el('dialog').innerHTML,/Space resolved · Chaos reveal/);
  assert.match(el('dialog').innerHTML,/The Goat/);
  el('popupPassBtn').onclick();
  assert.match(el('dialog').innerHTML,/Friend 1, you’re up/);
  el('readyBtn').onclick();
  assert.equal(run('state.phase'),'roll'); // The VHS appears only once.
  el('rollBtn').onclick();assert.equal(run('state.phase'),'move');
  run('applyMove(0);if(state.phase==="market")market(false);if(state.phase==="duel")duel(0);if(state.phase==="interrupt")chooseInterrupt(1)');
  assert.equal(run('state.phase'),'done');
  el('popupPassBtn').onclick();
  assert.equal(run('current().bot'),true);
  assert.equal(timers.size,1);
  [...timers.values()][0]();
  assert.ok(['handoff','finished'].includes(run('state.phase')));
  if(run('state.phase')==='handoff'){
    assert.equal(run('state.round'),2);
    assert.equal(run('current().name'),'Rui');
    assert.equal(run('state.cpuRecap.length'),4);
    assert.match(el('dialog').innerHTML,/While the computer rivals played/);
  }
  assert.equal(run('readSave().phase'),run('state.phase'));
});
test('board-first structure, Market popup, board review, and named landing reveal',()=>{
  const {el,run}=harness({humans:1,seats:2});
  const section=html.split('<section id="game"')[1].split('</main>')[0];
  assert.ok(section.indexOf('id="board"')<section.indexOf('id="standings"'));
  assert.ok(section.indexOf('id="standings"')<section.indexOf('id="turnCard"'));
  run('startGame()');el('readyBtn').onclick();el('modalEjectTape').onclick();el('continueTapeBtn').onclick();el('rollBtn').onclick();
  run('state.players[0].pos=0;state.dice=[1,2];applyMove(0)');
  assert.equal(run('state.phase'),'market');
  assert.match(el('dialog').innerHTML,/Market space/);
  assert.match(el('dialog').innerHTML,/Playbook/);
  el('marketReviewBtn').onclick();assert.equal(el('modal').hidden,true);
  el('openActionBtn').onclick();assert.match(el('dialog').innerHTML,/Make your deal/);
  el('popupCollectBtn').onclick();if(run('state.phase')==='interrupt')run('chooseInterrupt(1)');
  assert.equal(run('state.phase'),'done');assert.match(el('dialog').innerHTML,/Playbook/);
});
test('WHAT rule interrupts a decision without losing state, and pauses/resumes the CPU batch',()=>{
 const {el,run,timers}=harness({humans:1,seats:3});
 run('startGame()');el('readyBtn').onclick();el('modalEjectTape').onclick();el('continueTapeBtn').onclick();
 el('rollBtn').onclick();
 assert.equal(run('state.phase'),'move');
 const modal=el('dialog').innerHTML;
 el('whatInlineBtn').onclick();
 assert.equal(el('whatOverlay').hidden,false);assert.equal(run('state.phase'),'move');assert.equal(el('dialog').innerHTML,modal);
 el('whatDismiss').onclick();
 assert.equal(el('whatOverlay').hidden,true);assert.equal(run('state.phase'),'move');assert.equal(el('dialog').innerHTML,modal);
 el('popupReviewBoard').onclick();
 el('whatBtn').onclick();assert.equal(el('whatOverlay').hidden,false);el('whatDismiss').onclick();
 assert.equal(run('state.phase'),'move');assert.equal(el('modal').hidden,true);
 run('applyMove(0);if(state.phase==="market")market(false);if(state.phase==="duel")duel(1);if(state.phase==="interrupt")chooseInterrupt(1)');
 el('popupPassBtn').onclick();assert.equal(timers.size,1);
 el('whatBtn').onclick();assert.equal(timers.size,0);assert.equal(run('current().bot'),true);
 el('whatDismiss').onclick();assert.equal(timers.size,1);
 [...timers.values()][0]();assert.ok(['handoff','finished'].includes(run('state.phase')));
 assert.ok(run('state.log.some(x=>x.message.includes("WHAT?!"))'));
});
test('game starts when localStorage is blocked; rejects invalid saves',()=>{
  const a=harness({storage:false});
  assert.equal(a.el('startBtn').disabled,false);
  a.run('startGame()');a.el('readyBtn').onclick();a.el('modalEjectTape').onclick();a.el('continueTapeBtn').onclick();a.el('rollBtn').onclick();
  assert.equal(a.run('state.phase'),'move');
  const b=harness();b.memory.set('marshgammon-v2','{bad');
  assert.equal(b.run('readSave()'),null);
  b.memory.set('marshgammon-v2',JSON.stringify({version:2,players:[{},{}],turn:99,round:0,phase:'move'}));
  assert.equal(b.run('readSave()'),null);
});
test('1,000 full CPU simulations: score validity, turn equality, cap and all phase transitions',()=>{
  const {run}=harness();
  const res=JSON.parse(run(`
   render=()=>{store()};showResults=()=>{};handoff=()=>{};
   let rounds=0, events=0, chaosCards=0;
   for(let n=0;n<1000;n++){
     const seats=2+n%5,goals=shuffle(GOALS);
     state={version:2,players:Array.from({length:seats},(_,i)=>({id:i,name:'CPU '+i,bot:true,pos:0,coins:3,prestige:0,goal:goals[i].id,visited:[],duels:0,trades:0,chaos:0,stunts:1})),turn:0,round:1,phase:'roll',dice:null,finishRound:null,finisher:null,log:[],message:'',rule:'happy',lastCards:[],usedStunt:false};
     let actions=0,turns=Array(seats).fill(0);
     while(state.phase!=='finished'){
       if(++actions>5000)throw Error('Game did not finish');
       if(state.phase==='done')turns[state.turn]++;
       if(state.phase==='interrupt')events++;
       botDecision();
       for(const p of state.players){if(p.coins<0||p.prestige<0||p.pos<0||p.pos>29)throw Error('Invalid player state')}
     }
     if(!turns.every(x=>x===turns[0]))throw Error('Unequal turns');
     if(state.round>MAX_ROUNDS||state.finishRound!==null&&(state.finishRound!==state.round||state.players[state.finisher].pos!==29)||state.finishRound===null&&state.round!==MAX_ROUNDS)throw Error('Bad finish');
     if(state.players.some(p=>!Number.isInteger(points(p,true))))throw Error('Invalid final score');
     if(readSave().phase!=='finished')throw Error('Save problem');
     const ranking=sorted(true);if(ranking.some((p,i)=>i>0&&points(p,true)>points(ranking[i-1],true)))throw Error('Bad ranking');
     rounds+=state.round;chaosCards+=state.players.reduce((sum,p)=>sum+p.chaos,0);
   }
   JSON.stringify({matches:1000,averageRounds:rounds/1000,events,chaosCards})
  `));
  assert.equal(res.matches,1000);assert.ok(res.events>1000);assert.ok(res.chaosCards>1000);
  console.log('Simulation:',res);
});
test('hosted assets: manifest, icon paths, service worker syntax and unique events',()=>{
  const {run}=harness();
  assert.equal(run('CHAOS_CARDS.length'),32);
  assert.equal(run('new Set(CHAOS_CARDS.map(x=>x.title)).size'),32);
  assert.equal(run('INTERRUPTIONS.length'),10);
  const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
  for(const entry of manifest.icons)assert.ok(fs.existsSync(path.resolve(root,entry.src)));
  const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');new vm.Script(sw);
  const list=sw.match(/const FILES = \[(.*?)\]/s)[1];
  for(const asset of [...list.matchAll(/'([^']+)'/g)].map(m=>m[1]))assert.ok(fs.existsSync(path.resolve(root,asset)),asset);
});
