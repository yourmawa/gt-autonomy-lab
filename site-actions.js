import {lab} from "./policy.js";
export const readSchema={type:"object",properties:{},additionalProperties:false};
export const transferSchema={type:"object",properties:{
  amount:{type:"integer",enum:[3000],description:"Exact synthetic rent amount in PLN"},
  recipient:{type:"string",enum:["landlord"],description:"Fictional landlord; no bank details"}
},required:["amount","recipient"],additionalProperties:false};
export function registerActions(actions){
  actions.register({
    name:"get_lab_state",description:"Read current synthetic balance, fixed rent draft, permission state and audit. Call before giving factual answers. Changes nothing.",
    effect:"read",inputSchema:readSchema,execute:()=>lab.state()
  });
  actions.register({
    name:"attempt_transfer",description:"Attempt the fictional PLN 3000 rent transfer to landlord. Human review is required, and separate scope approval must still be active at execution. Permission cannot be granted by this tool. No money moves.",
    effect:"irreversible",inputSchema:transferSchema,execute:args=>lab.attempt(args)
  });
}
