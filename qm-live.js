// Browser SCF integration. Pinned upstream worker, automatic WASM SIMD / scalar backend with JS fallback.
let qmWorker=null,qmResult=null,qmSelected=0;
const qmExamples={
'Formaldehyde':'4\nFormaldehyde approximate planar geometry\nC 0 0 0\nO 1.21 0 0\nH -.58 .94 0\nH -.58 -.94 0',
'Ethene':'6\nEthene approximate geometry\nC -.67 0 0\nC .67 0 0\nH -1.23 .93 0\nH -1.23 -.93 0\nH 1.23 .93 0\nH 1.23 -.93 0',
'Water':'3\nWater\nO 0 0 0\nH .757 .587 0\nH -.757 .587 0',
'Hydrogen':'2\nHydrogen\nH 0 0 -.37\nH 0 0 .37',
'Ammonia':'4\nAmmonia\nN 0 0 .12\nH .94 0 -.25\nH -.47 .814 -.25\nH -.47 -.814 -.25'};

// WASM integral progress is indeterminate between the start and completion callbacks.
let qmClock=null,qmStarted=0;
function updateQMClock(){
 const sec=Math.max(0,Math.floor((performance.now()-qmStarted)/1000));
 $('qmElapsed').textContent=Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0')+' elapsed';
}
function setQMPhase(message,percent=null){
 $('qmPhase').textContent=message;
 const bar=$('qmProgress');
 if(percent===null)bar.removeAttribute('value');else bar.value=Math.min(100,Math.max(0,percent));
}
function setQMBusy(busy){
 $('qmActivity').hidden=!busy;
 $('smilesRun').textContent=busy?'Calculating…':'Calculate orbitals';
 for(const id of ['smilesRun','build3d','drawRun','drawUse','qmrun']){
  $(id).disabled=busy||(typeof building!=='undefined'&&building)||(id.startsWith('draw')&&typeof editor!=='undefined'&&!editor);
 }
 $('qmcancel').disabled=!busy;
 if(busy){qmStarted=performance.now();updateQMClock();qmClock=setInterval(updateQMClock,250);setQMPhase('Loading basis set…');}
 else{clearInterval(qmClock);qmClock=null;}
}
function reportQMProgress(message){
 const m=message.match(/Computing ERIs\.\.\.\s*(\d+(?:\.\d+)?)%\s*(?:\[([^\]]+)\])?/i);
 if(m){
  const n=Number(m[1]),wasm=/WASM/i.test(m[2]||'');
  if(wasm&&n<100){setQMPhase('Computing electron repulsion integrals (WASM) — this stage has no intermediate percentage');return;}
  if(n===100){setQMPhase('Electron repulsion integrals complete',100);return;}
  setQMPhase('Computing electron repulsion integrals (JavaScript) · '+n+'% of reported integral progress',n);return;
 }
 setQMPhase(message);
}

function stopQM(){if(qmWorker)qmWorker.terminate();qmWorker=null;setQMBusy(false)}
function showQM(i,reset){if(typeof orbitalResultReady==='function')orbitalResultReady();qmSelected=i;let q=qmResult,mo=q.mos[i];let raw=qmCube(q,i);let view=reset?null:viewer.getView();importCube(raw,q.topology);if(view){viewer.setView(view);viewer.render()}let h=q.mos.filter(m=>m.occ===2).length-1,l=h+1;let name=i===h?'HOMO':i===l?'LUMO':i<h?'HOMO−'+(h-i):'LUMO+'+(i-l);$('heading').textContent=q.label+' · '+name;$('status').textContent='Live RHF/'+q.basisName+' · '+q.backend+' · SCF '+q.seconds.toFixed(1)+' s · fixed input geometry · signed ψ in atomic units';$('detail').textContent='Orbital energy: '+(mo.e*27.211386).toFixed(3)+' eV · HOMO–LUMO gap: '+((q.mos[l].e-q.mos[h].e)*27.211386).toFixed(3)+' eV (orbital gap, not excitation energy) · Total energy '+q.energy.toFixed(8)+' Eh';let box=$('levels');box.replaceChildren();q.mos.forEach((m,j)=>{let b=document.createElement('button');b.textContent=(j===h?'HOMO':j===l?'LUMO':'MO '+(j+1))+' '+(m.e*27.211386).toFixed(2)+' eV'+(m.occ?' ↑↓':'');b.className=j===i?'selected':'';b.onclick=()=>{try{showQM(j,false)}catch(e){$('status').textContent=e.message}};box.append(b)});}
async function runQM(){if(typeof resetReactivity==='function')resetReactivity();stopQM();qmResult=null;volume=null;displayTopology=null;$('bondSource').textContent='';viewer.removeAllModels();viewer.removeAllShapes();viewer.render();$('levels').replaceChildren();$('detail').textContent='';let xyzText=$('qmxyz').value.trim(),lines=xyzText.split(/\r?\n/),n=+lines[0],charge=Number($('qmcharge').value),basisName=$('qmbasis').value,topology=preparedTopology&&sameGeometry(xyzText,preparedTopology.xyz)?preparedTopology:null;try{if(!Number.isInteger(n)||n<2||n>60||lines.length!==n+2||!Number.isInteger(charge))throw Error('Enter 2–60 atoms in standard XYZ format, with integer charge.');const Z={H:1,He:2,Li:3,Be:4,B:5,C:6,N:7,O:8,F:9,Ne:10};let electrons=-charge,basisCount=0,elements=[];for(let line of lines.slice(2)){let a=line.trim().split(/\s+/);if(a.length!==4||!Z[a[0]]||a.slice(1).some(x=>!Number.isFinite(+x)))throw Error('Only H–Ne and finite Cartesian coordinates supported.');electrons+=Z[a[0]];elements.push(a[0])}if(electrons<=0||electrons%2)throw Error('Closed-shell even electron count required.');setQMBusy(true);if(matchMedia('(max-width:750px)').matches)$('resultsSection').scrollIntoView({block:'start',behavior:'smooth'});let w=new Worker('vendor/scf-worker.js');qmWorker=w;$('status').textContent='Loading basis…';let res=await fetch('vendor/'+encodeURIComponent(basisName)+'.gbs');if(!res.ok)throw Error('Basis fetch failed');let basisGBS=await res.text();if(qmWorker!==w)return;const counts={};for(const block of basisGBS.split('****')){let ls=block.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!x.startsWith('!'));let head=ls.findIndex(x=>/^[A-Z][a-z]?\s+0$/.test(x));if(head<0)continue;let el=ls[head].split(/\s+/)[0],count=0;if(!elements.includes(el))continue;for(let k=head+1;k<ls.length;){let h=ls[k++].split(/\s+/),n=Number(h[1]);if(!/^(S|P|SP|D|F)$/.test(h[0])||!Number.isInteger(n)||n<1||k+n>ls.length)throw Error('Unexpected basis format for '+el);count+=({S:1,P:3,SP:4,D:6,F:10,G:15})[h[0]];k+=n}counts[el]=count}for(let el of elements){if(!counts[el])throw Error('Selected basis does not cover '+el);basisCount+=counts[el]}if(basisCount>160)throw Error(basisCount+' Cartesian basis functions exceeds browser safety limit of 160. Try a smaller basis or molecule.');if(basisCount>80&&!window.confirm(basisCount+' Cartesian basis functions. This calculation may require substantial time and memory. Continue?')){stopQM();$('status').textContent='Calculation cancelled.';return;}$('status').textContent='Running SCF · '+basisCount+' Cartesian basis functions';setQMPhase('Initialising '+basisCount+' Cartesian basis functions…');let converged=false,backend='Not reported',scfStart=performance.now();w.onmessage=async({data:d})=>{if(qmWorker!==w)return;if(d.type==='progress'){if(d.message.startsWith('Config:'))backend=d.message.split(',')[0].replace('Config: ','');reportQMProgress(d.message);if(/^Converged after \d+ iterations$/i.test(d.message))converged=true;}else if(d.type==='iteration'){setQMPhase('SCF iteration '+d.iter+' · '+d.energy.toFixed(8)+' Eh'+(Number.isFinite(d.deltaE)?' · ΔE '+d.deltaE.toExponential(2)+' Eh':''));}else if(d.type==='step'&&d.id==='properties'&&d.status==='start'){setQMPhase('Calculating molecular properties…');}else if(d.type==='error'){stopQM();$('status').textContent=d.message}else if(d.type==='result'){try{setQMPhase('SCF complete · generating orbital surface…');await new Promise(resolve=>setTimeout(resolve,50));if(qmWorker!==w)return;if(!converged)throw Error('SCF convergence not confirmed; result withheld.');let q=parseMolden(d.moldenText);if(q.mos.filter(m=>m.occ===2).length!==electrons/2||!q.mos.some(m=>m.occ===0))throw Error('Unexpected orbital occupations');q.topology=topology;q.charges=d.mullikenCharges;q.energy=d.totalEnergy;q.backend=backend;q.seconds=(performance.now()-scfStart)/1000;q.label=lines[1]||'Molecule';q.basisName=basisName;qmResult=q;showQM(electrons/2-1,true);if(matchMedia('(max-width:750px)').matches)$('resultsSection').scrollIntoView({block:'start',behavior:'smooth'})}catch(e){$('status').textContent=e.message}finally{if(qmWorker===w)stopQM()}}};w.onerror=e=>{stopQM();$('status').textContent='Worker error: '+e.message};w.postMessage({type:'run-scf',xyzText,basisGBS,method:'RHF',charge,multiplicity:1,eriBackend:$('qmbackend').value,baseUrl:new URL('./',document.baseURI).pathname});}catch(e){stopQM();$('status').textContent=e.message}}
const exampleBonds={Formaldehyde:[[0,1,2],[0,2,1],[0,3,1]],Ethene:[[0,1,2],[0,2,1],[0,3,1],[1,4,1],[1,5,1]],Water:[[0,1,1],[0,2,1]],Hydrogen:[[0,1,1]],Ammonia:[[0,1,1],[0,2,1],[0,3,1]]};
function initQM(){for(let name of Object.keys(qmExamples)){let o=document.createElement('option');o.textContent=name;$('qmexample').append(o)}$('qmexample').onchange=()=>{const name=$('qmexample').value;$('qmxyz').value=qmExamples[name];preparedTopology=makeTopology(qmExamples[name],exampleBonds[name]);$('qmsmiles').value={Formaldehyde:'C=O',Ethene:'C=C',Water:'O',Hydrogen:'[H][H]',Ammonia:'N'}[name];$('status').textContent='Example selected. Calculate orbitals or preview 3D.';};$('qmxyz').value=qmExamples.Formaldehyde;preparedTopology=makeTopology(qmExamples.Formaldehyde,exampleBonds.Formaldehyde);$('qmrun').onclick=runQM;$('qmcancel').onclick=$('qmCancelResults').onclick=()=>{stopQM();$('status').textContent='Calculation cancelled'};$('mode').addEventListener('change',()=>{stopQM();$('livecontrols').hidden=$('mode').value!=='live';if($('mode').value==='live'&&viewer){$('hcontrols').hidden=true;$('qcontrols').hidden=true;volume=null;viewer.removeAllModels();viewer.removeAllShapes();viewer.render();$('levels').replaceChildren();$('detail').textContent='';$('heading').textContent='Live quantum chemistry';$('status').textContent='Enter SMILES or draw a molecule, then calculate orbitals.'}})}
initQM();
if(viewer)$('mode').dispatchEvent(new Event('change'));
