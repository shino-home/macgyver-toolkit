const test=require("node:test");
const assert=require("node:assert/strict");
const UI=require("../js/bang-ui-state.js");

test("chat autoscrolls only when reader is already near the bottom",()=>{
  assert.equal(UI.shouldAutoScroll(412,200,660,48),true);
  assert.equal(UI.shouldAutoScroll(100,200,660,48),false);
});
test("chat scroll helper handles exact bottom and default threshold",()=>{
  assert.equal(UI.shouldAutoScroll(460,200,660),true);
  assert.equal(UI.shouldAutoScroll(0,200,660),false);
});
test("only host seat can make wait/AI takeover decision",()=>{
  assert.equal(UI.canHostDecide(true,0,0),true);
  assert.equal(UI.canHostDecide(true,0,2),false);
  assert.equal(UI.canHostDecide(false,0,0),false);
});

test("chat open scroll target and restore position",()=>{assert.equal(UI.chatOpenScrollTarget(800),800);assert.equal(UI.chatRestoreScroll(120),120);});
test("stale reconnect nonce is refreshed",()=>{assert.equal(UI.shouldRefreshJoinNonce("old","old"),true);assert.equal(UI.shouldRefreshJoinNonce("new","old"),false);});
test("spectator promotion requires connected named seat and room capacity",()=>{assert.equal(UI.canPromoteSpectator(true,"Guest",6,7),true);assert.equal(UI.canPromoteSpectator(false,"Guest",6,7),false);assert.equal(UI.canPromoteSpectator(true,"",6,7),false);assert.equal(UI.canPromoteSpectator(true,"Guest",7,7),false);});
test("duplicate name rejected except matching reconnect token",()=>{assert.equal(UI.isDuplicateName("Alice","alice","token-a","token-b"),true);assert.equal(UI.isDuplicateName("Alice","alice","token-a","token-a"),false);});
test("room code I/O confusion and normalization",()=>{assert.equal(UI.hasRoomCodeConfusable("IOAB"),true);assert.equal(UI.hasRoomCodeConfusable("ABCD"),false);assert.equal(UI.normalizeRoomCode("a-bcde"),"ABCD");});
test("turn timeout triggers AI takeover at threshold",()=>{assert.equal(UI.shouldTakeover(60000,60000),true);assert.equal(UI.shouldTakeover(59000,60000),false);});
test("chat autoscroll preserves reader position when away from bottom",()=>{assert.equal(UI.shouldAutoScroll(0,200,900,48),false);assert.equal(UI.shouldAutoScroll(660,200,900,48),true);});

test("fallback UI helpers match core scroll and host permission behavior",()=>{assert.equal(UI.shouldAutoScroll(0,100,800,48),false);assert.equal(UI.shouldAutoScroll(652,100,800,48),true);assert.equal(UI.canHostDecide(true,0,0),true);assert.equal(UI.canHostDecide(true,0,1),false);});
