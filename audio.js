/* Python Course · Lecture narration. No audio files or paid service; browser SpeechSynthesis only. */
(function () {
  'use strict';
  const words = {
    en: {
      open:'🔊 Listen to this lesson', close:'Hide audio controls', play:'Read lesson', pause:'Pause', resume:'Resume', stop:'Stop', selected:'Read selected text',
      rate:'Reading speed', voice:'Voice', auto:'Automatic voice', progress:'Reading progress',
      ready:'Ready. The narration reads visible lesson explanations, not long code listings or unopened solutions.',
      playing:'Reading lesson…', paused:'Paused.', stopped:'Reading stopped.', finished:'Reading finished.',
      unsupported:'Audio narration is unavailable in this browser. All lesson explanations remain readable.',
      noSelection:'Select a passage in the lesson first, then choose Read selected text.',
      noText:'No readable lesson explanation found.', noVoice:'No matching voice is installed; the browser will try its default voice.',
      error:'This browser could not play the narration. Try a different system voice or browser.',
      local:'On-device voice', online:'Browser-provided voice', note:'Voice availability depends on the device and browser. Some voices may require an internet connection. Nothing plays automatically.',
      selection:'Reading the selected passage…', loading:'Preparing the next passage…', lang:'en-GB'
    },
    fr: {
      open:'🔊 Écouter cette leçon', close:'Masquer les commandes audio', play:'Lire la leçon', pause:'Pause', resume:'Reprendre', stop:'Arrêter', selected:'Lire la sélection',
      rate:'Vitesse de lecture', voice:'Voix', auto:'Voix automatique', progress:'Progression de la lecture',
      ready:'Prêt. La lecture audio porte sur les explications visibles, sans les longues portions de code ni les solutions masquées.',
      playing:'Lecture de la leçon…', paused:'Lecture en pause.', stopped:'Lecture arrêtée.', finished:'Lecture terminée.',
      unsupported:'La lecture audio n’est pas disponible dans ce navigateur. Toutes les explications restent accessibles sous forme de texte.',
      noSelection:'Sélectionnez d’abord un passage de la leçon, puis choisissez Lire la sélection.',
      noText:'Aucune explication lisible n’a été trouvée.', noVoice:'Aucune voix correspondante installée ; le navigateur essaiera sa voix par défaut.',
      error:'Lecture impossible dans ce navigateur. Essayez une autre voix système ou un autre navigateur.',
      local:'Voix locale', online:'Voix du navigateur', note:'Les voix disponibles dépendent de l’appareil et du navigateur. Certaines nécessitent Internet. Aucun lancement automatique.',
      selection:'Lecture du passage sélectionné…', loading:'Préparation du passage suivant…', lang:'fr-FR'
    },
    ar: {
      open:'🔊 استمع إلى الدرس', close:'إخفاء أدوات القراءة الصوتية', play:'قراءة الدرس', pause:'إيقاف مؤقت', resume:'استئناف', stop:'إيقاف', selected:'قراءة النص المحدّد',
      rate:'سرعة القراءة', voice:'الصوت', auto:'اختيار الصوت تلقائياً', progress:'تقدم القراءة الصوتية',
      ready:'جاهز. يقرأ الشرح الظاهر دون مقاطع الكود الطويلة أو الحلول المخفية.',
      playing:'جاري قراءة الدرس…', paused:'القراءة متوقفة مؤقتاً.', stopped:'توقفت القراءة.', finished:'اكتملت القراءة.',
      unsupported:'القراءة الصوتية غير متاحة في هذا المتصفح. تبقى جميع الشروحات متاحة للقراءة النصية.',
      noSelection:'حدّد مقطعاً في الدرس أولاً ثم اضغط على قراءة النص المحدّد.',
      noText:'لا يوجد شرح نصي قابل للقراءة.', noVoice:'لا يتوفر صوت مطابق؛ سيحاول المتصفح استعمال الصوت الافتراضي.',
      error:'تعذّر تشغيل القراءة في هذا المتصفح. جرّب صوتاً نظامياً مختلفاً أو متصفحاً آخر.',
      local:'صوت محلي على الجهاز', online:'صوت يوفّره المتصفح', note:'يعتمد توفر الأصوات على الجهاز والمتصفح، وقد يتطلب بعضها اتصالاً بالإنترنت. لا تبدأ القراءة تلقائياً.',
      selection:'جاري قراءة المقطع المحدّد…', loading:'جاري تحضير المقطع التالي…', lang:'ar-DZ'
    }
  };
  let active = null, generation = 0;
  let capturedSelection = '';
  const synth = () => window.speechSynthesis;
  const available = () => !!(synth() && window.SpeechSynthesisUtterance && typeof synth().speak==='function' && typeof synth().getVoices==='function');
  const getStore = (k, fallback) => { try { return localStorage.getItem('pythonAudio.' + k) ?? fallback; } catch { return fallback; } };
  const setStore = (k, v) => { try { localStorage.setItem('pythonAudio.' + k, String(v)); } catch {} };

  // A closed <details> contributes its visible summary only; all hidden descendants are excluded.
  const SKIP = 'script,style,template,pre,textarea,input,select,svg,canvas,button:not(.px-gloss-term),nav,[hidden],[aria-hidden="true"],.sr-only,.screen-reader-only,.audio-toolbar';
  function visible(node, root) {
    for (let p = node; p && p !== root.parentElement; p = p.parentElement) {
      if (p.matches && p.matches(SKIP)) return false;
      if (p.tagName === 'DETAILS' && !p.open) {
        const summary = Array.from(p.children).find(x => x.tagName === 'SUMMARY');
        if (!summary || !summary.contains(node)) return false;
      }
      if (p.tagName === 'CODE' && p.textContent.length > 55) return false;
      const s = window.getComputedStyle(p);
      if (s.display === 'none' || s.visibility === 'hidden' || s.visibility === 'collapse') return false;
      if (p === root) break;
    }
    return true;
  }
  const normalize = s => String(s || '').replace(/\u00a0/g, ' ').replace(/\s+/g,' ').trim();
  function collectText(root, title) {
    if (!root) return normalize(title);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const blockPattern = /^(P|H[1-6]|LI|TD|TH|SUMMARY|FIGCAPTION|DD|DT|LABEL|DIV|SECTION|ARTICLE)$/;
    const texts = [];
    let previousBlock = null;
    while (walker.nextNode()) {
      const n = walker.currentNode, el = n.parentElement;
      if (!el || !visible(el, root)) continue;
      let txt = normalize(n.nodeValue);
      if (!txt) continue;
      let block = el;
      while (block !== root && !blockPattern.test(block.tagName)) block = block.parentElement;
      if (previousBlock && previousBlock !== block && texts.length && !/[.!?؟؛:،,…]$/.test(texts[texts.length - 1])) texts.push('.');
      texts.push(txt);
      previousBlock = block;
    }
    const body = normalize(texts.join(' ').replace(/\s+([.,!?;:،؛؟])/g,'$1'));
    const heading = normalize(title);
    return heading && !body.startsWith(heading) ? heading + '. ' + body : body || heading;
  }

  function readSelection(root) {
    const s = window.getSelection ? window.getSelection() : null;
    if (!s || s.isCollapsed || !s.rangeCount || !root) return '';
    let a = s.anchorNode, f = s.focusNode;
    if (!a || !f || !root.contains(a) || !root.contains(f)) return '';
    const aEl = a.nodeType === 1 ? a : a.parentElement, fEl = f.nodeType === 1 ? f : f.parentElement;
    if (!visible(aEl,root) || !visible(fEl,root)) return '';
    // Range.toString includes hidden nodes in some browsers; instead intersect visible text nodes.
    const r = s.getRangeAt(0);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const pieces = [];
    while (walker.nextNode()) {
      const n = walker.currentNode;
      if (!visible(n.parentElement,root) || !r.intersectsNode(n)) continue;
      const from = n === r.startContainer ? r.startOffset : 0;
      const to = n === r.endContainer ? r.endOffset : n.length;
      pieces.push(n.nodeValue.slice(from,to));
    }
    return normalize(pieces.join(' ')).slice(0,12000);
  }

  // Small passages are more reliable than one enormous utterance on mobile.
  function makeChunks(text) {
    const s = normalize(text);
    if (!s) return [];
    const sentences = s.match(/.+?(?:[.!?؟؛](?=\s|$)|$)/g) || [s];
    const chunks = []; let line = '';
    for (const sentence of sentences) {
      let part = normalize(sentence);
      if (!part) continue;
      // Keep sentence order and avoid cutting through words whenever possible.
      while (part.length > 270) {
        let cut = part.lastIndexOf(' ',270);
        if (cut < 100) cut = 270;
        if (line) { chunks.push(line); line=''; }
        chunks.push(part.slice(0,cut).trim());
        part = part.slice(cut).trim();
      }
      if (!part) continue;
      if (line && line.length + 1 + part.length > 290) { chunks.push(line); line=''; }
      line = normalize(line + ' ' + part);
    }
    if (line) chunks.push(line);
    return chunks;
  }

  function chooseVoice(voices, lang, preferred) {
    const prefix = lang.toLowerCase();
    const compatible = voices.filter(v => (v.lang||'').toLowerCase().split(/[-_]/)[0] === prefix);
    if (preferred) {
      const exact = compatible.find(v => v.voiceURI === preferred);
      if (exact) return exact;
    }
    const locale = lang==='ar' ? ['ar-dz','ar-ma','ar-tn','ar','ar-sa','ar-eg'] : lang==='fr' ? ['fr-dz','fr-fr','fr-ca','fr'] : ['en-gb','en-us','en'];
    const score = v => {
      const key = (v.lang || '').toLowerCase().replace('_','-');
      const match = locale.indexOf(key);
      return (v.localService ? 120 : 0) + (match < 0 ? 0 : 70 - 8*match) + (v.default ? 2 : 0);
    };
    return compatible.sort((a,b) => score(b)-score(a))[0] || null;
  }

  function changeStatus(ctx, mode, text) {
    if (!ctx || !ctx.el) return;
    ctx.mode=mode;
    const u=ctx.u;
    ctx.el.status.textContent=text;
    ctx.el.play.disabled=!ctx.supported || mode==='playing'||mode==='paused';
    ctx.el.selected.disabled=!ctx.supported || mode==='playing'||mode==='paused';
    ctx.el.pause.disabled=!ctx.supported || mode!=='playing';
    ctx.el.resume.disabled=!ctx.supported || mode!=='paused';
    ctx.el.stop.disabled=!ctx.supported || (mode!=='playing' && mode!=='paused');
    ctx.el.voice.disabled=!ctx.supported || mode==='playing'||mode==='paused';
    ctx.el.rate.disabled=!ctx.supported || mode==='playing'||mode==='paused';
  }
  function stop({ silent=false }={}) {
    ++generation;
    if (available() && active && (active.mode === 'playing' || active.mode === 'paused')) { try { synth().cancel(); } catch {} }
    if(active) {
      active.utterance=null; active.chunks=[]; active.finished=0; active.total=0;
      active.el.progress.value=0; active.el.percent.textContent='0%';
      changeStatus(active,'idle',silent ? active.u.ready : active.u.stopped);
    }
  }
  function progress(ctx, chars) {
    if (!ctx.total) return;
    const p = Math.max(0, Math.min(100, Math.round(100 * chars / ctx.total)));
    ctx.el.progress.value=p;
    ctx.el.percent.textContent=p+'%';
  }

  function sayNext(ctx, token) {
    if (token!==generation || active!==ctx || ctx.mode==='idle' || ctx.utterance) return;
    if (ctx.mode==='paused') { ctx.pending=true; return; }
    ctx.pending=false;
    if (!ctx.chunks.length) {
      ctx.utterance=null;
      progress(ctx,ctx.total);
      changeStatus(ctx,'idle',ctx.u.finished);
      return;
    }
    const text=ctx.chunks.shift();
    const utter = new window.SpeechSynthesisUtterance(text);
    const v = chooseVoice(synth().getVoices(),ctx.lang,ctx.el.voice.value);
    if (v) utter.voice=v;
    utter.lang=v?.lang || ctx.u.lang;
    utter.rate=Number(ctx.el.rate.value)||1;
    utter.pitch=1;
    utter.volume=1;
    ctx.utterance=utter;
    const base=ctx.finished;
    utter.onboundary=e=>{
      if(token===generation && active===ctx) progress(ctx,base + Math.min(text.length, e.charIndex || 0));
    };
    utter.onend=()=>{
      if(token!==generation || active!==ctx) return;
      ctx.finished+=text.length; progress(ctx,ctx.finished);
      ctx.utterance=null;
      // Some engines report onend immediately if speech is stopped; generation guard avoids stale callbacks.
      if(ctx.mode==='paused'){ ctx.pending=true; return; }
      setTimeout(()=>sayNext(ctx,token),40);
    };
    utter.onerror=e=>{
      if(token!==generation||active!==ctx) return;
      ctx.utterance=null; ctx.chunks=[];
      if(e.error==='canceled'||e.error==='interrupted') changeStatus(ctx,'idle',ctx.u.stopped);
      else changeStatus(ctx,'idle',ctx.u.error);
    };
    try { window.PythonRecordings?.stop?.(); synth().speak(utter); } catch { changeStatus(ctx,'idle',ctx.u.error); }
  }

  function begin(ctx, selected=false) {
    if(!ctx.supported) { changeStatus(ctx,'idle',ctx.u.unsupported);return; }
    const txt=selected?(capturedSelection||readSelection(ctx.content)):collectText(ctx.content,ctx.title);
    capturedSelection='';
    if (!txt) { changeStatus(ctx,'idle',selected?ctx.u.noSelection:ctx.u.noText);return; }
    stop({silent:true});
    ctx.chunks=makeChunks(txt);
    if(!ctx.chunks.length) {changeStatus(ctx,'idle',ctx.u.noText);return;}
    ctx.total=ctx.chunks.reduce((n,t)=>n+t.length,0);
    ctx.finished=0; ctx.pending=false;
    ctx.token=++generation;
    const voice=chooseVoice(synth().getVoices(),ctx.lang,ctx.el.voice.value);
    changeStatus(ctx,'playing',selected?ctx.u.selection:ctx.u.playing);
    if (!voice && synth().getVoices().length) ctx.el.status.textContent+=( ' '+ctx.u.noVoice );
    sayNext(ctx,ctx.token);
  }

  function renderVoices(ctx) {
    if (!ctx.supported) return;
    const choice=ctx.el.voice;
    const prior=choice.value||getStore('voice.'+ctx.lang,'');
    choice.replaceChildren();
    const def=document.createElement('option');def.value='';def.textContent=ctx.u.auto;choice.append(def);
    let voices=[];
    try { voices=synth().getVoices().filter(v=>(v.lang||'').toLowerCase().split(/[-_]/)[0]===ctx.lang); } catch {}
    // List all matching voices; automatic selection strongly favours on-device regional voices.
    voices.sort((a,b)=>Number(b.localService)-Number(a.localService)||a.name.localeCompare(b.name));
    for(const v of voices) {
      const opt=document.createElement('option');opt.value=v.voiceURI;
      opt.textContent=v.name+' ('+v.lang+') '+(v.localService?'· '+ctx.u.local:'· '+ctx.u.online);
      choice.append(opt);
    }
    if ([...choice.options].some(o=>o.value===prior)) choice.value=prior;
  }

  function mount(container, options={}) {
    if (!container) return;
    if (active) {
      stop({silent:true});
      if(active.listener && available()) { try { synth().removeEventListener('voiceschanged',active.listener); } catch {} }
    }
    const lang = words[options.lang] ? options.lang : 'en';
    const u=words[lang], supported=available();
    const ctx={lang,u,supported,title:options.title||'',content:options.contentElement||null,slideId:options.slideId,mode:'idle',el:{}};
    active=ctx;
    capturedSelection='';
    container.replaceChildren();
    container.classList.add('audio-toolbar');
    container.lang=lang;container.dir=lang==='ar'?'rtl':'ltr';
    const toggle=document.createElement('button');toggle.type='button';toggle.className='smallbtn audio-toggle';toggle.textContent=u.open;
    toggle.setAttribute('aria-expanded','false');
    const panel=document.createElement('div');panel.className='audio-panel';panel.id='python-audio-panel';panel.hidden=true;toggle.setAttribute('aria-controls',panel.id);
    const status=document.createElement('p');status.className='audio-status';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
    const controls=document.createElement('div');controls.className='audio-buttons';
    function action(key,fn) {const b=document.createElement('button');b.type='button';b.textContent=u[key];b.className='smallbtn';b.addEventListener('click',fn);controls.append(b);ctx.el[key]=b;return b;}
    action('play',()=>begin(ctx));
    action('pause',()=>{
      if(ctx.mode!=='playing')return;
      try{synth().pause();changeStatus(ctx,'paused',u.paused);}catch{changeStatus(ctx,'idle',u.error);}
    });
    action('resume',()=>{
      if(ctx.mode!=='paused')return;
      try{synth().resume();changeStatus(ctx,'playing',u.playing);
        if(ctx.pending || !ctx.utterance){ctx.pending=false;sayNext(ctx,ctx.token);}
      }catch{changeStatus(ctx,'idle',u.error);}
    });
    action('stop',()=>stop());
    const selectedButton=action('selected',()=>begin(ctx,true));
    selectedButton.addEventListener('pointerdown',()=>{capturedSelection=readSelection(ctx.content);});
    const settings=document.createElement('div');settings.className='audio-settings';
    const rateLabel=document.createElement('label');rateLabel.textContent=u.rate+' ';
    const rate=document.createElement('select');rate.setAttribute('aria-label',u.rate);
    for(const multiplier of [0.75,0.85,1,1.15,1.25,1.4,1.5]) {
      const o=document.createElement('option');o.value=String(multiplier);o.textContent=multiplier.toFixed(2)+'×';rate.append(o);
    }
    rate.value=getStore('rate','1');if(!rate.value)rate.value='1';
    rate.addEventListener('change',()=>setStore('rate',rate.value));rateLabel.append(rate);
    const voiceLabel=document.createElement('label');voiceLabel.textContent=u.voice+' ';
    const voice=document.createElement('select');voice.setAttribute('aria-label',u.voice);
    voice.addEventListener('change',()=>setStore('voice.'+lang,voice.value));voiceLabel.append(voice);
    settings.append(rateLabel,voiceLabel);
    const progressWrap=document.createElement('div');progressWrap.className='audio-progress';
    const progressEl=document.createElement('progress');progressEl.max=100;progressEl.value=0;progressEl.setAttribute('aria-label',u.progress);
    const percent=document.createElement('span');percent.className='audio-percent';percent.textContent='0%';percent.setAttribute('aria-hidden','true');
    progressWrap.append(progressEl,percent);
    const note=document.createElement('p');note.className='audio-note';note.textContent=u.note;
    panel.append(controls,settings,progressWrap,status,note);
    container.append(toggle,panel);
    Object.assign(ctx.el,{voice,rate,progress:progressEl,percent,status,toggle,panel});
    toggle.addEventListener('click',()=>{
      panel.hidden=!panel.hidden;
      toggle.setAttribute('aria-expanded',String(!panel.hidden));
      toggle.textContent=panel.hidden?u.open:u.close;
      if(panel.hidden && (ctx.mode==='playing'||ctx.mode==='paused')) stop();
    });
    changeStatus(ctx,'idle',supported?u.ready:u.unsupported);
    if(supported) {
      renderVoices(ctx);
      ctx.listener=()=>{ if(active===ctx)renderVoices(ctx); };
      try{synth().addEventListener('voiceschanged',ctx.listener);}catch{}
    } else {
      // Keep the control accessible so the compatibility message is discoverable.
      const opt=document.createElement('option');opt.textContent=u.auto;voice.append(opt);
    }
    return ctx;
  }
  window.PythonAudio={mount,stop};
})();
