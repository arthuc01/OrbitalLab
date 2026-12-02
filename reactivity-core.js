'use strict';
function frontierGroups(q,tol=1e-5){
 const occ=q.mos.map((m,i)=>({...m,i})).filter(m=>m.occ===2),vir=q.mos.map((m,i)=>({...m,i})).filter(m=>m.occ===0);
 if(!occ.length||!vir.length)throw Error("Both occupied and virtual orbitals required");
 const H=Math.max(...occ.map(m=>m.e)),L=Math.min(...vir.map(m=>m.e));
 return {h:occ.filter(m=>H-m.e<=tol).map(m=>m.i),l:vir.filter(m=>m.e-L<=tol).map(m=>m.i),H,L,tol};
}
function frontierFields(q,requested=.18,notify=()=>{}){
 const {atoms,basis,mos}=q,g=frontierGroups(q);
 if(![.12,.18,.30].includes(requested))requested=.18;
 const minExp=Math.min(...basis.flatMap(b=>b.prim.map(p=>p[0])));
 const pad=Math.max(7,Math.min(18,Math.sqrt(10/minExp)));
 const lo=[0,1,2].map(i=>Math.min(...atoms.map(a=>a.r[i]))-pad),hi=[0,1,2].map(i=>Math.max(...atoms.map(a=>a.r[i]))+pad);
 let step=requested,N=hi.map((v,i)=>Math.ceil((v-lo[i])/step)+1);
 while(N.reduce((a,b)=>a*b,1)>1000000){step*=1.08;N=hi.map((v,i)=>Math.ceil((v-lo[i])/step)+1)}
 const size=N.reduce((a,b)=>a*b,1),donor=new Float32Array(size),acceptor=new Float32Array(size),dual=new Float32Array(size);
 const popH=new Float64Array(atoms.length),popL=new Float64Array(atoms.length);
 const inds=[...g.h,...g.l],coeff=basis.map((_,b)=>inds.map(i=>mos[i].c[b])),amp=new Float64Array(inds.length);
 // Separable Gaussian factors: exp(-alpha*x*x) x^l, evaluated once per axis.
 const pre=basis.map(b=>b.prim.map(([ex,w])=>({w,axes:[0,1,2].map(t=>Float64Array.from({length:N[t]},(_,i)=>{let d=lo[t]+i*step-atoms[b.a].r[t];return Math.exp(-ex*d*d)*d**b.power[t]}))})));
 let pos=0,sumH=0,sumL=0,maxH=0,maxL=0,maxD=0;
 for(let i=0;i<N[0];i++){
   if(i%5===0)notify(Math.round(100*i/N[0]));
   for(let j=0;j<N[1];j++)for(let k=0;k<N[2];k++){
     amp.fill(0);
     for(let b=0;b<pre.length;b++){let v=0;for(let p of pre[b])v+=p.w*p.axes[0][i]*p.axes[1][j]*p.axes[2][k];for(let m=0;m<amp.length;m++)amp[m]+=v*coeff[b][m]}
     let dh=0,dl=0;for(let m=0;m<g.h.length;m++)dh+=amp[m]**2/g.h.length;for(let m=g.h.length;m<amp.length;m++)dl+=amp[m]**2/g.l.length;
     donor[pos]=dh;acceptor[pos]=dl;dual[pos]=dl-dh;pos++;
     // Real-space Voronoi integration, including all AO overlap/interference terms.
     let nearest=0,best=Infinity;const x=lo[0]+i*step,y=lo[1]+j*step,z=lo[2]+k*step;
     for(let a=0;a<atoms.length;a++){let p=atoms[a].r,d=(x-p[0])**2+(y-p[1])**2+(z-p[2])**2;if(d<best){best=d;nearest=a}}
     const weight=(i===0||i===N[0]-1?.5:1)*(j===0||j===N[1]-1?.5:1)*(k===0||k===N[2]-1?.5:1)*step**3;
     popH[nearest]+=dh*weight;popL[nearest]+=dl*weight;sumH+=dh*weight;sumL+=dl*weight;maxH=Math.max(maxH,dh);maxL=Math.max(maxL,dl);maxD=Math.max(maxD,Math.abs(dl-dh));
   }
 }
 return {g,lo,N,step,donor,acceptor,dual,popH:Array.from(popH),popL:Array.from(popL),sumH,sumL,maxH,maxL,maxD};
}
if(typeof module!=='undefined')module.exports={frontierGroups,frontierFields};
