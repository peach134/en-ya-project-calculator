import React, { useEffect, useRef, useState } from 'react';
import { drawMoon } from './Moon';

const lines = {
  ru: ['Мой будильник в шоке.', 'Сегодня на тихом ходу.', 'Батарейка держится!', 'Готов даже к первой паре.'],
  en: ['My alarm is in shock.', 'Running in quiet mode.', 'Still going strong!', 'Even ready for an 8 AM class.'],
};

function paint(canvas, result, duration, mode, language) {
  const ru=language==='ru';
  const ctx=canvas.getContext('2d');
  const sky=ctx.createRadialGradient(700,470,40,680,600,1050);
  sky.addColorStop(0,'#1c5566');
  sky.addColorStop(.52,'#101f3b');
  sky.addColorStop(1,'#04091c');
  ctx.fillStyle=sky;
  ctx.fillRect(0,0,1080,1920);
  ctx.fillStyle='#b9ffff';
  for(let i=1;i<96;i++){
    ctx.beginPath();
    ctx.arc(i*173%1080,i*373%870,1+i%3,0,2*Math.PI);
    ctx.fill();
  }
  drawMoon(ctx,540,532,296,result.sleepHours);
  ctx.textAlign='center';
  function line(text,y,size,color='#eefaff',family='Unbounded, sans-serif') {
    ctx.fillStyle=color;
    ctx.font='600 '+size+'px '+family;
    ctx.fillText(text,540,y,938);
  }
  const mint='#89f3ed';
  line('Sleep Student',155,40);
  line(result.survival+'%',1090,182,mint);
  line(ru?'Запас сил на день':'Stamina for today',1176,42);
  const index=[28,45,68].filter(n=>result.survival>=n).length;
  line(lines[language][index],1310,50);
  line((ru?'Сон   ':'Sleep   ')+duration+'     ·     '+(ru?'Энергия   ':'Energy   ')+result.energy+'%',1490,48,mint,'sans-serif');
  line((ru?'Режим · ':'Mode · ')+mode,1585,44);
  line('en-ya-project-calculator.vercel.app',1760,36,'#afc7dc','sans-serif');
}

export function Share({result, duration, mode, language}) {
  const ru=language==='ru';
  const dialog=useRef(null);
  const canvas=useRef(null);
  const [file,setFile]=useState(null);
  const [error,setError]=useState(false);
  const [url,setUrl]=useState('');
  useEffect(()=>{
    if(!file) return;
    const link=URL.createObjectURL(file);
    setUrl(link);
    return ()=>URL.revokeObjectURL(link);
  },[file]);
  async function open() {
    setFile(null);
    setUrl('');
    setError(false);
    dialog.current.showModal();
    await document.fonts.ready;
    paint(canvas.current,result,duration,mode,language);
    canvas.current.toBlob(blob=>{
      if(blob) setFile(new File([blob],'Sleep-Student.png',{type:'image/png'}));
      else setError(true);
    });
  }
  async function send(){
    try { await navigator.share({files:[file]}); }
    catch(e){ if(e.name!=='AbortError') setError(true); }
  }
  return <>
    <button className="share-trigger" onClick={open}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <circle cx="5" cy="12" r="3"/><circle cx="18" cy="5" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8 11l7-4M8 13l7 4"/>
      </svg><span data-locale-copy>{ru?'Поделиться результатом':'Share result'}</span>
    </button>
    <dialog ref={dialog} className="share-dialog" aria-label="Sleep Student" onClick={e=>{if(e.target===dialog.current) dialog.current.close()}}>
      <div>
        <canvas width="1080" height="1920" ref={canvas} aria-label={ru?'Карточка результата':'Result card'}/>
        {error && <p role="alert">{file?(ru?'Не удалось отправить. Скачай PNG.':'Could not share. Download the PNG.'):(ru?'Ошибка создания PNG':'PNG creation failed')}</p>}
        {file && navigator.canShare?.({files:[file]}) && <button onClick={send}>{ru?'Поделиться':'Share'}</button>}
        {file && url && <a href={url} download={file.name}>{ru?'Скачать PNG':'Download PNG'}</a>}
        <button onClick={()=>dialog.current.close()}>{ru?'Закрыть':'Close'}</button>
      </div>
    </dialog>
  </>;
}
