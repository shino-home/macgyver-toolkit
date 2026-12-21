/* Strategic BANG! AI decision engine.
 * Kept separate from the game/UI/network code so it can be unit-tested in Node.
 * The host passes the live rule helpers through ctx; this module never mutates game state.
 */
(function (root) {
  "use strict";

  function alive(state, ctx) { return ctx.alivePlayers(state); }
  function player(state, seat, ctx) { return ctx.playerAt(state, seat); }
  function roleTeam(role) {
    if (role === "sheriff" || role === "deputy") return "law";
    if (role === "outlaw") return "outlaw";
    return "solo";
  }
  function isAlly(me, target, aliveCount) {
    if (me.role === "sheriff" || me.role === "deputy")
      return target.role === "sheriff" || target.role === "deputy";
    if (me.role === "outlaw") return target.role === "outlaw";
    // Renegade is solo; keep sheriff alive until the board is nearly empty.
    if (me.role === "renegade")
      return aliveCount <= 2 ? target.role !== "renegade" : target.role === "outlaw";
    return false;
  }
  function threatScore(state, seat, targetSeat, ctx) {
    const me = player(state, seat, ctx), target = player(state, targetSeat, ctx);
    const aliveCount = alive(state, ctx).length;
    const ally = isAlly(me, target, aliveCount);
    const susp = ctx.suspicionOf(state, targetSeat) || 0;
    const distance = ctx.distance(state, seat, targetSeat);
    const weaponRange = ctx.weaponRange(me);
    const wounded = target.maxLife - target.life;
    let score = ally ? -28 : 16;
    if (!ally) score += Math.min(12, wounded * 3);
    if (target.life <= 1 && !ally) score += 15;
    if (target.hand.length === 0 && !ally) score += 2;
    if (target.inPlay.some(c => c.kind === "barrel") && !ally) score -= 4;
    if (target.inPlay.some(c => c.kind === "mustang")) score -= 2;
    if (target.role === "sheriff") {
      if (me.role === "outlaw") score += 16;
      else if (me.role === "renegade") score += aliveCount <= 3 ? 20 : 3;
      else score -= 24;
    }
    if (me.role === "sheriff" || me.role === "deputy") {
      score += Math.min(18, susp * 3);
      if (target.role === "outlaw" || target.role === "renegade") score += 14;
    } else if (me.role === "outlaw") {
      score += Math.max(-10, 8 - susp * 2);
    } else if (me.role === "renegade") {
      // A renegade should avoid finishing the sheriff while other threats remain.
      if (target.role === "sheriff" && aliveCount > 3) score -= 8;
      if (aliveCount <= 3 && target.role === "sheriff") score += 20;
    }
    /* Distance penalty is applied only to actual BANG attacks, not cards such as jail/duel/cat balou. */
    return score;
  }
  function cardKeepValue(card, state, seat, ctx) {
    const p = player(state, seat, ctx);
    const base = ctx.cardValue(card.kind) || 0;
    const missingLife = p.maxLife - p.life;
    if (card.kind === "beer") return base + (missingLife ? 8 + missingLife * 2 : 0);
    if (card.kind === "missed") return base + (p.life <= 2 ? 8 : 2);
    if (card.kind === "bang") return base + (p.inPlay.some(c => c.kind === "volcanic") ? 4 : 0);
    if (["scope","mustang","barrel"].includes(card.kind)) return base + 4;
    if (["schofield","remington","carabine","winchester"].includes(card.kind))
      return base + (ctx.weaponRange(p) < (ctx.WEAPON_RANGE[card.kind] || 1) ? 5 : -3);
    if (card.kind === "dynamite") return base - (p.life <= 2 ? 6 : 1);
    if (["panic","catbalou","jail","duel"].includes(card.kind)) return base + 2;
    return base;
  }
  function publicState(state, seat) { return {...state, players:state.players.map((p,i)=>({...p, role:(i===seat||p.role==='sheriff'||!p.alive)?p.role:null, hand:i===seat?[...p.hand]:Array.from({length:p.hand.length},(_,n)=>({id:'hidden-'+i+'-'+n,kind:'unknown'}))}))}; }
  function chooseMove(state, seat, ctx) {
    const p = player(state, seat, ctx), diff = state.difficulty;
    const opts = ctx.playableOptions(state, seat);
    if (!opts.length) return null;
    const alivePlayers = alive(state, ctx), aliveCount = alivePlayers.length;
    const moves = [];
    for (const opt of opts) {
      const kind = opt.kind;
      const asBang = kind === "bang" || (kind === "missed" && p.characterId === "janet");
      if (asBang) {
        for (const targetSeat of opt.targets) {
          const target = player(state, targetSeat, ctx);
          let score = 28 + threatScore(state, seat, targetSeat, ctx);
          if (ctx.distance(state, seat, targetSeat) > ctx.weaponRange(p)) score -= 100;
          if (p.life <= 2 && target.life > 1) score -= 3;
          if (target.life === 1 && !isAlly(p, target, aliveCount)) score += 10;
          moves.push({cardId:opt.cardId,targetSeat,targetCardId:null,score});
        }
        continue;
      }
      const add = (score, targetSeat=null, targetCardId=null) =>
        moves.push({cardId:opt.cardId,targetSeat,targetCardId,score});
      switch (kind) {
        case "stagecoach": add(35 + (p.hand.length <= 2 ? 16 : 7)); break;
        case "wellsfargo": add(42 + (p.hand.length <= 2 ? 18 : 8)); break;
        case "store": add(30 + (p.hand.length <= 2 ? 12 : 4)); break;
        case "beer": add(p.life <= 1 ? 95 : p.life <= 2 ? 72 : p.life < p.maxLife ? 42 : -5); break;
        case "saloon": {
          const allyHeal = alivePlayers.filter(q => isAlly(p,q,aliveCount) && q.life<q.maxLife).length;
          const enemyHeal = alivePlayers.filter(q => !isAlly(p,q,aliveCount) && q.life<q.maxLife).length;
          add(22 + allyHeal*13 - enemyHeal*5 + (p.life<p.maxLife?12:0));
          break;
        }
        case "volcanic": case "schofield": case "remington": case "carabine": case "winchester": {
          const newRange = ctx.WEAPON_RANGE[kind] || 1;
          add(kind === "volcanic" ? 58 + (p.hand.filter(c=>c.kind==="bang").length>1?8:0) :
            newRange > ctx.weaponRange(p) ? 56 + newRange*2 : -3);
          break;
        }
        case "scope": add(p.inPlay.some(c=>c.kind==="scope")?-2:50); break;
        case "mustang": add(p.inPlay.some(c=>c.kind==="mustang")?-2: p.life<=2?60:48); break;
        case "barrel": add(p.inPlay.some(c=>c.kind==="barrel")?-2: p.life<=2?65:50); break;
        case "dynamite": add(p.life<=2?5:p.life>=4?24:12); break;
        case "jail":
          for (const t of opt.targets) {
            const tp=player(state,t,ctx);
            let score=30+threatScore(state,seat,t,ctx);
            if (tp.role==="sheriff" && (p.role==="outlaw"||p.role==="renegade")) score+=12;
            if (tp.life<=2) score+=5;
            add(score,t);
          }
          break;
        case "panic": case "catbalou":
          for (const t of opt.targets) {
            const tp=player(state,t,ctx), threat=threatScore(state,seat,t,ctx);
            const gear=tp.inPlay.reduce((n,c)=>n+(["barrel","mustang","scope","volcanic","winchester"].includes(c.kind)?1:0),0);
            const targetCard=[...tp.inPlay].sort((a,b)=>cardKeepValue(b,state,t,ctx)-cardKeepValue(a,state,t,ctx))[0];
            const score=25+threat*1.4+Math.min(16,gear*5)+(tp.hand.length?5:0);
            add(score,t,targetCard?targetCard.id:null);
          }
          break;
        case "duel":
          for (const t of opt.targets) {
            const tp=player(state,t,ctx), bangCount=p.hand.filter(c=>c.kind==="bang").length;
            // Opponent BANG cards are hidden. Estimate only from hand size.
            const expected=bangCount-(tp.hand.length*0.25);
            add(18+threatScore(state,seat,t,ctx)*1.2+expected*3+(tp.life<=2?5:0),t);
          }
          break;
        case "gatling": case "indians": {
          let total=0;
          for(const q of alivePlayers) if(q.seat!==seat) {
            const score=threatScore(state,seat,q.seat,ctx);
            total+=score>0?score:score*.65;
          }
          add(16+total*0.8+(p.life<=2?3:0));
          break;
        }
        default: break;
      }
    }
    if (!moves.length) return null;
    moves.sort((a,b)=>b.score-a.score);
    const best=moves[0];
    const threshold=diff==="easy"?24:diff==="normal"?32:38;
    if(best.score<threshold) return null;
    if(diff==="easy" && Math.random()<0.22) return moves[Math.floor(Math.random()*moves.length)];
    if(diff==="normal") best.score += Math.random()*2;
    return best;
  }
  function chooseDiscard(state, seat, ctx) {
    const p=player(state,seat,ctx), excess=p.hand.length-p.life;
    return [...p.hand].sort((a,b)=>cardKeepValue(a,state,seat,ctx)-cardKeepValue(b,state,seat,ctx))
      .slice(0,excess).map(c=>c.id);
  }
  root.BangAI={chooseMove,chooseDiscard,cardKeepValue,threatScore,publicState};
  if(typeof module!=="undefined" && module.exports) module.exports=root.BangAI;
})(typeof window!=="undefined"?window:globalThis);
