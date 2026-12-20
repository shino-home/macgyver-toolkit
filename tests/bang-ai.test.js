const test=require("node:test");
const assert=require("node:assert/strict");
const AI=require("../js/bang-ai.js");
const WEAPON_RANGE={volcanic:1,schofield:2,remington:3,carabine:4,winchester:5};
function p(seat,role,life=4){return {seat,role,life,maxLife:4,alive:true,hand:[],inPlay:[],characterId:"",kind:"ai"};}
function ctxFor(state){
 return {alivePlayers:s=>s.players.filter(x=>x.alive),playerAt:(s,n)=>s.players[n],
  suspicionOf:(s,n)=>s.suspicion?.[n]||0,distance:()=>1,weaponRange:p=>p.inPlay.find(c=>WEAPON_RANGE[c.kind])?WEAPON_RANGE[p.inPlay.find(c=>WEAPON_RANGE[c.kind]).kind]:1,
  playableOptions:(s,n)=>s.options||[],cardValue:k=>({beer:9,missed:8,bang:7,panic:6,catbalou:5,barrel:7,winchester:7,schofield:5,stagecoach:7,wellsfargo:8,duel:5,jail:6})[k]||3,
  WEAPON_RANGE};
}
test("sheriff AI prioritizes suspicious outlaw over deputy ally",()=>{
 const sheriff=p(0,"sheriff"),deputy=p(1,"deputy"),outlaw=p(2,"outlaw");
 const state={difficulty:"hard",players:[sheriff,deputy,outlaw],suspicion:{2:4},options:[{kind:"bang",cardId:1,targets:[1,2]}]};
 const move=AI.chooseMove(state,0,ctxFor(state));
 assert.equal(move.targetSeat,2);
});
test("AI heals urgently at critical life instead of drawing cards",()=>{
 const me=p(0,"outlaw",1);me.hand=[{id:1,kind:"beer"},{id:2,kind:"stagecoach"}];
 const state={difficulty:"hard",players:[me,p(1,"sheriff"),p(2,"deputy")],options:[{kind:"beer",cardId:1,targets:[]},{kind:"stagecoach",cardId:2,targets:[]}]};
 const move=AI.chooseMove(state,0,ctxFor(state));assert.equal(move.cardId,1);
});
test("AI prefers upgrading a weak weapon to a stronger weapon",()=>{
 const me=p(0,"outlaw");me.inPlay=[{id:5,kind:"schofield"}];
 const state={difficulty:"hard",players:[me,p(1,"sheriff"),p(2,"deputy")],options:[{kind:"winchester",cardId:1,targets:[]},{kind:"beer",cardId:2,targets:[]}]};
 const move=AI.chooseMove(state,0,ctxFor(state));assert.equal(move.cardId,1);
});
test("discard strategy keeps defensive cards when low on life",()=>{
 const me=p(0,"sheriff",2);me.hand=[{id:1,kind:"bang"},{id:2,kind:"missed"},{id:3,kind:"beer"},{id:4,kind:"dynamite"}];
 const state={players:[me],difficulty:"hard"};
 const ids=AI.chooseDiscard(state,0,ctxFor(state));assert.ok(ids.includes(4));assert.ok(!ids.includes(2));
});
