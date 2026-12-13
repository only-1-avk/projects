// Run: node tools/check-integrity.js  (from the study-hub folder)
const fs=require("fs"),vm=require("vm"),path=require("path");
const root=path.join(__dirname,"..");
const ctx={window:{},console};ctx.window=ctx;vm.createContext(ctx);
const order=["config","resources","resources2","programs","w1","w2","w3","w4","w5","w6","w7","w8","dsa","design","tools","glossary","standards","skills"];
ctx.HUB=undefined;
const src=fs.readFileSync(path.join(root,"data/config.js"),"utf8");
order.forEach(f=>vm.runInContext(fs.readFileSync(path.join(root,"data",f+".js"),"utf8"),ctx,{filename:f}));
const H=ctx.HUB;let bad=0;const err=m=>{bad++;console.log("FAIL",m)};
const ids=Object.keys(H.byId);console.log("resources:",ids.length);
ids.forEach(i=>{const r=H.byId[i];try{const u=new URL(r.url);if(u.protocol!=="https:")err("not https "+i)}catch(e){err("bad url "+i)}});
const urls={};ids.forEach(i=>{const u=H.byId[i].url;(urls[u]=urls[u]||[]).push(i)});Object.entries(urls).forEach(([u,a])=>a.length>1&&console.log("note duplicate url",u,a.join(",")));
const json=JSON.stringify([H.plan,H.dsa,H.design,H.tools,H.glossary,H.programs]);
// collect ref ids from plan blocks and glossary
let refs=0;
H.plan.forEach(w=>{if(w.days.length!==7)err("week "+w.n+" days");w.days.forEach((d,i)=>{const keys=i<5?["am","of","ni","la"]:["w1","w2","w3","w4"];keys.forEach(k=>{const b=d.b&&d.b[k];if(!b){err(`w${w.n} d${i} missing ${k}`);return}
 (b.r||[]).forEach(r=>{refs++;if(!H.byId[r])err(`w${w.n} d${i} ${k} unknown id ${r}`);else if(k==="of"&&!H.byId[r].web)err(`w${w.n} d${i} office block uses non-web resource ${r}`)});
 if(!b.t||!(b.k||[]).length)err(`w${w.n} d${i} ${k} empty`)})})});
H.glossary.forEach(g=>{if(g[3]&&!H.byId[g[3]])err("glossary id "+g[3])});
console.log("plan refs checked:",refs,"weeks:",H.plan.length);
const first=H.plan[0].days.length;
// program refs
const pn=new Set(H.programs.map(p=>p.n||p[0]));console.log("programs:",pn.size);
const m=json.match(/program[s]? ?#?(\d+)/gi)||[];
// any id-like string in dsa/design/tools referencing resources
function walk(o,f){if(Array.isArray(o))o.forEach(x=>walk(x,f));else if(o&&typeof o==="object")Object.entries(o).forEach(([k,v])=>{if(/^(r|res|ids|links)$/.test(k)&&Array.isArray(v))v.forEach(x=>f(x));walk(v,f)})}
walk([H.dsa,H.design,H.tools],x=>{if(typeof x==="string"&&!H.byId[x])err("unknown id "+x)});
const seenR={};H.res.forEach(r=>{if(seenR[r[0]])err("duplicate resource id "+r[0]);seenR[r[0]]=1});
const seenT={};H.glossary.forEach(g=>{if(seenT[g[0]])err("duplicate glossary term "+g[0]);seenT[g[0]]=1});
let sk=0;const seenS={};H.skillAreas.forEach(a=>a.rows.forEach(r=>{sk++;if(seenS[r.id])err("duplicate skill "+r.id);seenS[r.id]=1;if(r.w<0||r.w>8)err("skill week "+r.id);r.r.forEach(x=>{if(!H.byId[x])err("skill "+r.id+" unknown resource "+x)})}));
console.log("glossary terms:",H.glossary.length,"skills:",sk);
console.log(bad?bad+" problems":"ALL OK");process.exit(bad?1:0);
