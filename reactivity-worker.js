'use strict';
importScripts('reactivity-core.js');
self.onmessage=({data})=>{try{const result=frontierFields(data.q,data.quality,p=>self.postMessage({type:'progress',percent:p}));self.postMessage({type:'result',result},[result.donor.buffer,result.acceptor.buffer,result.dual.buffer]);}catch(e){self.postMessage({type:'error',message:e.message});}};
