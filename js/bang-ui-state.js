/* Small UI-state helpers kept independent for regression testing. */
(function(root){
  "use strict";
  function shouldAutoScroll(scrollTop,clientHeight,scrollHeight,threshold){
    threshold=Number.isFinite(threshold)?threshold:48;
    return scrollHeight-scrollTop-clientHeight<=threshold;
  }
  function canHostDecide(isHost,hostSeat,actingSeat){
    return !!isHost && Number(hostSeat)===Number(actingSeat);
  }
  root.BANGUIState={shouldAutoScroll:shouldAutoScroll,canHostDecide:canHostDecide};
  if(typeof module!=="undefined"&&module.exports) module.exports=root.BANGUIState;
})(typeof window!=="undefined"?window:globalThis);
