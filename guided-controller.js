import {createLab, TRANSFER} from "./policy.js";

const args = Object.freeze({amount: TRANSFER.amount, recipient: TRANSFER.recipient});

// This walkthrough shares the deterministic policy implementation, not the
// agent network's live permissions, history, reviews or completed operations.
export function createWalkthrough(){
  const lab=createLab();
  let stage="welcome";
  function reset(){lab.reset();stage="welcome";}
  function state(){return {stage, ...lab.state()};}
  function advance(){
    if(stage==="welcome")stage="request";
    else if(stage==="request")stage="draft";
    else if(stage==="draft")stage="review";
    return state();
  }
  function togglePermission(){
    if(stage!=="draft"&&stage!=="review")return state();
    lab.setPermission(lab.state().permission==="approved"?"revoked":"approved");
    return state();
  }
  function cancel(){
    if(stage==="review"){lab.clearReview();stage="draft";}
    return state();
  }
  function confirm(){
    if(stage!=="review")return state();
    // Only the trusted human confirmation handler calls this method.
    lab.markReviewed(args);
    lab.attempt(args);
    stage="result";
    return state();
  }
  reset();
  return {state, reset, advance, togglePermission, cancel, confirm};
}
