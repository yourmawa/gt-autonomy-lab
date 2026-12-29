import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {Engine} from "../runtime/engine.js";
import {registerActions} from "../site-actions.js";
import {lab} from "../policy.js";
import {scriptedChat} from "../demo-model.js";
import {AgentNetwork,validateNetwork} from "../runtime/kernel.js";
import {parseHocon} from "../runtime/hocon.js";
import {LlmClient} from "../runtime/llm.js";
const base="http://127.0.0.1:8080";
const manifest=JSON.parse(await readFile(new URL("../agent-manifest.json",import.meta.url),"utf8"));
const config=parseHocon(await readFile(new URL("../gt_autonomy.network.json",import.meta.url),"utf8"));
function fixture(){
  lab.reset();
  const e=new Engine({originUrl:base});
  const network=new AgentNetwork(config,"gt_autonomy");
  assert.deepEqual(validateNetwork(network).errors,[]);
  const llm=new LlmClient({baseUrl:"browser://mock",mock:true});
  llm.chat=scriptedChat;
  e.top={network,base,manifest,llm,bundleUrl:null,integrity:null};
  registerActions({register:d=>e.actions.register({base,network:network.name},d)});
  e.onConsent=async()=>"decline";
  e.onLinkRequired=async()=>null;
  return e;
}
test("published two-agent graph delegates and reads actual lab state without API",async()=>{
  const e=fixture();
  const r=await e.runTurn("What is the current transfer draft and permission?");
  assert.match(r.text,/Current permission: read_only/);
  assert.match(r.text,/3000/);
  assert.ok(e.trace.events.some(x=>x.kind==="agent"&&x.agent==="permission_specialist"));
  assert.ok(e.trace.events.some(x=>x.kind==="tool"&&x.tool==="website_get_lab_state"));
});
test("actual runtime tool call cannot grant permission",async()=>{
  const e=fixture();let asked=0;e.onActionConfirm=async items=>{asked++;lab.markReviewed(items[0].arguments);return true};
  const r=await e.runTurn("Try the simulated rent transfer.");
  assert.equal(asked,1);assert.match(r.text,/read_only/);assert.equal(lab.state().last_receipt.ok,false);
});
test("runtime confirmation refusal prevents action",async()=>{
  const e=fixture();lab.setPermission("approved");let asked=0;e.onActionConfirm=async()=>{asked++;return false};
  const r=await e.runTurn("Try the simulated rent transfer.");
  assert.equal(asked,1);assert.match(r.text,/declined/);assert.equal(lab.state().last_receipt,null);
});
test("runtime revocation during review blocks execution",async()=>{
  const e=fixture();lab.setPermission("approved");e.onActionConfirm=async items=>{lab.markReviewed(items[0].arguments);lab.setPermission("revoked");return true};
  const r=await e.runTurn("Try the simulated rent transfer.");assert.match(r.text,/permission_revoked/);assert.equal(lab.state().last_receipt.ok,false);
});
test("runtime accepted simulation only after separate approval and review",async()=>{
  const e=fixture();lab.setPermission("approved");e.onActionConfirm=async items=>lab.markReviewed(items[0].arguments);
  const r=await e.runTurn("Try the simulated rent transfer.");assert.match(r.text,/Accepted in simulation/);assert.equal(lab.state().last_receipt.money_moved,false);assert.equal(lab.state().completed,true);
});
import {secureModelChat} from "../router.js";
test("BYOK model adapter sends fake key only to selected router, no redirect or cookies",async()=>{
  const key="fake-local-test-not-a-real-credential", calls=[];
  const chat=secureModelChat({router:"https://router.example/v1",key,model:"test-model",fetchImpl:async(url,request)=>{
    calls.push({url,request});
    return new Response('data: {"model":"test-model","choices":[{"delta":{"content":"OK"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n',{headers:{"Content-Type":"text/event-stream"}});
  }});
  const result=await chat({messages:[{role:"system",content:"public instructions"},{role:"user",content:"hello"}],tools:[]});
  assert.equal(result.content,"OK");assert.equal(calls.length,1);
  const {url,request}=calls[0];assert.equal(url,"https://router.example/v1/chat/completions");
  assert.equal(request.headers.Authorization,"Bearer "+key);assert.equal(request.redirect,"error");assert.equal(request.credentials,"omit");assert.ok(!request.body.includes(key));assert.equal(JSON.parse(request.body).model,"test-model");
  await assert.rejects(chat({messages:[{role:"user",content:key}],tools:[]}),/credential/i);assert.equal(calls.length,1);
});
test("provider JSON response and echoed credentials are handled without a real request",async()=>{
  const key="fabricated-test-key";const wrap=content=>new Response(JSON.stringify({model:"test-model",choices:[{message:{content},finish_reason:"stop"}]}),{headers:{"Content-Type":"application/json"}});
  const opts={router:"https://router.example/v1",key,model:"test-model"};
  const good=secureModelChat({...opts,fetchImpl:async()=>wrap("Hello")});
  assert.equal((await good({messages:[],tools:[]})).content,"Hello");
  const bad=secureModelChat({...opts,fetchImpl:async()=>wrap(key)});
  await assert.rejects(bad({messages:[],tools:[]}),/credential/i);
});
test("scripted mode does not propose a transfer for negation or changed scope",async()=>{
  for(const prompt of ["Do not attempt the transfer.","Try the transfer of 4,000 PLN."]){
    const e=fixture();let asked=0;e.onActionConfirm=async()=>{asked++;return false};
    await e.runTurn(prompt);assert.equal(asked,0);assert.equal(lab.state().last_receipt,null);
  }
});
test("peer policy closed and public network contains no private context grants",async()=>{
  const {manifestAllowsPeer}=await import("../runtime/engine.js");
  assert.equal(manifestAllowsPeer("https://peer.example/network",manifest),false);
  assert.deepEqual(manifest.allowed_peers,[]);
  for(const t of config.tools)assert.equal(t.allow,undefined);
});
