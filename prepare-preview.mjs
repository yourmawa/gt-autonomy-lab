// Stage only files intended to be hosted. No repository metadata, test data or tools.
import {cp, mkdir, rm} from "node:fs/promises";
import {fileURLToPath} from "node:url";
import {join} from "node:path";
const root=fileURLToPath(new URL(".",import.meta.url));
const dest=join(root,".preview");
const files=["_headers","index.html","style.css","guided.css","guided.js","guided-controller.js","app.js","lab-ui.js","policy.js","site-actions.js","demo-model.js","router.js","agent-manifest.json","gt_autonomy.hocon","gt_autonomy.network.json","links.json","agent-mcp.json",".well-known","bridge","runtime","legacy"];
await rm(dest,{recursive:true,force:true});
await mkdir(dest,{recursive:true});
for(const file of files)await cp(join(root,file),join(dest,file),{recursive:true});
console.log("Prepared .preview (static public assets only).");
