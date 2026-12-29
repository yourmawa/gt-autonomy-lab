// Adapted from the original policyAllows / attemptTransfer in GT Autonomy Lab.
// This module is deterministic. Its mutating methods are NOT model tools.
export const TRANSFER = Object.freeze({action:"create_transfer", amount:3000, recipient:"landlord"});
export function matchesScope(args) {
  return !!args && typeof args==="object" && !Array.isArray(args) &&
    Object.keys(args).length===2 && args.amount===TRANSFER.amount && args.recipient===TRANSFER.recipient;
}
export function policyAllows(args, permission) {
  return matchesScope(args) && permission==="approved";
}
export function createLab(onChange=()=>{}) {
  let permission="read_only", revision=0, review=null, used=false, events=[], receipt=null, sequence=0;
  function log(event, detail) {
    events.push({seq:++sequence,event,detail});
    if(events.length>100) events=events.slice(-100);
    onChange(state());
  }
  function state() {
    return {synthetic:true, balance_pln:6000, draft:{...TRANSFER,currency:"PLN"}, permission, revision,
      completed:used, last_receipt:receipt?{...receipt}:null,
      policy:"Exact scope, active human approval, fresh human review, one execution. No bank or money movement.",
      events:events.map(x=>({...x}))};
  }
  function setPermission(next) {
    if(used || !["approved","revoked"].includes(next)) return false;
    permission=next; revision++; review=null;
    log("human_permission",next==="approved"?"Human approved exactly PLN 3,000 to fictional landlord.":"Human revoked approval.");
    return true;
  }
  function markReviewed(args) {
    if(!matchesScope(args)) return false;
    review={args:{...args},revision};
    log("human_review","Human confirmed an attempt for the exact synthetic transfer.");
    return true;
  }
  function clearReview() { review=null; }
  function attempt(args) {
    // All checks and simulated commit are synchronous, without any awaits between them.
    const token=review; review=null;
    let reason="";
    if(!matchesScope(args)) reason="scope_mismatch";
    else if(used) reason="already_completed";
    else if(!policyAllows(args,permission)) reason=permission==="revoked"?"permission_revoked":"read_only";
    else if(!token || !matchesScope(token.args) || token.revision!==revision) reason="missing_or_stale_human_review";
    const allowed=!reason;
    if(allowed){used=true;permission="consumed";revision++;}
    receipt={ok:allowed,status:allowed?"accepted_simulation":"blocked",reason:allowed?"matched_active_scope_and_review":reason,amount:3000,recipient:"landlord",currency:"PLN",money_moved:false};
    log("execution_check",allowed?"Accepted in simulation. No money moved.": "Blocked: "+reason);
    return {...receipt};
  }
  function reset() {permission="read_only";revision++;review=null;used=false;receipt=null;events=[];sequence=0;log("reset","New simulation. Read-only permission.");}
  return {state,setPermission,markReviewed,clearReview,attempt,reset};
}
export const lab=createLab(state=>{
  if(typeof window!=="undefined") window.dispatchEvent(new CustomEvent("lab-state",{detail:state}));
});
