(function(root,factory){
  var api=factory();
  if(typeof module==="object"&&module.exports) module.exports=api;
  root.BANGDiscardUI=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
  function syncSelection(selection,handIds,excess,entering){
    if(entering) return [];
    var valid={};
    handIds.forEach(function(id){valid[String(id)]=true;});
    return selection.filter(function(id,index){
      return valid[String(id)]&&index<excess;
    });
  }
  function toggleSelection(selection,cardId,excess){
    var next=selection.slice(),idx=next.indexOf(cardId);
    if(idx>=0) next.splice(idx,1);
    else if(next.length<excess) next.push(cardId);
    return next;
  }
  return {syncSelection:syncSelection,toggleSelection:toggleSelection};
});