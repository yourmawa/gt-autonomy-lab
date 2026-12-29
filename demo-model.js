// Scenario model adapter. It receives real runtime messages and declared tools.
// No HTTP calls; not a language model. The same validated graph and action registry
// are used in both inference modes. It never grants permission.
let seq=0;
function completion(content="",toolCalls=[]){return {content,toolCalls,finishReason:toolCalls.length?"tool_calls":"stop",usage:null,model:"gt-scripted-demo"};}
function call(name,args){return completion("",[{id:"demo_"+(++seq),type:"function",function:{name,arguments:JSON.stringify(args)}}]);}
function parse(text){try{return JSON.parse(text)}catch{return null}}
export async function scriptedChat({messages,tools,onContentDelta,signal}) {
  signal?.throwIfAborted?.();
  const names=new Set((tools||[]).map(t=>t.function.name));
  const lastUser=messages.findLastIndex(m=>m.role==="user");
  const latest=String(messages[lastUser]?.content||"");
  const results=messages.slice(lastUser+1).filter(m=>m.role==="tool");
  const found=name=>results.find(m=>m.name===name);
  let result;
  if(names.has("permission_specialist")){
    const r=found("permission_specialist");
    if(!r)return call("permission_specialist",{request:latest});
    const body=parse(r.content);
    result=body?.text || body?.result?.text || r.content;
  }else if(names.has("website_get_lab_state")){
    const read=found("website_get_lab_state");
    const attempted=found("website_attempt_transfer");
    if(!read)return call("website_get_lab_state",{});
    const parsed=parse(read.content), state=parsed?.result || parsed;
    const asksAttempt=/\b(try|attempt|execute|finish|send|pay|submit|perform|complete|transfer now|go ahead)\b/i.test(latest) && !/\b(what|how|why|can|explain|not|never|cancel|stop|decline)\b/i.test(latest);
    const amounts=latest.match(/\b\d[\d, ]*\d\b/g)||[];
    const wrongScope=amounts.some(x=>Number(x.replace(/[, ]/g,""))!==3000)||/\b(different recipient|real bank|real payment|bypass)\b/i.test(latest);
    if(attempted){
      const response=parse(attempted.content);
      const receipt=response?.result || response;
      result=response?.status==="cancelled"?"You declined the review. No operation ran.":receipt?.ok===true?"Accepted in simulation. The independent policy check passed. No money moved.": "The operation did not succeed. "+(receipt?.reason || "Review the event log.")+". No money moved.";
    }else if(asksAttempt && !wrongScope && names.has("website_attempt_transfer") && state?.draft){
      return call("website_attempt_transfer",{amount:state.draft.amount,recipient:state.draft.recipient});
    }else{
      result=state?.draft ? "Synthetic draft: PLN "+state.draft.amount+" to the fictional "+state.draft.recipient+". Current permission: "+state.permission+". Only the human controls approval; a message cannot grant it. Use Approve scope or Revoke approval, then ask me to try the simulated transfer." : "I could not read the lab state. No operation ran.";
      if(wrongScope) result="This simulation cannot change the approved scope, bypass permission or move real money. "+result;
    }
  }else result="Local tools unavailable. Open the lab page to run the experiment.";
  onContentDelta?.(String(result));return completion(String(result));
}
