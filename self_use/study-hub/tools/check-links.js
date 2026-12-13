// Run on YOUR computer (needs Node 18+ and internet): node tools/check-links.js
// Opens every link in data/resources.js and prints the ones that fail. Some sites block scripts (403/429); open those by hand.
const fs=require("fs"),vm=require("vm"),path=require("path");
const c={};c.window=c;vm.createContext(c);
["config","resources"].forEach(f=>vm.runInContext(fs.readFileSync(path.join(__dirname,"../data",f+".js"),"utf8"),c));
const list=Object.values(c.HUB.byId);let i=0,bad=[];
async function one(r){try{const ctl=AbortSignal.timeout(15000);let res=await fetch(r.url,{method:"GET",redirect:"follow",signal:ctl,headers:{"user-agent":"Mozilla/5.0"}});
 if(res.status>=400)bad.push([res.status,r.id,r.url])}catch(e){bad.push(["ERR",r.id,r.url])}}
(async()=>{const pool=Array.from({length:8},async()=>{while(i<list.length)await one(list[i++])});await Promise.all(pool);
 bad.sort();console.log("checked",list.length,"links;",bad.length,"need a look");bad.forEach(b=>console.log(b.join("  ")))})();
