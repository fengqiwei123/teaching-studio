'use strict';
(() => {
  const loading=new Map();
  window.KAIJIANG_MATERIALS=Object.create(null);
  window.loadQuestionMaterial=async q=>{
    if(!q.materialBundle || q.materialReady)return q;
    const file=q.materialBundle;
    if(!/^material-[a-f0-9]{12}\.js$/.test(file))throw Error('Invalid material bundle');
    if(!window.KAIJIANG_MATERIALS[q.id]) {
      if(!loading.has(file)) {
        const promise=new Promise((resolve,reject)=>{
          const script=document.createElement('script');script.src=file;script.async=true;
          let finished=false;
          const finish=error=>{if(finished)return;finished=true;clearTimeout(timer);script.onload=script.onerror=null;script.remove();error?reject(error):resolve()};
          const timer=setTimeout(()=>finish(Error('Material request timed out')),25000);
          script.onload=()=>finish();script.onerror=()=>finish(Error('Material request failed'));document.head.append(script);
        });
        loading.set(file,promise);
        promise.catch(()=>{if(loading.get(file)===promise)loading.delete(file)});
      }
      await loading.get(file);
    }
    const material=window.KAIJIANG_MATERIALS[q.id];
    if(!material) {loading.delete(file);throw Error('Question material missing')}
    q.images=material.images;q.blocks=material.blocks;q.materialReady=true;return q;
  };
})();
