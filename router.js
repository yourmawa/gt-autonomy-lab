// Explicit, in-memory BYOK setup. No keys in storage, URL or model messages.
export function validateRouter(value, ownOrigin) {
  const url=new URL(value.trim());
  if(url.protocol!=="https:" || url.username || url.password || url.search || url.hash || url.origin===ownOrigin)
    throw Error("Enter an external HTTPS OpenAI-compatible base URL, with no login, query or fragment.");
  if(/\/chat\/completions\/?$/.test(url.pathname)) throw Error("Enter only the provider base URL, without /chat/completions.");
  return url.href.replace(/\/$/,"");
}

// A small, fail-closed wire adapter around the unchanged upstream SSE parser.
// No redirect, credentials/cookies, analytics, same-origin proxy or persisted key.
import { LlmClient } from "./runtime/llm.js";
export function secureModelChat({router,key,model,fetchImpl=globalThis.fetch}) {
  const endpoint=router+"/chat/completions";
  const parser=new LlmClient({baseUrl:router,apiKey:"",mock:false});
  return async ({messages,tools,signal})=>{
    if(!key)throw Error("Provider key required.");
    const body=JSON.stringify({model,messages,stream:true,...(tools?.length?{tools,tool_choice:"auto"}:{})});
    if(body.includes(key))throw Error("A credential was detected in model input. Remove it and start a new chat.");
    const headers={"Content-Type":"application/json","Authorization":"Bearer "+key};
    if(new URL(router).host==="api.anthropic.com")headers["anthropic-dangerous-direct-browser-access"]="true";
    const response=await fetchImpl(endpoint,{method:"POST",headers,body,signal,redirect:"error",credentials:"omit",cache:"no-store",referrerPolicy:"no-referrer"});
    if(!response.ok)throw Error("Provider returned HTTP "+response.status+". Check the model, key and provider.");
    let result;
    if((response.headers.get("content-type")||"").includes("text/event-stream"))result=await parser._readSse(response,undefined,undefined,signal);
    else {
      const data=await response.json(),choice=data.choices?.[0];
      if(!choice)throw Error("Invalid model response.");
      result={content:choice.message?.content||"",toolCalls:choice.message?.tool_calls||[],finishReason:choice.finish_reason,usage:data.usage||null,model:data.model||model};
    }
    // A provider can see its own key; do not propagate an echoed key into a trace/tool/chat.
    if(JSON.stringify(result).includes(key))throw Error("Credential detected in provider response; discarded.");
    if(!result.content&&!result.toolCalls?.length)throw Error("Empty model response.");
    return result;
  };
}
