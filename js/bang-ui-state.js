function shouldAutoScroll(scrollTop,clientHeight,scrollHeight,threshold){var gap=scrollHeight-(scrollTop+clientHeight);return gap<=(threshold===undefined?48:threshold);}
function canHostDecide(isHost,hostSeat,meSeat){return !!isHost&&hostSeat===meSeat;}
function chatOpenScrollTarget(scrollHeight){return scrollHeight;}
function chatRestoreScroll(scrollTop){return scrollTop;}
function shouldRefreshJoinNonce(current,previous){return !current||current===previous;}
function canPromoteSpectator(connected,name,humanCount,max){return !!connected&&!!String(name||"").trim()&&humanCount<max;}
function isDuplicateName(existing,incoming,existingToken,incomingToken){return String(existing||"").toLowerCase()===String(incoming||"").toLowerCase()&&existingToken!==incomingToken;}
function hasRoomCodeConfusable(code){return /[IO]/i.test(String(code||""));}
function normalizeRoomCode(code){return String(code||"").toUpperCase().replace(/[^A-Z]/g,"").slice(0,4);}
function shouldTakeover(elapsed,limit){return elapsed>=limit;}
if(typeof module!=="undefined"&&module.exports) module.exports={shouldAutoScroll,canHostDecide,chatOpenScrollTarget,chatRestoreScroll,shouldRefreshJoinNonce,canPromoteSpectator,isDuplicateName,hasRoomCodeConfusable,normalizeRoomCode,shouldTakeover};
