/* Rule regression tests against function bodies in bang.html.
 * Run: node --test tests/bang-rules.test.js
 * This extracts the real rule functions, then supplies small deterministic stubs.
 */
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const test = require("node:test");
const assert = require("node:assert/strict");
const html = fs.readFileSync(path.join(__dirname,"..","bang.html"),"utf8");

function extractFunction(name) {
  const marker = new RegExp("function\\s+"+name+"\\s*\\(");
  const match = marker.exec(html);
  assert.ok(match, "bang.html should define "+name);
  const start = match.index, open = html.indexOf("{",match.index);
  let depth=0, quote=null, escape=false, lineComment=false, blockComment=false;
  for(let i=open;i<html.length;i++) {
    const c=html[i], n=html[i+1];
    if(lineComment){if(c==="\\n")lineComment=false;continue;}
    if(blockComment){if(c==="*"&&n==="/"){blockComment=false;i++;}continue;}
    if(quote){if(escape){escape=false;continue;}if(c==="\\\\"){escape=true;continue;}if(c===quote)quote=null;continue;}
    if(c==="/"&&n==="/"){lineComment=true;i++;continue;}
    if(c==="/"&&n==="*"){blockComment=true;i++;continue;}
    if(c==="'"||c==='"'||c==="\x60"){quote=c;continue;}
    if(c==="{")depth++;
    if(c==="}"&&--depth===0)return html.slice(start,i+1);
  }
  throw new Error("Could not extract "+name);
}
function load(name, globals={}) {
  const context={...globals};
  vm.runInNewContext(extractFunction(name)+"; this.fn="+name+";",context);
  return context.fn;
}
function player(seat,role,life=4) {
  return {seat,name:"P"+seat,role,alive:true,life,maxLife:4,hand:[],inPlay:[],characterId:"",kind:"ai"};
}

test("win condition: sheriff dead with only renegade remaining is renegade victory",()=>{
  const state={status:"playing",players:[player(0,"sheriff",0),player(1,"renegade")],winner:null};
  state.players[0].alive=false;
  let result;
  const fn=load("checkWin",{alivePlayers:s=>s.players.filter(p=>p.alive),finish:(s,w,seats)=>{result={w,seats};s.status="finished";}});
  fn(state);
  assert.equal(result.w,"배신자 승리!");
  assert.deepEqual(Array.from(result.seats),[1]);
});
test("win condition: no outlaw or renegade left awards sheriff/deputy team",()=>{
  const state={status:"playing",players:[player(0,"sheriff"),player(1,"deputy")]};
  let result;
  load("checkWin",{alivePlayers:s=>s.players.filter(p=>p.alive),finish:(s,w,seats)=>{result={w,seats};s.status="finished";}})(state);
  assert.equal(result.w,"보안관과 부관 승리!");
  assert.deepEqual(Array.from(result.seats),[0,1]);
});
test("discardDown rejects wrong discard count without changing hand",()=>{
  const p=player(0,"sheriff");p.hand=[{id:1,kind:"bang"},{id:2,kind:"beer"},{id:3,kind:"missed"}];
  const state={current:0,phase:"discard",players:[p],discard:[]};
  const fn=load("discardDown",{playerAt:(s,n)=>s.players[n],checkSuzy:()=>{},nextTurn:()=>{},log:()=>{}});
  assert.match(fn(state,0,[1]),/장을 버려야/);
  assert.equal(p.hand.length,3);assert.equal(state.discard.length,0);
});
test("discardDown rejects duplicate card ids and does not duplicate a discard",()=>{
  const p=player(0,"sheriff",1);p.hand=[{id:1,kind:"bang"},{id:2,kind:"beer"},{id:3,kind:"missed"}];
  const state={current:0,phase:"discard",players:[p],discard:[]};
  const fn=load("discardDown",{playerAt:(s,n)=>s.players[n],checkSuzy:()=>{},nextTurn:()=>{},log:()=>{}});
  assert.equal(p.hand.length-p.life,2,"player must actually need to discard two cards");
  assert.match(fn(state,0,[1,1]),/중복해서 버릴 수 없습니다/);
  assert.equal(p.hand.length,3);assert.equal(state.discard.length,0);
});
test("endTurn moves to discard phase if hand exceeds life",()=>{
  const p=player(0,"sheriff",2);p.hand=[{id:1},{id:2},{id:3}];
  const state={current:0,phase:"play",pending:[],players:[p]};
  const fn=load("endTurn",{playerAt:(s,n)=>s.players[n],log:()=>{},touchDecision:()=>{}});
  assert.equal(fn(state,0),null);assert.equal(state.phase,"discard");
});
test("queueBang needs two misses against Slab and one otherwise",()=>{
  const source=player(0,"outlaw");source.characterId="slab";
  const target=player(1,"sheriff");
  const state={players:[source,target],pending:[]};
  const fn=load("queueBang",{playerAt:(s,n)=>s.players[n],barrelSave:()=>false,log:()=>{}});
  fn(state,0,1);assert.equal(state.pending[0].needed,2);
  source.characterId="";state.pending=[];
  fn(state,0,1);assert.equal(state.pending[0].needed,1);
});

test("flipCheck for Lucky Duke succeeds when either chosen flip satisfies condition",()=>{
  const p=player(0,"sheriff");p.characterId="lucky";
  const state={players:[p],discard:[],logs:[]};
  const cards=[{suit:"spades",rank:4},{suit:"hearts",rank:8}];
  const fn=load("flipCheck",{playerAt:(s,n)=>s.players[n],drawCards:()=>cards,log:(s,m)=>s.logs.push(m),suitLabel:s=>s,rankLabel:r=>String(r)});
  assert.equal(fn(state,0,c=>c.suit==="hearts"),true);
  assert.equal(state.discard.length,2);
});
test("flipCheck for ordinary character uses its single flip",()=>{
  const p=player(0,"sheriff");p.characterId="";
  const state={players:[p],discard:[],logs:[]};
  const cards=[{suit:"spades",rank:4}];
  const fn=load("flipCheck",{playerAt:(s,n)=>s.players[n],drawCards:()=>cards,log:(s,m)=>s.logs.push(m),suitLabel:s=>s,rankLabel:r=>String(r)});
  assert.equal(fn(state,0,c=>c.suit==="hearts"),false);
  assert.equal(state.discard.length,1);
});
