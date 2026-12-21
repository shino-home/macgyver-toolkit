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
