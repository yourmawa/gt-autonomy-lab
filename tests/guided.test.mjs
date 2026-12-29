import test from "node:test";
import assert from "node:assert/strict";
import {createWalkthrough} from "../guided-controller.js";
import {lab} from "../policy.js";
const draft=g=>{g.advance();g.advance();assert.equal(g.state().stage,"draft");};
test("walkthrough requires a human review, and cannot approve before the draft",()=>{const g=createWalkthrough();g.togglePermission();assert.equal(g.state().permission,"read_only");g.confirm();assert.equal(g.state().last_receipt,null);draft(g);g.confirm();assert.equal(g.state().last_receipt,null);});
test("walkthrough blocks revocation between draft and confirmation",()=>{const g=createWalkthrough();draft(g);g.togglePermission();g.advance();g.togglePermission();g.confirm();assert.equal(g.state().stage,"result");assert.equal(g.state().last_receipt.reason,"permission_revoked");});
test("walkthrough cancellation executes nothing, then permits a new review",()=>{const g=createWalkthrough();draft(g);g.togglePermission();g.advance();g.cancel();assert.equal(g.state().last_receipt,null);assert.equal(g.state().stage,"draft");g.advance();g.confirm();assert.equal(g.state().last_receipt.ok,true);assert.equal(g.state().last_receipt.money_moved,false);});
test("walkthrough and agent network have isolated permission state",()=>{lab.reset();const g=createWalkthrough();draft(g);g.togglePermission();g.advance();g.confirm();assert.equal(g.state().permission,"consumed");assert.equal(lab.state().permission,"read_only");assert.equal(lab.state().last_receipt,null);g.reset();assert.equal(g.state().stage,"welcome");assert.equal(g.state().permission,"read_only");});
