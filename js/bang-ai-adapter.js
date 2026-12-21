/* Connect the separately testable AI engine to the existing game globals.
 * Loaded after bang.html's main inline script. No UI or network changes.
 */
(function(){
  "use strict";
  if (!window.BangAI) {
    console.error("BangAI module failed to load; keeping legacy AI.");
    return;
  }
  function context(){
    return {
      alivePlayers: alivePlayers,
      playerAt: playerAt,
      suspicionOf: suspicionOf,
      distance: distance,
      weaponRange: weaponRange,
      playableOptions: playableOptions,
      cardValue: cardValue,
      WEAPON_RANGE: WEAPON_RANGE
    };
  }
  window.aiChooseMove = function(state, seat){
    return window.BangAI.chooseMove(window.BangAI.publicState(state, seat), seat, context());
  };
  window.aiDiscard = function(state, seat){
    return discardDown(state, seat, window.BangAI.chooseDiscard(window.BangAI.publicState(state, seat), seat, context()));
  };
})();
