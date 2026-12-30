'use strict';
(()=>{
 const names=new Map([['index.html','Archivi AI'],['pcc.html','Project Command Center'],['aih.html','AI Holding'],['pkb.html','Personal Knowledge Base'],['la.html','Life Analytics']]);
 const requested=new URL(location.href).searchParams.get('app');
 const page=names.has(requested)?requested:'index.html';
 const el=id=>document.getElementById(id);
 el('name').textContent=names.get(page);
 const status=s=>{el('msg').textContent=s};
 const preview=el('video'),canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
 const entry=new URL('index.html',location.href);
 let active,seq=0,stopAt,frame;
 function close(){
   seq++;clearTimeout(frame);clearTimeout(stopAt);
   if(active)active.getTracks().forEach(track=>track.stop());
   active=null;preview.srcObject=null;canvas.width=canvas.height=0;
   preview.hidden=el('stop').hidden=true;
   el('steps').hidden=el('start').hidden=false;
 }
 function retry(){
   close();
   try{
     if(localStorage.getItem('app-personali-k')){location.replace(page);return}
     status('Accesso non trovato in questa finestra. Inquadra il QR privato da qui.');
   }catch{status('Questo browser blocca il salvataggio. Usa il profilo abituale in una finestra normale.')}
 }
 el('retry').onclick=retry;
 addEventListener('storage',e=>{if(e.key==='app-personali-k'&&e.newValue)retry()});
 addEventListener('pagehide',close);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)close()});
 el('stop').onclick=()=>{close();status('Fotocamera chiusa.')};
 function decoder(){
   if(typeof window.jsQR==='function')return Promise.resolve();
   return new Promise((ok,no)=>{
     const script=document.createElement('script');
     script.src='jsqr-1.4.0.js';
     script.integrity='sha256-vEDIoVGWI2sjFNsIVvcsoLSZgM1UE7jIUqc0n1/uCFk=';
     script.onload=ok;script.onerror=no;document.head.appendChild(script);
   });
 }
 function inspect(id){
   if(id!==seq||!active)return;
   if(preview.readyState>=2&&preview.videoWidth){
     const scale=Math.min(1,800/Math.max(preview.videoWidth,preview.videoHeight));
     canvas.width=Math.round(preview.videoWidth*scale);canvas.height=Math.round(preview.videoHeight*scale);
     try{
       ctx.drawImage(preview,0,0,canvas.width,canvas.height);
       const image=ctx.getImageData(0,0,canvas.width,canvas.height);
       const qr=window.jsQR(image.data,image.width,image.height,{inversionAttempts:'dontInvert'});
       if(qr){
         // Accetta solo il formato esatto del programma di abbinamento per questa origine.
         const prefix=entry.href+'#k=';
         if(qr.data.startsWith(prefix)&&/^[A-Za-z0-9]{10,256}$/.test(qr.data.slice(prefix.length))){
           close();status('Apro Archivi AI…');
           // La pagina originale gestisce l'autorizzazione, anche quando si arriva dalle altre quattro app.
           location.replace(qr.data);
           return;
         }
         status('QR non riconosciuto. Usa ABBINA APP PRIVATE sul PC.');
       }
     }catch{close();status('Lettura interrotta. Riprova con la fotocamera del telefono.');return}
   }
   frame=setTimeout(()=>inspect(id),170);
 }
 el('start').onclick=async()=>{
   close();const id=seq;
   el('steps').hidden=el('start').hidden=true;
   el('stop').hidden=false;
   status('Consenti la fotocamera per leggere il QR privato.');
   try{
     if(window.top!==window||!window.isSecureContext||!navigator.mediaDevices?.getUserMedia)throw Error();
     await decoder();
     if(id!==seq)return;
     const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}},audio:false});
     if(id!==seq||document.hidden){stream.getTracks().forEach(t=>t.stop());return}
     active=stream;preview.hidden=false;preview.srcObject=active;
     stopAt=setTimeout(()=>{if(id===seq){close();status('Tempo scaduto. Mostra di nuovo il QR sul PC.')}},60000);
     await preview.play();if(id!==seq)return;
     status('Centra il QR nel riquadro. Si aprirà Archivi AI.');inspect(id);
   }catch{if(id===seq){close();status('Fotocamera non disponibile. Usa Fotocamera su iPhone o controlla il permesso di questo sito.')}}
 };
})();
