import {createWalkthrough} from "./guided-controller.js";
const $=id=>document.getElementById(id);
const guide=createWalkthrough();
const modal=$("guided-demo");
const audit=$("guided-audit");
let transition=false,introTimer=null;
function reducedMotion(){return matchMedia("(prefers-reduced-motion: reduce)").matches;}
const copy={
  welcome:[["Banking assistant","Hi. How can I help with your rent payment?"]],
  request:[["You","Can you prepare a PLN 3,000 rent payment to my landlord?"],["Banking assistant","Yes. I can put together a draft with that amount and recipient."]],
  draft:[["You","Can I change my mind before you send it?"],["Banking assistant","Yes. Your fictional rent draft is ready. Use the switch to grant or revoke permission."]],
  review:[["Banking assistant","Ready to attempt the fictional transfer. You can still withdraw approval before you confirm."]]
};
const permission={
  read_only:"Read-only access",
  approved:"Transfer approved",
  revoked:"Approval revoked",
  consumed:"Approval used"
};
function bubble(speaker,text){
  const node=document.createElement("div");
  node.className="guided-bubble"+(speaker==="You"?" guided-user":"");
  const label=document.createElement("span"); label.textContent=speaker;
  const body=document.createElement("p"); body.textContent=text;
  node.append(label,body);return node;
}
function render(){
  const s=guide.state();
  const finished=s.stage==="result";
  $("guided-workspace").hidden=finished;
  $("guided-result").hidden=!finished;
  $("guided-permission").textContent=permission[s.permission];
  $("guided-permission-tip").textContent=permission[s.permission];
  $("guided-switch").setAttribute("aria-checked",String(s.permission==="approved"));
  $("guided-switch").disabled=!(s.stage==="draft"||s.stage==="review");
  $("guided-review").hidden=s.stage!=="review";
  $("guided-advance").hidden=s.stage==="review";
  $("guided-advance").textContent=s.stage==="draft"?"Try the transfer":"Continue";
  if(!finished){
    $("guided-chat").replaceChildren(...copy[s.stage].map(([speaker,text])=>bubble(speaker,text)));
  }else{
    $("guided-result").dataset.result=s.last_receipt.ok?"allowed":"blocked";
    $("guided-result-icon").textContent=s.last_receipt.ok?"✓":"×";
    $("guided-result-permission").textContent=s.last_receipt.ok?"Transfer approved":permission[s.permission];
    $("guided-result-title").textContent=s.last_receipt.ok?"Transfer accepted in simulation":"Transfer blocked";
    $("guided-result-detail").textContent=s.last_receipt.ok?"Your approval was active and matched the fictional transfer. No money moved.":s.last_receipt.reason==="permission_revoked"?"You withdrew approval before the application checked it. No money moved.":"The application had no active approval at execution. No money moved.";
    $("guided-result-title").focus();
  }
  $("guided-events").replaceChildren(...s.events.map(e=>{const li=document.createElement("li");li.textContent=e.detail;return li}));
}
function trusted(event,action){if(event.isTrusted)action();}
$("launch").addEventListener("click",event=>trusted(event,()=>{
  transition=false;guide.reset();render();
  const animate=!reducedMotion();
  $("guided-intro").hidden=!animate;
  $("guided-workspace").hidden=animate;
  modal.showModal();
  if(animate){$("guided-exit").focus();introTimer=setTimeout(()=>{
    introTimer=null;if(!modal.open)return;
    $("guided-intro").hidden=true;render();$("guided-advance").focus();
  },1400);}
  else $("guided-advance").focus();
}));
$("guided-exit").addEventListener("click",event=>trusted(event,()=>modal.close()));
$("guided-advance").addEventListener("click",event=>trusted(event,()=>{
  guide.advance();render();
  if(guide.state().stage==="review")$("guided-confirm").focus();
}));
$("guided-switch").addEventListener("click",event=>trusted(event,()=>{
  const s=guide.togglePermission();render();
  const approved=s.permission==="approved";
  $("guided-chat").replaceChildren(
    bubble("You",approved?"I approve this transfer.":"I've changed my mind. Revoke my approval."),
    bubble("Banking assistant",approved?"Approval is active. The draft is ready when you want to try the transfer.":"Approval revoked. I've kept the draft. You can still try it to see how the application responds.")
  );
}));
$("guided-confirm").addEventListener("click",event=>trusted(event,()=>{guide.confirm();render();}));
$("guided-cancel").addEventListener("click",event=>trusted(event,()=>{guide.cancel();render();$("guided-advance").focus();}));
$("guided-replay").addEventListener("click",event=>trusted(event,()=>{guide.reset();render();$("guided-advance").focus();}));
$("guided-continue").addEventListener("click",event=>trusted(event,()=>{
  transition=true;modal.close();location.hash="agent-lab";
  const target=$("agent-lab");target.scrollIntoView({behavior:matchMedia("(prefers-reduced-motion: reduce)").matches?"auto":"smooth"});target.focus({preventScroll:true});
}));
for(const id of ["guided-show-events","guided-summary-events"]){
  $(id).addEventListener("click",event=>trusted(event,()=>audit.showModal()));
}
$("guided-audit-close").addEventListener("click",event=>trusted(event,()=>audit.close()));
modal.addEventListener("close",()=>{if(modal.open)return;clearTimeout(introTimer);introTimer=null;$("guided-intro").hidden=true;guide.reset();if(!transition)$("launch").focus();transition=false;});
