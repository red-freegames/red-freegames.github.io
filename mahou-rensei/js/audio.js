// 効果音（WebAudioで合成）
let AC=null;export const snd={muted:false};
export function au(){if(window.__fast)return null;if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){AC=null}}if(AC&&AC.state==='suspended')AC.resume().catch(()=>{});return AC}
function noise(dur,f,q,vol,type='bandpass',f2,delay=0){const a=au();if(!a||snd.muted)return;const t0=a.currentTime+delay;const len=Math.max(1,a.sampleRate*dur|0),b=a.createBuffer(1,len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2);
  const n=a.createBufferSource();n.buffer=b;const fl=a.createBiquadFilter();fl.type=type;fl.frequency.setValueAtTime(f,t0);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t0+dur);fl.Q.value=q;const g=a.createGain();g.gain.value=vol;n.connect(fl).connect(g).connect(a.destination);n.start(t0)}
function tone(f1,f2,dur,vol,type='sine',delay=0){const a=au();if(!a||snd.muted)return;const t0=a.currentTime+delay;const o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f1,t0);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t0+dur);g.gain.setValueAtTime(0.0001,t0);g.gain.exponentialRampToValueAtTime(vol,t0+.01);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);o.connect(g).connect(a.destination);o.start(t0);o.stop(t0+dur+.02)}
const ELF={fire:600,water:900,wind:2200,earth:250,thunder:3000};
export function sfx(k,el='fire',p=1){if(window.__fast)return;const f=ELF[el]||800;try{switch(k){
  case 'ignite':noise(.5,f,1.5,.25,'bandpass',f*2);tone(f*.5,f,.4,.06,'triangle');if(el==='thunder')noise(.15,4000,.5,.25,'highpass');if(el==='earth')tone(80,50,.4,.25);break;
  case 'clap':noise(.12,2500,.6,.5,'highpass');[0,7,12,19].forEach((s,i)=>tone(660*Math.pow(2,s/12),660*Math.pow(2,s/12),.9,.07,'sine',i*.03));tone(110,55,.6,.3);break;
  case 'charge':tone(120,f*.6,.6,.09,'sawtooth');noise(.6,f*.5,2,.15,'bandpass',f*2);break;
  case 'whoosh':noise(.35,f*1.2,1,.35*p,'bandpass',f*.4);break;
  case 'shot':noise(.12,f*2,2,.25);tone(f,f*.4,.12,.08,'square');break;
  case 'hit':noise(.2,f,1,.45*p);tone(160,50,.18,.3*p,'triangle');break;
  case 'boom':noise(1.1*p,900,.7,.7,'lowpass',60);tone(80,25,.9,.6,'sine');break;
  case 'crack':noise(.25,5000,.4,.5,'highpass');noise(1.2,600,.5,.4,'lowpass',80,.05);break;
  case 'rumble':noise(1.6,200,.5,.5,'lowpass',40);break;
  case 'ice':[0,5,12].forEach((s,i)=>tone(2400*Math.pow(2,s/12),1800,.25,.05,'sine',i*.04));noise(.15,6000,1,.2,'highpass');break;
  case 'beam':tone(110,220,1.2,.12,'sawtooth');noise(1.2,1500,1,.25,'bandpass',4000);break;
  case 'buff':[0,4,7,12].forEach((s,i)=>tone(440*Math.pow(2,s/12),440*Math.pow(2,s/12),.4,.08,'triangle',i*.07));break;
  case 'hurt':noise(.25,400,1,.5,'lowpass',100);tone(200,80,.2,.2,'square');break;
  case 'win':[0,4,7,12,16].forEach((s,i)=>tone(523*Math.pow(2,s/12),523*Math.pow(2,s/12),.4,.1,'triangle',i*.11));break;
  case 'learn':[12,7,12,16,19,24].forEach((s,i)=>tone(523*Math.pow(2,s/12),523*Math.pow(2,s/12),.35,.09,'sine',i*.08));break;
  case 'weather':noise(2.5,300,.6,.35,'lowpass',2000);[0,3,7].forEach((s,i)=>tone(220*Math.pow(2,s/12),220*Math.pow(2,s/12),1.6,.06,'triangle',i*.15));break;
}}catch(e){}}
