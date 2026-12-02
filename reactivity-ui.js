'use strict';
// Optional results view. No new SCF calculation.
let activeField='orbital',reactivityWorker=null,reactivityCache=null,reactivityRequest=0,orbitalThreshold=.05,orbitalRepresentation='solid',orbitalOpacity=1,reactivityLabels=[],reactivityView=null;
function stopReactivityWorker(){reactivityRequest++;if(reactivityWorker)reactivityWorker.terminate();reactivityWorker=null;}
function removeReactivityLabels(){for(const l of reactivityLabels)viewer.removeLabel(l);reactivityLabels=[];}
function setFieldKind(kind){
 const iso=$('iso');
 if(activeField==='orbital'&&kind!=='orbital'){orbitalThreshold=+iso.value;orbitalRepresentation=$('orbitalStyle').value;orbitalOpacity=$('opacity').value;$('orbitalStyle').value='transparent';$('opacity').value='.80';}
 if(kind==='orbital'&&activeField!=='orbital'){iso.min='.005';iso.max='.15';iso.step='.005';iso.value=orbitalThreshold;$('orbitalStyle').value=orbitalRepresentation;$('opacity').value=orbitalOpacity;}
 activeField=kind;
 $('isoLabel').textContent=kind==='orbital'?'Isosurface threshold':'Density isosurface (e/bohr³)';
 $('phaseLegend').hidden=kind!=='orbital';$('reactivityLegend').hidden=kind==='orbital';
}
function resetReactivity(){
 stopReactivityWorker();reactivityCache=null;reactivityView=null;removeReactivityLabels();setFieldKind('orbital');
 $('resultTabs').hidden=true;$('reactivityPanel').hidden=true;$('reactivitySelector').hidden=true;$('levels').hidden=false;$('atomNumbers').checked=false;$('reactivityDetails').open=false;$('reactivityRows').replaceChildren();
}
function orbitalResultReady(){
 stopReactivityWorker();removeReactivityLabels();setFieldKind('orbital');$('resultTabs').hidden=false;$('reactivityPanel').hidden=true;$('reactivitySelector').hidden=true;$('levels').hidden=false;$('orbitalsTab').classList.add('selected');$('reactivityTab').classList.remove('selected');
}
function densityCube(q,g,kind){
 const a=q.atoms,values=g[kind],out=['OrbitalLab frozen frontier density',kind+' e/bohr^3',a.length+' '+g.lo.join(' '),...g.N.map((n,i)=>n+' '+[0,1,2].map(j=>i===j?g.step:0).join(' ')),...a.map(p=>p.Z+' 0 '+p.r.join(' '))];
 for(let i=0;i<values.length;i+=6)out.push(Array.from(values.subarray(i,i+6),v=>v.toExponential(6)).join(' '));
 return out.join('\n');
}
function reactivityNumbers(){
 removeReactivityLabels();if(!$('atomNumbers').checked||activeField==='orbital'||!qmResult)return;
 qmResult.atoms.forEach((a,i)=>reactivityLabels.push(viewer.addLabel(a.el+(i+1),{position:{x:a.r[0]*bohr,y:a.r[1]*bohr,z:a.r[2]*bohr},fontSize:11,backgroundColor:'#273340',backgroundOpacity:.85,fontColor:'#ffffff',inFront:true})));viewer.render();
}
function showReactivityData(g,q,kind){
 if(q!==qmResult||activeField==='orbital')return;
 const v=reactivityView||viewer.getView(),old=+$('iso').value;
 const peak=kind==='donor'?g.maxH:kind==='acceptor'?g.maxL:g.maxD;
 setFieldKind(kind);const iso=$('iso');iso.min='.00001';iso.max=Math.max(.00002,Math.min(.2,peak*.98));iso.step='.00001';iso.value=Math.max(.00001,Math.min(+iso.max,old>0?old:Math.min(.015,peak*.2)));
 removeReactivityLabels();importCube(densityCube(q,g,kind),q.topology);viewer.setView(v);viewer.render();
 $('levels').hidden=true;$('heading').textContent=q.label+' · '+({donor:'Electron donation (f⁻)',acceptor:'Electron acceptance (f⁺)',dual:'Dual descriptor (Δf)'})[kind];
 $('status').textContent='Frozen-orbital approximation · RHF/'+q.basisName+' · no additional SCF';
 const bad=Math.abs(g.sumH-1)>.03||Math.abs(g.sumL-1)>.03;
 $('detail').textContent='Density integrals: f⁻ '+g.sumH.toFixed(3)+', f⁺ '+g.sumL.toFixed(3)+' (target 1 each) · grid '+g.step.toFixed(3)+' bohr'+(bad?' · Warning: grid/normalisation error; rankings may be unreliable.':'')+' · frontier subspaces '+g.g.h.length+' occupied / '+g.g.l.length+' virtual.';
 $('reactivityLegend').textContent=kind==='dual'?'Red: electron acceptor character (Δf > 0) · Blue: electron donor character (Δf < 0)':kind==='donor'?'Blue: electron donor character (f⁻)':'Red: electron acceptor character (f⁺)';
 const order=q.atoms.map((a,i)=>({a,i,h:g.popH[i],l:g.popL[i]})).sort((a,b)=>kind==='donor'?b.h-a.h:kind==='acceptor'?b.l-a.l:Math.abs(b.l-b.h)-Math.abs(a.l-a.h));
 const maxDonor=order.reduce((a,b)=>a.h>=b.h?a:b),maxAcceptor=order.reduce((a,b)=>a.l>=b.l?a:b),maxDual=order.reduce((a,b)=>a.l-a.h>=b.l-b.h?a:b),minDual=order.reduce((a,b)=>a.l-a.h<=b.l-b.h?a:b);const fmt=x=>x.a.el+(x.i+1),pct=x=>(100*x).toFixed(1);$('reactivitySummary').textContent=bad?'Density normalisation warning: site ranking may be unreliable.':kind==='dual'?'Strongest relative acceptor: '+fmt(maxDual)+' ('+pct(maxDual.l-maxDual.h)+' pp) · strongest relative donor: '+fmt(minDual)+' ('+pct(minDual.l-minDual.h)+' pp)':kind==='donor'?'Largest donor population: '+fmt(maxDonor)+' ('+pct(maxDonor.h)+'%)':'Largest acceptor population: '+fmt(maxAcceptor)+' ('+pct(maxAcceptor.l)+'%)';const body=$('reactivityRows');body.replaceChildren();
 for(const x of order){let tr=document.createElement('tr');for(const val of [x.a.el+(x.i+1),(100*x.h).toFixed(1),(100*x.l).toFixed(1),(100*(x.l-x.h)).toFixed(1),Number.isFinite(q.charges?.[x.i])?q.charges[x.i].toFixed(3):'—']){let td=document.createElement('td');td.textContent=val;tr.append(td)}body.append(tr)}
 const I=-g.g.H*27.211386,A=-g.g.L*27.211386,eta=(I-A)/2,mu=-(I+A)/2;
 $('globalReactivity').textContent='Orbital-energy estimates (eV): I ≈ '+I.toFixed(2)+' · A ≈ '+A.toFixed(2)+' · hardness η ≈ '+eta.toFixed(2)+' · electrophilicity ω ≈ '+(eta>0?(mu*mu/(2*eta)).toFixed(2):'undefined')+'. Koopmans-style estimates only; virtual orbital energies are not reliable electron affinities.';
 reactivityNumbers();
}
function enterReactivity(){
 if(!qmResult)return;
 $('orbitalsTab').classList.remove('selected');$('reactivityTab').classList.add('selected');$('reactivityPanel').hidden=false;$('reactivitySelector').hidden=false;$('levels').hidden=true;
 reactivityView=viewer.getView();
 const kind=$('reactivityKind').value;
 if(activeField==='orbital'){setFieldKind(kind);$('iso').min='.00001';$('iso').max='.2';$('iso').step='.00001';$('iso').value='.015';volume=null;render(false);}
 else {setFieldKind(kind);volume=null;render(false);}
 const q=qmResult,quality=+$('quality').value;
 if(reactivityCache?.q===q&&reactivityCache.quality===quality){showReactivityData(reactivityCache.g,q,kind);return;}
 stopReactivityWorker();const request=reactivityRequest;
 $('status').textContent='Computing frontier density maps…';$('detail').textContent='';$('reactivityRows').replaceChildren();$('globalReactivity').textContent='';$('reactivityLegend').textContent='Calculating…';$('reactivitySummary').textContent='';
 let w=new Worker('reactivity-worker.js?v=20261202b');reactivityWorker=w;
 w.onmessage=({data})=>{if(request!==reactivityRequest||q!==qmResult)return;if(data.type==='progress'){$('status').textContent='Computing frontier density maps… '+data.percent+'%';return;}stopReactivityWorker();if(data.type==='error'){$('status').textContent='Reactivity analysis failed: '+data.message;return;}reactivityCache={q,quality,g:data.result};try{showReactivityData(data.result,q,$('reactivityKind').value)}catch(e){$('status').textContent=e.message;}};
 w.onerror=e=>{if(request===reactivityRequest){stopReactivityWorker();$('status').textContent='Reactivity worker error: '+e.message;}};
 w.postMessage({q:{atoms:q.atoms,basis:q.basis,mos:q.mos},quality});
}
$('orbitalsTab').onclick=()=>{if(qmResult){stopReactivityWorker();try{showQM(qmSelected,false)}catch(e){$('status').textContent=e.message}}};
$('reactivityTab').onclick=enterReactivity;$('reactivityKind').onchange=enterReactivity;$('atomNumbers').onchange=reactivityNumbers;
