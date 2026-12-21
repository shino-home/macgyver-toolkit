const test=require("node:test");
const assert=require("node:assert/strict");
const UI=require("../js/bang-discard-ui.js");

test("discard selection resets when entering discard phase",()=>{
  assert.deepEqual(UI.syncSelection([11,12],[11,12,13,14,15],1,true),[]);
});
test("discard selection keeps only current hand cards and required count",()=>{
  assert.deepEqual(UI.syncSelection([11,12,99],[11,12,13,14,15],1,false),[11]);
});
test("discard card can be toggled off and selection stays within required count",()=>{
  assert.deepEqual(UI.toggleSelection([11],11,1),[]);
  assert.deepEqual(UI.toggleSelection([11],12,1),[11]);
  assert.deepEqual(UI.toggleSelection([],12,1),[12]);
});
