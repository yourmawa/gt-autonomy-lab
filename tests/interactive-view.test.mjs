import {test} from "node:test";
import assert from "node:assert/strict";
import {lab} from "../policy.js";

class Element extends EventTarget {
  constructor(){super();this.children=[];this.dataset={};this.textContent="";this.open=false;this.hidden=false;}
  append(...children){this.children.push(...children)}
  replaceChildren(...children){this.children=children;}
  showModal(){this.open=true;}
  close(){this.open=false;this.dispatchEvent(new Event("close"));}
  focus(){this.focused=true;}
}
test("read-only inspector views reflect observed trace and policy, never grant permission",async()=>{
  const ids=new Map();
  const element=id=>ids.get(id)||ids.set(id,new Element()).get(id);
  const buttons=["guide","specialist","gate","draft","audit","permission"].map(kind=>{
    const button=new Element();button.dataset.inspect=kind;return button;
  });
  const observers=[];
  globalThis.window=new EventTarget();
  globalThis.document={getElementById:element,querySelectorAll:()=>buttons,createElement:()=>new Element()};
  globalThis.MutationObserver=class{constructor(update){this.update=update;observers.push(this)}observe(){}};
  try{
    lab.reset();
    await import("../lab-ui.js");
    assert.equal(element("flow-gate").textContent,"Read-only");
    assert.match(element("permission-tooltip").textContent,/read and propose/);
    const start=lab.state();
    const titles=["Autonomy guide","Permission specialist","Authority check","Exact transfer scope","Two independent records","Authority check"];
    for(let i=0;i<buttons.length;i++){
      buttons[i].dispatchEvent(new Event("click"));
      assert.equal(element("lab-inspect").open,true);
      assert.equal(element("inspector-title").textContent,titles[i]);
      assert.deepEqual(lab.state(),start);
      element("inspector-done").dispatchEvent(new Event("click"));
      assert.equal(element("lab-inspect").open,false);
    }
    const trace=element("trace");
    for(const text of ["run  local network","agent  autonomy_guide","agent  permission_specialist","tool  website_get_lab_state"]){
      const li=new Element();li.textContent=text;trace.append(li);
    }
    observers.forEach(o=>o.update());
    assert.match(element("flow-guide").textContent,/1 observed entry/);
    assert.match(element("flow-specialist").textContent,/1 observed entry/);
    assert.equal(element("network-turns").textContent,"1 observed run");
    buttons[2].dispatchEvent(new Event("click"));
    lab.setPermission("approved");assert.equal(element("flow-gate").textContent,"Approved");assert.equal(element("permission-panel").dataset.state,"approved");assert.match(element("permission-tooltip").textContent,/separate confirmation/);
    lab.setPermission("revoked");assert.equal(element("flow-gate").textContent,"Revoked");assert.equal(element("permission-panel").dataset.state,"revoked");assert.equal(element("review-permission").dataset.state,"revoked");assert.match(element("permission-tooltip").textContent,/blocked/);
    assert.equal(element("lab-inspect").open,true);
    element("review").showModal();observers.forEach(o=>o.update());
    assert.equal(element("lab-inspect").open,false);
    assert.equal(lab.state().permission,"revoked");
    assert.equal(lab.state().last_receipt,null);
  }finally{
    delete globalThis.window;delete globalThis.document;delete globalThis.MutationObserver;
  }
});
