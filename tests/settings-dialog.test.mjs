import test from "node:test";
import assert from "node:assert/strict";
import {Engine} from "../runtime/engine.js";
import {lab} from "../policy.js";

class Element extends EventTarget {
  constructor(){super();this.children=[];this.dataset={};this.textContent="";this.value="";this.open=false;this.hidden=false;this.scrollHeight=0;this.clientHeight=100;this.scrollTop=0;this.disabled=false;}
  setAttribute(){}
  querySelectorAll(){return [];}
  append(...children){this.children.push(...children);}
  replaceChildren(...children){this.children=children;}
  showModal(){this.open=true;}
  close(){this.open=false;this.dispatchEvent(new Event("close"));}
  focus(){this.focused=true;}
}
test("model dialog cancellation clears unsaved keys; save and keyless close the dialog without granting permission or sending requests",async()=>{
  const ids=new Map(),element=id=>ids.get(id)||ids.set(id,new Element()).get(id);
  const originalLoad=Engine.prototype.loadTop,originalFetch=globalThis.fetch;
  let loads=0,requests=0;
  Engine.prototype.loadTop=async function(){loads++;this.top={llm:{}};};
  globalThis.fetch=async()=>{requests++;throw Error("No external requests in UI test");};
  globalThis.window=new EventTarget();
  globalThis.document={getElementById:element,querySelectorAll:()=>[],createElement:()=>new Element()};
  globalThis.location=new URL("http://127.0.0.1:8086/");
  const tick=()=>new Promise(resolve=>setImmediate(resolve));
  try{
    await import("../app.js");
    await tick();
    const initial=lab.state();
    assert.match(element("model-status").textContent,/Scripted/);
    element("settings-open").dispatchEvent(new Event("click"));
    assert.equal(element("settings").open,true);
    element("key").value="fake-unsaved-key";
    element("settings-close").dispatchEvent(new Event("click"));
    assert.equal(element("settings").open,false);
    assert.equal(element("key").value,"");
    assert.equal(loads,1);
    assert.deepEqual(lab.state(),initial);
    element("settings-open").dispatchEvent(new Event("click"));
    element("key").value="fake-ephemeral-key";
    element("router").value="https://api.otari.ai/api/v1";
    element("model").value="test-model";
    element("settings-form").dispatchEvent(new Event("submit",{cancelable:true}));
    await tick();
    assert.equal(element("settings").open,false);
    assert.equal(element("key").value,"");
    assert.match(element("model-status").textContent,/BYOK.*api.otari.ai/);
    assert.equal(loads,2);
    element("settings-open").dispatchEvent(new Event("click"));
    element("demo-mode").dispatchEvent(new Event("click"));
    await tick();
    assert.equal(element("settings").open,false);
    assert.match(element("model-status").textContent,/Scripted/);
    assert.equal(loads,3);
    assert.equal(requests,0);
    assert.deepEqual(lab.state(),initial);
  }finally{
    Engine.prototype.loadTop=originalLoad;
    globalThis.fetch=originalFetch;
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.location;
  }
});
