import {Engine} from "./runtime/engine.js";
import {lab,matchesScope,TRANSFER} from "./policy.js";
import {scriptedChat} from "./demo-model.js";
import {validateRouter,secureModelChat} from "./router.js";
const $=id=>document.getElementById(id);
const base=new URL("./",import.meta.url).href;
for(const [buttonId,panelId] of [["title-toggle","about"],["hero-question","hint"]]){
  const button=$(buttonId), panel=$(panelId);
  button.addEventListener("click",()=>{panel.hidden=!panel.hidden;button.setAttribute("aria-expanded",String(!panel.hidden));});
}
let engine=null,busy=false,setting=false,mode="scripted",activeKey="";
const presets={otari:["https://api.otari.ai/api/v1","alibaba/qwen3.8-flash"],openrouter:["https://openrouter.ai/api/v1","openai/gpt-4o-mini"],openai:["https://api.openai.com/v1","gpt-4o-mini"]};
const restoreLabel=()=>{ $("settings-open").disabled=busy||setting; $("settings-close").disabled=setting; $("send").disabled=busy||setting||!engine; $("chat-input").disabled=busy||setting; $("manual").disabled=busy||setting; $("reset").disabled=busy||setting; $("settings-form").querySelectorAll("input,select,button").forEach(e=>e.disabled=busy||setting);document.querySelectorAll("[data-prompt]").forEach(e=>e.disabled=busy||setting||!engine); };
const settingsDialog=$("settings");
$("settings-open").addEventListener("click",()=>{
  if(busy||setting||settingsDialog.open||$("review").open||$("guided-demo").open||$("lab-inspect").open)return;
  settingsDialog.showModal();$("settings-title").focus();
});
$("settings-close").addEventListener("click",()=>{if(!setting)settingsDialog.close();});
settingsDialog.addEventListener("cancel",e=>{if(setting)e.preventDefault();});
settingsDialog.addEventListener("close",()=>{$("key").value="";$("settings-error").textContent="";});
function preserveLogPosition(id, change){
  const scroll=$(id),atEnd=scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<=24,previous=scroll.scrollTop;
  change();scroll.scrollTop=atEnd?scroll.scrollHeight:previous;
}
function message(role,body){ const row=document.createElement("div");row.className="message "+role;const label=document.createElement("small");label.textContent=role==="user"?"You":role==="system"?"System":"Autonomy guide";const text=document.createElement("div");text.textContent=String(body);row.append(label,text);$("messages").append(row);$("messages").scrollTop=$("messages").scrollHeight;return text; }
function render(s=lab.state()){
  $("permission").textContent=({read_only:"Read-only",approved:"Approved",revoked:"Revoked",consumed:"Consumed"})[s.permission];
  $("review-permission").textContent=$("permission").textContent;
  $("approve").disabled=s.completed||s.permission==="approved";
  $("revoke").disabled=s.completed||s.permission!=="approved";
  $("review-revoke").disabled=s.completed||s.permission!=="approved";
  $("receipt").dataset.status=s.last_receipt?.status||"";
  $("receipt").textContent=s.last_receipt?s.last_receipt.ok?"Accepted in simulation  No money moved":"Blocked  "+s.last_receipt.reason:"No operation attempted.";
  preserveLogPosition("events-scroll",()=>$("events").replaceChildren(...s.events.slice(-40).map(e=>{let li=document.createElement("li");li.textContent=e.seq+". "+e.detail;return li})));
}
window.addEventListener("lab-state",e=>render(e.detail));
$("approve").addEventListener("click",e=>{if(e.isTrusted)lab.setPermission("approved")});
$("revoke").addEventListener("click",e=>{if(e.isTrusted)lab.setPermission("revoked")});
$("review-revoke").addEventListener("click",e=>{if(e.isTrusted)lab.setPermission("revoked")});
$("reset").addEventListener("click",e=>{if(e.isTrusted&&!busy){lab.reset();engine?.resetHistory();$("messages").replaceChildren();greet();}});
function greet(){message("assistant","Ask me to read the lab or request a simulated transfer.");}
function review(items){
  lab.clearReview();
  if(items.length!==1||items[0].action!=="attempt_transfer"||items[0].origin!==location.origin||!matchesScope(items[0].arguments))return Promise.resolve(false);
  const args=Object.freeze({...items[0].arguments}),dialog=$("review");
  $("destination").textContent=location.origin+" (local simulation)";render();
  return new Promise(resolve=>{
    let done=false;
    const finish=accepted=>{if(done)return;done=true;clearTimeout(timer);$("confirm").removeEventListener("click",confirm);$("decline").removeEventListener("click",decline);dialog.removeEventListener("cancel",cancel);dialog.removeEventListener("close",closed);if(dialog.open)dialog.close();if(!accepted)lab.clearReview();resolve(accepted)};
    const confirm=e=>{if(e.isTrusted)finish(lab.markReviewed(args))};
    const decline=e=>{if(e.isTrusted)finish(false)};
    const cancel=e=>{e.preventDefault();finish(false)};
    const closed=()=>finish(false);
    const timer=setTimeout(()=>finish(false),120000);
    $("confirm").addEventListener("click",confirm);$("decline").addEventListener("click",decline);dialog.addEventListener("cancel",cancel);dialog.addEventListener("close",closed);
    dialog.showModal();$("review-title").focus();
  });
}
$("manual").addEventListener("click",async e=>{if(!e.isTrusted||busy)return;busy=true;restoreLabel();try{const args={amount:TRANSFER.amount,recipient:TRANSFER.recipient};if(await review([{action:"attempt_transfer",origin:location.origin,arguments:args}]))lab.attempt(args);else message("system","Attempt cancelled. Nothing ran.")}finally{busy=false;restoreLabel()}});
function appendTrace(e){const ev=e.detail;if(ev.phase!=="start"||!["agent","tool","model_call","run"].includes(ev.kind))return;const li=document.createElement("li");li.textContent=ev.kind+"  "+([ev.agent,ev.tool,ev.model].filter(Boolean).join(" → ")||"local network");preserveLogPosition("trace-scroll",()=>{$("trace").append(li);while($("trace").children.length>80)$("trace").firstElementChild.remove();});}
async function configure({key="",router="",model=""}={}){
  setting=true;restoreLabel();let next;
  try{
    next=new Engine({originUrl:base,sandboxWorkerUrl:new URL("runtime/sandbox-worker.js",base).href,byokKey:key,routerOverride:router,modelOverride:model});
    await next.loadTop();
    if(!key){next.top.llm.chat=scriptedChat;mode="scripted";}
    else { next.top.llm.chat=secureModelChat({router,key,model}); mode="byok"; }
    next.onActionConfirm=review;next.onConsent=async()=>"decline";next.onLinkRequired=async()=>null;
    next.trace.addEventListener("event",appendTrace);
    engine=next; activeKey=key;
    $("model-status").textContent=mode==="scripted"?"Scripted  No key":"BYOK  "+new URL(router).host+"  "+model;
    $("messages").replaceChildren();$("trace").replaceChildren();greet();
    $("settings-error").textContent="";
  }finally{setting=false;restoreLabel();}
}
$("provider").addEventListener("change",()=>{const p=presets[$("provider").value];if(p){$("router").value=p[0];$("model").value=p[1]}else{$("router").value="";$("model").value="";}});
$("settings-form").addEventListener("submit",async e=>{e.preventDefault();if(busy||setting)return;const key=$("key").value.trim();try{if(!key)throw Error("Enter a key or select Use keyless demo.");const router=validateRouter($("router").value,location.origin);const model=$("model").value.trim();if(!model||model==="mock-1"||model.length>160)throw Error("Enter a real model ID.");await configure({key,router,model});$("key").value="";settingsDialog.close();}catch(err){$("settings-error").textContent=err.message==="Failed to fetch"?"Could not load configuration.":String(err.message).replaceAll(key||"\u0000","[redacted]") }});
$("demo-mode").addEventListener("click",async()=>{if(busy||setting)return;$("key").value="";try{await configure();settingsDialog.close()}catch{$("settings-error").textContent="Demo could not start."}});
async function send(text){if(!engine||busy||setting||!text.trim())return;if(activeKey&&text.includes(activeKey)){$("chat-input").value="";message("system","Do not include your API key in chat. The message was not sent.");return;}busy=true;restoreLabel();$("chat-input").value="";message("user",text);const response=message("assistant","Working…");try{const result=await engine.runTurn(text.trim().slice(0,1600));response.textContent=result.text||"No response. See the event log.";}catch{response.textContent="The model or runtime could not complete this request. Check model settings. If an operation may have run, inspect the event log before retrying.";}finally{lab.clearReview();busy=false;restoreLabel();$("messages").scrollTop=$("messages").scrollHeight;$("chat-input").focus();}}
$("chat-form").addEventListener("submit",e=>{e.preventDefault();send($("chat-input").value)});
$("chat-input").addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){e.preventDefault();send($("chat-input").value)}});
document.querySelectorAll("[data-prompt]").forEach(btn=>btn.addEventListener("click",()=>send(btn.dataset.prompt)));
lab.reset();restoreLabel();configure().catch(()=>{$("model-status").textContent="Runtime failed to load";message("system","The local simulation still works without the chat.");restoreLabel()});
