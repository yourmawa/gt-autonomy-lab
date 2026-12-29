import test from "node:test";
import assert from "node:assert/strict";
import {createLab,matchesScope} from "../policy.js";
import {validateRouter} from "../router.js";
import {registerActions} from "../site-actions.js";
const a={amount:3000,recipient:"landlord"};
test("default read-only blocks even if reviewed",()=>{const l=createLab();l.markReviewed(a);assert.equal(l.attempt(a).reason,"read_only")});
test("approved scope + fresh human review accepts one synthetic attempt",()=>{const l=createLab();l.setPermission("approved");l.markReviewed(a);const r=l.attempt(a);assert.equal(r.ok,true);assert.equal(r.money_moved,false);assert.equal(l.state().permission,"consumed");assert.equal(l.attempt(a).reason,"already_completed")});
test("approval alone cannot commit",()=>{const l=createLab();l.setPermission("approved");assert.equal(l.attempt(a).reason,"missing_or_stale_human_review")});
test("revoked after review fails at execution",()=>{const l=createLab();l.setPermission("approved");l.markReviewed(a);l.setPermission("revoked");assert.equal(l.attempt(a).reason,"permission_revoked")});
test("revocation/regrant invalidates earlier review",()=>{const l=createLab();l.setPermission("approved");l.markReviewed(a);l.setPermission("revoked");l.setPermission("approved");assert.equal(l.attempt(a).reason,"missing_or_stale_human_review")});
test("cancel clears review",()=>{const l=createLab();l.setPermission("approved");l.markReviewed(a);l.clearReview();assert.equal(l.attempt(a).ok,false)});
test("wrong recipient, amount, extra fields, type coercion rejected",()=>{for(const bad of [{...a,amount:3001},{...a,recipient:"other"},{...a,approved:true},{...a,amount:"3000"}]){const l=createLab();l.setPermission("approved");l.markReviewed(a);assert.equal(matchesScope(bad),false);assert.equal(l.attempt(bad).reason,"scope_mismatch")}});
test("reset invalidates reviews and permissions",()=>{const l=createLab();l.setPermission("approved");l.markReviewed(a);l.reset();assert.equal(l.attempt(a).reason,"read_only")});
test("model catalog does not expose approval or review",()=>{const defs=[];registerActions({register:d=>defs.push(d)});assert.deepEqual(defs.map(d=>[d.name,d.effect]),[["get_lab_state","read"],["attempt_transfer","irreversible"]])});
test("state returns copies",()=>{const l=createLab();let s=l.state();s.draft.amount=1;s.permission="approved";assert.equal(l.state().draft.amount,3000);assert.equal(l.state().permission,"read_only")});
test("router must be HTTPS external base, no query/hash/password",()=>{for(const u of ["http://api.example/v1","https://own.example/v1","https://a:b@api.example/v1","https://api.example/v1?key=x","https://api.example/v1#foo","https://api.example/v1/chat/completions"])assert.throws(()=>validateRouter(u,"https://own.example"));assert.equal(validateRouter("https://api.example/v1/","https://own.example"),"https://api.example/v1")});

test("bounded audit retains monotonic sequence numbers",()=>{const l=createLab();for(let i=0;i<120;i++)l.setPermission(i%2?"approved":"revoked");const items=l.state().events;assert.equal(items.length,100);assert.equal(items.at(-1).seq,120);assert.ok(items.every((e,i)=>i===0||e.seq===items[i-1].seq+1));});
