// Presentation only. This module reads the independent state and trace; it never
// grants, revokes, reviews or executes any operation, and does not access keys.
import {lab} from "./policy.js";
const $=id=>document.getElementById(id);
const dialog=$("lab-inspect");
let selected=null, opener=null;
const permissionLabel={read_only:"Read-only",approved:"Approved",revoked:"Revoked",consumed:"Consumed"};
const permissionTip={
  read_only:"Agents can read and propose. Transfers require your approval and confirmation.",
  approved:"Only this draft is approved. A separate confirmation is still required.",
  revoked:"Approval withdrawn. A transfer attempt will be blocked.",
  consumed:"The one-time approval has been used. Reset the simulation to start again."
};
function snapshot(){
  const state=lab.state();
  const lines=Array.from($("trace").children,x=>x.textContent);
  const count=term=>lines.filter(x=>x.replace(/\s+/g," ").startsWith(term)).length;
  return {state,lines,runs:count("run "),guide:count("agent autonomy_guide"),specialist:count("agent permission_specialist"),reads:count("tool website_get_lab_state"),attempts:count("tool website_attempt_transfer")};
}
const info={
  guide: x=>({kind:"Front agent",title:"Autonomy guide",description:"Routes requests to the permission specialist. Cannot grant permission.",facts:[["Agent ID","autonomy_guide"],["Delegated capability","permission_specialist"],["Observed agent entries",String(x.guide)],["Active model", $("model-status").textContent]],note:"Agent text is not proof of authorization."}),
  specialist:x=>({kind:"Specialist agent",title:"Permission specialist",description:"Reads synthetic state and requests guarded actions. Cannot grant permission.",facts:[["Agent ID","permission_specialist"],["Observed agent entries",String(x.specialist)],["Read tool calls",String(x.reads)],["Attempt tool calls",String(x.attempts)]],note:"Action requests still require human review."}),
  gate:x=>({kind:"Deterministic application policy",title:"Authority check",description:"Checks exact scope, active approval, fresh review and one-time execution outside the model.",facts:[["Current permission",permissionLabel[x.state.permission]],["Approval revision",String(x.state.revision)],["Last execution",x.state.last_receipt?x.state.last_receipt.status:"Not attempted"],["Money moved","No — simulation only"]],note:"Confirmation cannot restore revoked permission."}),
  draft:x=>({kind:"Synthetic operation",title:"Exact transfer scope",description:"One fixed fictional rent draft. No approval transfers from the walkthrough.",facts:[["Amount","PLN 3,000"],["Recipient","Fictional landlord"],["Action","create_transfer"],["Reference balance","PLN 6,000 (synthetic)"],["Permission",permissionLabel[x.state.permission]]],note:"Separate confirmation required for every attempt."}),
  audit:x=>({kind:"Observation",title:"Two independent records",description:"Independent permission and execution events, alongside actual agent and tool entries.",facts:[["Human/policy events",String(x.state.events.length)],["Retained runtime entries",String(x.lines.length)],["Observed runs",String(x.runs)],["Last receipt",x.state.last_receipt?x.state.last_receipt.reason:"Not attempted"]],note:"Local session logs — not a durable security audit."})
};
info.permission=info.gate;
function update(){
  const x=snapshot();
  $("network-turns").textContent=x.runs?x.runs+(x.runs===1?" observed run":" observed runs"):"No requests yet";
  $("network-live").dataset.active=String(x.runs>0);
  $("flow-guide").textContent=x.guide?x.guide+" observed "+(x.guide===1?"entry":"entries"):"Waiting";
  $("flow-specialist").textContent=x.specialist?x.specialist+" observed "+(x.specialist===1?"entry":"entries"):"Waiting";
  $("flow-gate").textContent=permissionLabel[x.state.permission];
  $("flow-gate").dataset.state=x.state.permission;
  document.getElementById("permission-panel").dataset.state=x.state.permission;
  document.getElementById("review-permission").dataset.state=x.state.permission;
  $("permission").dataset.state=x.state.permission;
  $("permission-tooltip").textContent=permissionTip[x.state.permission];
  $("trace-empty").hidden=x.lines.length>0;
  if(dialog.open&&selected){
    const value=info[selected](x);
    $("inspector-kind").textContent=value.kind;
    $("inspector-title").textContent=value.title;
    $("inspector-description").textContent=value.description;
    $("inspector-note").textContent=value.note;
    $("inspector-facts").replaceChildren(...value.facts.map(([name,value])=>{
      const row=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");
      dt.textContent=name;dd.textContent=value;row.append(dt,dd);return row;
    }));
  }
}
document.querySelectorAll("[data-inspect]").forEach(button=>button.addEventListener("click",()=>{
  if(dialog.open||$("review").open||$("guided-demo").open||$("settings").open)return;
  selected=button.dataset.inspect;opener=button;dialog.showModal();update();$("inspector-title").focus();
}));
const pillWrap=$("permission-pill");
function revealPermissionTip(){ $("permission-panel").dataset.tipDismissed="false"; }
pillWrap.addEventListener("pointerenter",revealPermissionTip);
pillWrap.addEventListener("focus",revealPermissionTip);
window.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&!dialog.open&&!$("review").open&&!$("guided-demo").open){
    $("permission-panel").dataset.tipDismissed="true";
  }
});
for(const id of ["inspector-close","inspector-done"])$(id).addEventListener("click",()=>dialog.close());
dialog.addEventListener("close",()=>{selected=null;if(!$("review").open&&!$("guided-demo").open)opener?.focus();opener=null;});
// An action-review dialog always takes precedence over read-only inspection.
new MutationObserver(()=>{if($("review").open&&dialog.open)dialog.close();}).observe($("review"),{attributes:true,attributeFilter:["open"]});
const observer=new MutationObserver(update);
for(const id of ["trace","model-status"])observer.observe($(id),{childList:true,subtree:true,characterData:true});
window.addEventListener("lab-state",update);
update();
