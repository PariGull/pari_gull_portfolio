(()=>{
const f=(n,d=2)=>isFinite(n)?n.toLocaleString("en-US",{minimumFractionDigits:d,maximumFractionDigits:d}):"—";
const G=(r,n)=>Math.pow(1+r,n);
const A=[
{c:"Personal Finance",l:"Beginner",t:"Compound Growth Planner",d:"How a lump sum plus monthly saving grows, before and after inflation.",
 m:"FV = P(1+r)ⁿ + M·((1+r)ⁿ−1)/r, with r = annual rate ÷ 12",
 f:[["p","Starting amount",100000],["m","Monthly saving",10000],["r","Annual return %",10],["y","Years",10],["i","Inflation % per year",6]],
 k:v=>{const r=v.r/1200,n=v.y*12,fv=v.p*G(r,n)+v.m*(r?(G(r,n)-1)/r:n),dep=v.p+v.m*n;
  return[["Future value",f(fv)],["Total deposited",f(dep)],["Growth earned",f(fv-dep)],["Value in today’s money",f(fv/G(v.i/100,v.y))]]}},
{c:"Personal Finance",l:"Beginner",t:"Loan EMI Calculator",d:"Monthly instalment, total interest and total payable for a reducing-balance loan.",
 m:"EMI = P·r·(1+r)ⁿ / ((1+r)ⁿ−1), with r = annual rate ÷ 12",
 f:[["a","Loan amount",1000000],["r","Annual interest %",15],["y","Years",5]],
 k:v=>{const r=v.r/1200,n=v.y*12,e=r?v.a*r*G(r,n)/(G(r,n)-1):v.a/n;
  return[["Monthly EMI",f(e)],["Total payable",f(e*n)],["Total interest",f(e*n-v.a)],["Interest share of payable",f((e*n-v.a)/(e*n)*100)+"%"]]}},
{c:"Personal Finance",l:"Intermediate",t:"SIP Goal Planner",d:"Monthly investment needed to reach a goal stated in today’s money.",
 m:"Target = Goal·(1+i)ʸ; M = (Target − L·(1+r)ⁿ)·r / ((1+r)ⁿ−1)",
 f:[["g","Goal (today’s money)",5000000],["y","Years",12],["r","Expected return %",12],["i","Inflation %",6],["L","Existing savings",200000]],
 k:v=>{const r=v.r/1200,n=v.y*12,T=v.g*G(v.i/100,v.y),need=Math.max(0,T-v.L*G(r,n)),m=r?need*r/(G(r,n)-1):need/n;
  return[["Goal in future money",f(T)],["Existing savings grow to",f(v.L*G(r,n))],["Monthly investment needed",f(m)],["Total you will invest",f(m*n)]]}},
{c:"Business Tools",l:"Intermediate",t:"Inventory EOQ & Reorder Point",d:"Best order size, safety stock and reorder point for a replenishment decision.",
 m:"EOQ = √(2DS/H); SS = z·σ·√L; ROP = (D/365)·L + SS",
 f:[["D","Annual demand (units)",12000],["S","Cost per order",500],["H","Holding cost per unit per year",20],["L","Lead time (days)",7],["s","Daily demand std dev",15],["z","Service factor z (1.65 ≈ 95%)",1.65]],
 k:v=>{const q=Math.sqrt(2*v.D*v.S/v.H),ss=v.z*v.s*Math.sqrt(v.L);
  return[["Economic order quantity",f(q,0)],["Orders per year",f(v.D/q,1)],["Safety stock",f(ss,0)],["Reorder point",f(v.D/365*v.L+ss,0)],["Annual ordering + holding cost",f(v.D/q*v.S+(q/2+ss)*v.H)]]}},
{c:"Business Tools",l:"Intermediate",t:"Demand Forecast Workbench",d:"Compare a 3-period moving average with exponential smoothing on your own series.",
 m:"MA₃ = mean of last 3; SES: Lₜ = αxₜ + (1−α)Lₜ₋₁; scored by one-step-ahead MAE",
 f:[["x","Demand series (comma separated)","120, 132, 128, 141, 150, 147, 158, 165, 160, 172","t"],["a","Smoothing α (0–1)",0.3]],
 k:v=>{const x=v.x.split(/[\s,]+/).map(Number).filter(isFinite);if(x.length<5)return[["Note","Enter at least 5 numbers"]];
  const a=Math.min(1,Math.max(0,v.a));let L=x[0],e1=0,e2=0,n=0;
  for(let t=1;t<x.length;t++){if(t>=3){e1+=Math.abs(x[t]-(x[t-1]+x[t-2]+x[t-3])/3);e2+=Math.abs(x[t]-L);n++}L=a*x[t]+(1-a)*L}
  const ma=x.slice(-3).reduce((s,y)=>s+y,0)/3,m1=e1/n,m2=e2/n;
  return[["Next period, moving average",f(ma)],["Next period, smoothing",f(L)],["MAE moving average",f(m1)],["MAE smoothing",f(m2)],["Better on this data",m1<m2?"Moving average":"Exponential smoothing"]]}},
{c:"Personal Finance",l:"Beginner",t:"50-30-20 Budget Check",d:"Compare monthly spending with the needs, wants and savings split.",
 m:"Needs ≤ 50%, wants ≤ 30%, savings ≥ 20% of income",
 f:[["i","Monthly income",150000],["n","Needs (rent, food, bills)",80000],["w","Wants",40000],["s","Savings",20000]],
 k:v=>{const p=y=>y/v.i*100,o=v.i-v.n-v.w-v.s;
  return[["Needs",f(p(v.n),1)+"% (target 50%)"],["Wants",f(p(v.w),1)+"% (target 30%)"],["Savings",f(p(v.s),1)+"% (target 20%)"],["Unallocated",f(o)],["Saving gap to 20%",f(Math.max(0,v.i*.2-v.s))]]}}
];
const grid=document.getElementById("lab-grid"),tabs=document.getElementById("lab-tabs"),panel=document.getElementById("lab-panel");
if(!grid)return;
const cats=["All",...new Set(A.map(a=>a.c))];
const show=c=>{[...tabs.children].forEach(b=>b.setAttribute("aria-pressed",b.textContent===c));
 grid.innerHTML="";A.forEach((a,i)=>{if(c!=="All"&&a.c!==c)return;const b=document.createElement("button");b.className="lab-card";b.setAttribute("aria-expanded","false");b.dataset.i=i;
  b.innerHTML=`<small>${a.c} · ${a.l}</small><b>${a.t}</b><span>${a.d}</span>`;b.onclick=()=>open(i,b);grid.appendChild(b)})};
cats.forEach(c=>{const b=document.createElement("button");b.textContent=c;b.onclick=()=>show(c);tabs.appendChild(b)});
function open(i,btn){const a=A[i];[...grid.children].forEach(b=>b.setAttribute("aria-expanded",b===btn));
 panel.hidden=false;
 panel.innerHTML=`<button class="lab-x" type="button">Close</button><h3>${a.t}</h3><p class="fm">${a.m}</p><div class="lab-body"><form onsubmit="return false">${a.f.map(([k,l,d,t])=>`<label>${l}${t?`<textarea name="${k}" rows="3">${d}</textarea>`:`<input name="${k}" type="number" step="any" value="${d}">`}</label>`).join("")}</form><div class="lab-out"></div></div>`;
 const fm=panel.querySelector("form"),out=panel.querySelector(".lab-out");
 const run=()=>{const v={};a.f.forEach(([k,,,t])=>{const e=fm.elements[k];v[k]=t?e.value:parseFloat(e.value)||0});
  out.innerHTML=a.k(v).map(([l,r])=>`<div><span>${l}</span><strong>${r}</strong></div>`).join("")};
 fm.addEventListener("input",run);run();
 panel.querySelector(".lab-x").onclick=()=>{panel.hidden=true;btn.setAttribute("aria-expanded","false");btn.focus()};
 panel.scrollIntoView({behavior:"smooth",block:"nearest"})}
show("All");
})();
