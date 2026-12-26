(function(){const e=document.createElement("link").relList;if(e&&e.supports&&e.supports("modulepreload"))return;for(const l of document.querySelectorAll('link[rel="modulepreload"]'))s(l);new MutationObserver(l=>{for(const o of l)if(o.type==="childList")for(const d of o.addedNodes)d.tagName==="LINK"&&d.rel==="modulepreload"&&s(d)}).observe(document,{childList:!0,subtree:!0});function a(l){const o={};return l.integrity&&(o.integrity=l.integrity),l.referrerPolicy&&(o.referrerPolicy=l.referrerPolicy),l.crossOrigin==="use-credentials"?o.credentials="include":l.crossOrigin==="anonymous"?o.credentials="omit":o.credentials="same-origin",o}function s(l){if(l.ep)return;l.ep=!0;const o=a(l);fetch(l.href,o)}})();const _t="abu_elkhawareq_db",Nt=1,At=["subjects","lessons","sources","voiceNotes","flashcards","questions","mistakes","examHistory","studySessions","studyPlan","settings"];let it=null;function Mt(){return it||(it=new Promise((t,e)=>{const a=indexedDB.open(_t,Nt);a.onupgradeneeded=s=>{const l=s.target.result,o=(d,r="id",n=[])=>{if(!l.objectStoreNames.contains(d)){const i=l.createObjectStore(d,{keyPath:r});n.forEach(([u,b,m=!1])=>{i.createIndex(u,b,{unique:m})})}};o("subjects","id"),o("lessons","id",[["subjectId","subjectId"]]),o("sources","id",[["subjectId","subjectId"],["lessonId","lessonId"]]),o("voiceNotes","id",[["subjectId","subjectId"],["lessonId","lessonId"]]),o("flashcards","id",[["subjectId","subjectId"],["lessonId","lessonId"]]),o("questions","id",[["subjectId","subjectId"],["lessonId","lessonId"]]),o("mistakes","id",[["subjectId","subjectId"],["questionId","questionId"]]),o("examHistory","id",[["subjectId","subjectId"]]),o("studySessions","id",[["subjectId","subjectId"],["dateKey","dateKey"]]),o("studyPlan","id",[["subjectId","subjectId"],["dateKey","dateKey"]]),o("settings","key")},a.onsuccess=()=>t(a.result),a.onerror=()=>e(a.error)}),it)}function nt(t,e,a){return Mt().then(s=>new Promise((l,o)=>{const d=s.transaction(t,e),r=d.objectStore(t);let n;const i=a(r);i&&typeof i=="object"&&"onsuccess"in i&&(i.onsuccess=()=>{n=i.result},i.onerror=()=>o(i.error)),d.oncomplete=()=>l(n),d.onerror=()=>o(d.error),d.onabort=()=>o(d.error)}))}const y={getAll:t=>nt(t,"readonly",e=>e.getAll()),get:(t,e)=>nt(t,"readonly",a=>a.get(e)),put:(t,e)=>nt(t,"readwrite",a=>a.put(e)),delete:(t,e)=>nt(t,"readwrite",a=>a.delete(e)),clear:t=>nt(t,"readwrite",e=>e.clear()),async getSetting(t,e=null){const a=await this.get("settings",t);return a?a.value:e},setSetting(t,e){return this.put("settings",{key:t,value:e})},async putMany(t,e){if(!e||!e.length)return;const a=await Mt();return new Promise((s,l)=>{const o=a.transaction(t,"readwrite"),d=o.objectStore(t);e.forEach(r=>d.put(r)),o.oncomplete=()=>s(),o.onerror=()=>l(o.error)})},async deleteBySubject(t){const e=["lessons","sources","voiceNotes","flashcards","questions","mistakes","examHistory","studySessions","studyPlan"];for(const a of e){const l=(await this.getAll(a)).filter(o=>o.subjectId===t);for(const o of l)await this.delete(a,o.id)}await this.delete("subjects",t)},async deleteByLesson(t){const e=["sources","voiceNotes","flashcards","questions","mistakes"];for(const a of e){const l=(await this.getAll(a)).filter(o=>o.lessonId===t);for(const o of l)await this.delete(a,o.id)}await this.delete("lessons",t)}};function Bt(t){return new Promise((e,a)=>{const s=new FileReader;s.onloadend=()=>e(s.result),s.onerror=a,s.readAsDataURL(t)})}function Ht(t,e="application/octet-stream"){try{const a=t.split(","),s=a[0]||"",l=a[1]||"",o=s.match(/:(.*?);/),d=o?o[1]:e,r=atob(l),n=new Uint8Array(r.length);for(let i=0;i<r.length;i++)n[i]=r.charCodeAt(i);return new Blob([n],{type:d})}catch{return new Blob([],{type:e})}}async function Pt(){const t={app:"abu-elkhawareq",version:1,exportedAt:new Date().toISOString(),data:{}};for(const e of At){const a=await y.getAll(e);if(e==="sources"||e==="voiceNotes"){const s=[];for(const l of a){const o={...l};o.blob instanceof Blob&&(o._blobDataUrl=await Bt(o.blob),o._blobType=o.blob.type||o.mimeType||"application/octet-stream",delete o.blob),s.push(o)}t.data[e]=s}else t.data[e]=a}return t}async function Ft(t){if(!t||t.app!=="abu-elkhawareq"||!t.data)throw new Error("ملف النسخة الاحتياطية غير صالح");for(const e of At){await y.clear(e);const a=Array.isArray(t.data[e])?t.data[e]:[];if(e==="sources"||e==="voiceNotes"){const s=a.map(l=>{const o={...l};return o._blobDataUrl&&(o.blob=Ht(o._blobDataUrl,o._blobType),delete o._blobDataUrl,delete o._blobType),o});await y.putMany(e,s)}else await y.putMany(e,a)}}const S=(t,e=20,a="")=>`<svg class="ico ${a}" width="${e}" height="${e}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${t}</svg>`,p={home:t=>S('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5"/>',t),book:t=>S('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',t),layers:t=>S('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',t),shield:t=>S('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M12 8v4"/><path d="M12 16h.01"/>',t),timer:t=>S('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5"/><path d="M9 2h6"/>',t),search:t=>S('<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',t),settings:t=>S('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',t),plus:t=>S('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',t),x:t=>S('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',t),chevronLeft:t=>S('<polyline points="15 18 9 12 15 6"/>',t),chevronRight:t=>S('<polyline points="9 18 15 12 9 6"/>',t),flame:t=>S('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',t),zap:t=>S('<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',t),mic:t=>S('<path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/>',t),stop:t=>S('<rect x="6" y="6" width="12" height="12" rx="2"/>',t),play:t=>S('<polygon points="6 4 20 12 6 20 6 4"/>',t),pause:t=>S('<rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/>',t),file:t=>S('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>',t),upload:t=>S('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',t),download:t=>S('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',t),trash:t=>S('<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',t),edit:t=>S('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',t),check:t=>S('<polyline points="20 6 9 17 4 12"/>',t),checkCircle:t=>S('<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',t),sparkles:t=>S('<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3L12 3z"/>',t),calendar:t=>S('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',t),target:t=>S('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',t),rotate:t=>S('<polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/>',t),moon:t=>S('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',t),award:t=>S('<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',t),image:t=>S('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',t),star:t=>S('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',t),alert:t=>S('<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',t),wifiOff:t=>S('<line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/>',t),help:t=>S('<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/>',t),eye:t=>S('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>',t),formula:t=>S('<path d="M4 19h6l4-14h6"/><path d="M5 9h5"/>',t)},c={tab:"home",studySubTab:"flashcards",focusSubTab:"pomodoro",selectedSubjectId:null,selectedLessonId:null,vaultFilter:"active",vaultSubjectFilter:"all",studySubjectFilter:"all",subjects:[],lessons:[],sources:[],voiceNotes:[],flashcards:[],questions:[],mistakes:[],examHistory:[],studySessions:[],studyPlan:[],settings:{dailyGoalMins:60,pomodoroMins:25,breakMins:5,soundEnabled:!0},deferredInstallPrompt:null,isOnline:typeof navigator<"u"?navigator.onLine:!0,activeBlobUrls:[],renderCallback:null};async function j(){const[t,e,a,s,l,o,d,r,n,i,u,b,m,w]=await Promise.all([y.getAll("subjects"),y.getAll("lessons"),y.getAll("sources"),y.getAll("voiceNotes"),y.getAll("flashcards"),y.getAll("questions"),y.getAll("mistakes"),y.getAll("examHistory"),y.getAll("studySessions"),y.getAll("studyPlan"),y.getSetting("dailyGoalMins",60),y.getSetting("pomodoroMins",25),y.getSetting("breakMins",5),y.getSetting("soundEnabled",!0)]);c.subjects=t.sort((k,I)=>(k.createdAt||0)-(I.createdAt||0)),c.lessons=e.sort((k,I)=>(k.order||0)-(I.order||0)),c.sources=a.sort((k,I)=>(I.createdAt||0)-(k.createdAt||0)),c.voiceNotes=s.sort((k,I)=>(I.createdAt||0)-(k.createdAt||0)),c.flashcards=l,c.questions=o,c.mistakes=d.sort((k,I)=>(I.lastWrongAt||0)-(k.lastWrongAt||0)),c.examHistory=r.sort((k,I)=>(I.createdAt||0)-(k.createdAt||0)),c.studySessions=n.sort((k,I)=>(I.createdAt||0)-(k.createdAt||0)),c.studyPlan=i,c.settings={dailyGoalMins:u,pomodoroMins:b,breakMins:m,soundEnabled:w}}function $(){typeof c.renderCallback=="function"&&c.renderCallback()}function Et(t){if(!(t instanceof Blob))return"";const e=URL.createObjectURL(t);return c.activeBlobUrls.push(e),e}function Ut(){for(;c.activeBlobUrls.length;)try{URL.revokeObjectURL(c.activeBlobUrls.pop())}catch{}}function x(t,e="info"){const a=document.getElementById("toast-root");if(!a)return;const s=document.createElement("div");s.className=`toast ${e==="error"?"error":e==="ok"?"ok":""}`,s.textContent=t,a.appendChild(s),setTimeout(()=>{s.style.opacity="0",s.style.transition="opacity 220ms",setTimeout(()=>s.remove(),240)},2600)}function tt({title:t,html:e,onMount:a,onClose:s}){var d;const l=document.getElementById("sheet-root");if(!l)return;l.innerHTML=`
    <div class="sheet-panel" role="dialog" aria-modal="true" aria-label="${t}">
      <div class="sheet-handle"></div>
      <div class="sheet-head">
        <h2 class="sheet-title">${t}</h2>
        <button type="button" class="icon-btn" id="sheet-close-btn" aria-label="إغلاق">${p.x(18)}</button>
      </div>
      <div class="sheet-body" id="sheet-body" style="display:flex;flex-direction:column;gap:12px;">${e}</div>
    </div>
  `,l.classList.add("open"),l.setAttribute("aria-hidden","false");const o=()=>{l.classList.remove("open"),l.setAttribute("aria-hidden","true"),l.innerHTML="",s&&s()};return(d=l.querySelector("#sheet-close-btn"))==null||d.addEventListener("click",o),l.onclick=r=>{r.target===l&&o()},a&&a(l.querySelector("#sheet-body"),o),o}function rt({title:t,subtitle:e="",html:a,headerRight:s="",onMount:l,onClose:o}){var n;const d=document.getElementById("overlay-root");if(!d)return;d.innerHTML=`
    <div class="overlay-shell" role="dialog" aria-modal="true" aria-label="${t}">
      <div class="overlay-head">
        <div class="row" style="min-width:0;flex:1;">
          <button type="button" class="icon-btn" id="overlay-close-btn" aria-label="رجوع">${p.chevronRight(20)}</button>
          <div style="min-width:0;">
            <div class="header-title" style="font-size:15px;">${t}</div>
            ${e?`<div class="header-sub">${e}</div>`:""}
          </div>
        </div>
        <div class="row">${s}</div>
      </div>
      <div class="overlay-body" id="overlay-body">${a}</div>
    </div>
  `,d.classList.add("open"),d.setAttribute("aria-hidden","false");const r=()=>{d.classList.remove("open"),d.setAttribute("aria-hidden","true"),d.innerHTML="",o&&o()};return(n=d.querySelector("#overlay-close-btn"))==null||n.addEventListener("click",r),l&&l(d.querySelector("#overlay-body"),r,d.querySelector(".overlay-head")),r}function _(t){return c.subjects.find(e=>e.id===t)||null}function et(t){return c.lessons.find(e=>e.id===t)||null}function lt(t){return c.questions.find(e=>e.id===t)||null}function P(t="id"){return`${t}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`}function f(t){return t==null?"":String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}function pt(t,e=80){const a=String(t||"").replace(/\s+/g," ").trim();if(a.length<=e)return a;const s=a.slice(0,e),l=s.lastIndexOf(" ");return`${(l>e*.6?s.slice(0,l):s).trim()}…`}function Dt(t){const e=String(t||"").trim();return/^[\u0600-\u06FF]/.test(e)?"rtl":"ltr"}function F(t=new Date){const e=t.getFullYear(),a=String(t.getMonth()+1).padStart(2,"0"),s=String(t.getDate()).padStart(2,"0");return`${e}-${a}-${s}`}function K(t,e){const[a,s,l]=t.split("-").map(Number),o=new Date(a,s-1,l);return o.setDate(o.getDate()+e),F(o)}function J(t){if(!t)return null;const e=F(),[a,s,l]=e.split("-").map(Number),[o,d,r]=t.split("-").map(Number),n=new Date(a,s-1,l),i=new Date(o,d-1,r);return Math.round((i-n)/(1e3*60*60*24))}function ht(t){if(!t)return"غير محدد";const[e,a,s]=t.split("-").map(Number),l=new Date(e,a-1,s);try{return l.toLocaleDateString("ar-EG",{weekday:"short",day:"numeric",month:"short"})}catch{return t}}function vt(t){return!t||t<1024?`${t||0} بايت`:t<1024*1024?`${(t/1024).toFixed(1)} ك.ب`:`${(t/(1024*1024)).toFixed(1)} م.ب`}function Y(t){const e=Math.max(0,Math.floor(t)),a=Math.floor(e/60),s=e%60;return`${String(a).padStart(2,"0")}:${String(s).padStart(2,"0")}`}function yt(t){return t==null?"بدون موعد":t<0?"انتهى الموعد":t===0?"اليوم الامتحان":t===1?"باقي يوم واحد":t===2?"باقي يومان":t<=10?`باقي ${t} أيام`:`باقي ${t} يوماً`}function Tt(t,e){const a=Date.now();let s=Number(t.easeFactor??2.5),l=Number(t.intervalDays??0),o=Number(t.repetitions??0);return e===0?(o=0,l=0,s=Math.max(1.3,s-.2),{...t,easeFactor:Number(s.toFixed(2)),intervalDays:0,repetitions:0,lastRating:e,nextReviewAt:a+600*1e3}):(e===1?(o=Math.max(1,o),l=o===1?1:Math.max(1,Math.round(l*1.2)),s=Math.max(1.3,s-.14)):e===2?(o===0?l=1:o===1?l=4:l=Math.max(1,Math.round(l*s)),o+=1):(o===0?l=4:o===1?l=7:l=Math.max(4,Math.round(l*s*1.3)),o+=1,s=s+.15),{...t,easeFactor:Number(s.toFixed(2)),intervalDays:l,repetitions:o,lastRating:e,nextReviewAt:a+l*24*60*60*1e3})}function dt(t,e){const a=Tt(t,e);if(e===0)return"١٠ د";const s=a.intervalDays;return s===1?"يوم":s===2?"يومين":s<=10?`${s} أيام`:`${s} يوم`}function mt(t,e){const a=e.questions.filter(u=>u.lessonId===t.id),s=e.flashcards.filter(u=>u.lessonId===t.id),l=e.voiceNotes.filter(u=>u.lessonId===t.id),o=e.mistakes.filter(u=>u.lessonId===t.id&&u.status==="active");let d=0,r=0;if(a.length>0){const u=a.filter(m=>(m.attempts||0)>0),b=u.length?u.reduce((m,w)=>m+(w.correctCount||0)/w.attempts,0)/a.length:0;r+=b*50,d+=50}if(s.length>0){const u=s.reduce((b,m)=>(m.intervalDays||0)>=4?b+1:(m.intervalDays||0)>=1?b+.65:m.lastRating===0?b+.1:b,0)/s.length;r+=u*30,d+=30}let n=0;t.completed&&(n+=.55),(t.notes||"").trim().length>25&&(n+=.25),l.length>0&&(n+=.2),r+=Math.min(1,n)*20,d+=20;let i=d>0?Math.round(r/d*100):0;return o.length>0&&(i=Math.max(0,i-Math.min(15,o.length*5))),Math.max(0,Math.min(100,i))}function wt(t,e){const a=e.lessons.filter(l=>l.subjectId===t);if(!a.length)return 0;const s=a.reduce((l,o)=>l+mt(o,e),0);return Math.round(s/a.length)}function Ot(t){if(!t.lessons.length)return 0;const e=t.lessons.reduce((a,s)=>a+mt(s,t),0);return Math.round(e/t.lessons.length)}function kt(t){const e=new Set(t.map(r=>r.dateKey).filter(Boolean));if(!e.size)return{current:0,studiedToday:!1,last7:[]};const a=F(),s=e.has(a);let l=s?a:K(a,-1),o=0;for(;e.has(l);)o++,l=K(l,-1);const d=[];for(let r=6;r>=0;r--){const n=K(a,-r),i=t.filter(u=>u.dateKey===n).reduce((u,b)=>u+(b.durationMins||0),0);d.push({dateKey:n,mins:i,active:i>0})}return{current:o,studiedToday:s,last7:d}}function ft(t,e){const a=J(t.examDate);if(a===null||a<=0)return[];const s=e.filter(n=>n.subjectId===t.id&&!n.completed).sort((n,i)=>(i.isWeak?1:0)-(n.isWeak?1:0)||(n.order||0)-(i.order||0)),l=F(),o=a>=5?2:a>=3?1:0,d=Math.max(1,a-o),r=[];for(let n=0;n<a;n++){const i=K(l,n),u=n>=d;r.push({id:`plan_${t.id}_${i}`,subjectId:t.id,dateKey:i,lessonIds:[],completedLessonIds:[],isReviewDay:u})}return s.length>0&&s.forEach((n,i)=>{const u=i%d;r[u].lessonIds.push(n.id)}),r}function Vt(t){const e=String(t||"").split(/\r?\n+/).map(n=>n.replace(/^[-•*\d.)\s]+/,"").trim()).filter(n=>n.length>=6),a=/^(مرجع|المصدر|مصدر|ملاحظه|ملاحظة|ملحوظه|ملحوظة|مثال|صفحه|صفحة|ص\s|تاريخ|عنوان|تنبيه|رقم|الوحدة|الوحدات|ملف|رابط|http|https|note|ref|page|source)/i,s=[],l=[];for(const n of e){if(/https?:\/\//i.test(n)||a.test(n))continue;const i=n.indexOf(":"),u=n.indexOf("=");if(i>2&&i<50&&i<n.length-4&&!/^\d{1,2}:\d{2}/.test(n)){const m=n.slice(0,i).trim(),w=n.slice(i+1).trim();m.length>=2&&w.length>=5&&!a.test(m)&&!/^ص\s*[\d٠-٩]+/.test(w)&&s.push({front:`ما المقصود بـ: ${m}؟`,back:w});continue}if(u>0&&u<n.length-1&&n.length<95){l.push(n);const m=n.slice(0,u).trim(),w=n.slice(u+1).trim();m.length>=1&&w.length>=1&&!/\s{3,}/.test(m)&&s.push({front:`ما هو قانون / قيمة ${m}؟`,back:n});continue}const b=n.match(/^(.{3,40}?)\s+(هو|هي|يعرف بأنه|يُعرَّف بأنه|تُعرَّف بأنها)\s+(.{6,})$/);b&&!a.test(b[1].trim())&&s.push({front:`ما المقصود بـ: ${b[1].trim()}؟`,back:n})}const o=new Set,d=s.filter(n=>{const i=st(n.front);return o.has(i)?!1:(o.add(i),!0)}),r=Array.from(new Set(l));return{cards:d.slice(0,12),laws:r.slice(0,8)}}let W=null;function ot(t="done"){try{if(!W){const s=window.AudioContext||window.webkitAudioContext;if(!s)return;W=new s}W.state==="suspended"&&W.resume();const e=W.currentTime;(t==="done"?[523.25,659.25,783.99]:t==="correct"?[587.33,880]:[311.13,261.63]).forEach((s,l)=>{const o=W.createOscillator(),d=W.createGain();o.type="sine",o.frequency.setValueAtTime(s,e+l*.09),d.gain.setValueAtTime(1e-4,e+l*.09),d.gain.exponentialRampToValueAtTime(.08,e+l*.09+.03),d.gain.exponentialRampToValueAtTime(1e-4,e+l*.09+.45),o.connect(d),d.connect(W.destination),o.start(e+l*.09),o.stop(e+l*.09+.5)})}catch{}}function st(t){return String(t||"").toLowerCase().replace(/[\u064B-\u065F\u0670]/g,"").replace(/[أإآ]/g,"ا").replace(/ة/g,"ه").replace(/ى/g,"ي").trim()}async function Rt(){if(await y.getSetting("seeded_v1",!1))return;if((await y.getAll("subjects")).length>0){await y.setSetting("seeded_v1",!0);return}const a=F(),s=Date.now(),l=[{id:"subj_physics",name:"الفيزياء",color:"#6B9BF2",examDate:K(a,9),dailyTargetMins:60,description:"الكهربية والتيار المتردد والفيزياء الحديثة",createdAt:s-864e5*5},{id:"subj_biology",name:"الأحياء",color:"#5CB890",examDate:K(a,14),dailyTargetMins:45,description:"الوراثة الجزيئية والحمض النووي DNA",createdAt:s-864e5*4}],o=[{id:"les_ohm",subjectId:"subj_physics",title:"قانون أوم والدوائر الكهربية",summary:"العلاقة بين فرق الجهد وشدة التيار والمقاومة وتوصيل المقاومات توالي وتوازي.",notes:`مرجع الكتاب: ص ١٤ - ص ٢١

قانون أوم: عند ثبوت درجة الحرارة تتناسب شدة التيار المار في موصل تناسباً طردياً مع فرق الجهد بين طرفيه.
V = I × R
القدرة الكهربية: معدل استهلاك الطاقة الكهربية في الدائرة.
P = V × I = I² × R = V² / R
التوصيل على التوالي: المقاومة المكافئة أكبر من أكبر مقاومة، وشدة التيار ثابتة.
التوصيل على التوازي: المقاومة المكافئة أصغر من أصغر مقاومة، وفرق الجهد ثابت.`,laws:["V = I × R","P = V × I = I² × R = V² / R","R_eq (توالي) = R₁ + R₂ + ...","1/R_eq (توازي) = 1/R₁ + 1/R₂"],isImportant:!0,isWeak:!1,order:1,completed:!0,createdAt:s-864e5*4},{id:"les_ac",subjectId:"subj_physics",title:"التيار المتردد ودوائر الرنين",summary:"المفاعلة الحثية والسعوية، المعاوقة الكلية، وشرط حدوث الرنين في دائرة RLC.",notes:`مرجع الملزمة: ص ٣٨ - ص ٤٥

المفاعلة الحثية: الممانعة التي يلقاها التيار المتردد في ملف الحث.
XL = 2πfL
المفاعلة السعوية: الممانعة التي يلقاها التيار المتردد في المكثف.
XC = 1 / (2πfC)
حالة الرنين: تحدث عندما تتساوى المفاعلة الحثية مع السعوية فتصبح المعاوقة أقل ما يمكن (Z = R) وشدة التيار أكبر ما يمكن.`,laws:["XL = 2πfL","XC = 1 / (2πfC)","Z = √(R² + (XL − XC)²)","f₀ = 1 / (2π√(LC))"],isImportant:!0,isWeak:!0,order:2,completed:!1,createdAt:s-864e5*3},{id:"les_kirchhoff",subjectId:"subj_physics",title:"قانونا كيرشوف",summary:"حفظ الشحنة (كيرشوف الأول) وحفظ الطاقة (كيرشوف الثاني) لتحليل الدوائر المعقدة.",notes:`مرجع الكتاب: ص ٢٤ - ص ٢٩

قانون كيرشوف الأول: مجموع التيارات الداخلة إلى نقطة تفرع يساوي مجموع التيارات الخارجة منها (مبدأ حفظ الشحنة).
قانون كيرشوف الثاني: المجموع الجبري لفروق الجهد حول أي مسار مغلق يساوي الصفر (مبدأ حفظ الطاقة).`,laws:["Σ I_in = Σ I_out","Σ V_B = Σ I × R"],isImportant:!0,isWeak:!0,order:3,completed:!1,createdAt:s-864e5*2},{id:"les_dna",subjectId:"subj_biology",title:"تركيب الحمض النووي DNA وتضاعفه",summary:"النموذج الحلزوني المزدوج، القواعد النيتروجينية، ودور الإنزيمات في التضاعف.",notes:`مرجع المذكرة: ص ٨ - ص ١٦

النيوكليوتيدة: وحدة بناء الحمض النووي وتتكون من سكر خماسي (ديوكسي ريبوز) ومجموعة فوسفات وقاعدة نيتروجينية.
قاعدة الازدواج: يرتبط الأدينين A بالثايمين T برابطتين هيدروجينيتين، والجوانين G بالسيتوزين C بثلاث روابط.
إنزيم اللولب: يكسر الروابط الهيدروجينية لفصل شريطي DNA قبل التضاعف.
إنزيم البلمرة: يبني الشريط الجديد دائماً في الاتجاه 5' → 3' (بمقابلة القالب 3' → 5').`,laws:["A = T (رابطتان هيدروجينيتان)","G ≡ C (٣ روابط هيدروجينية)","اتجاه البلمرة: 5' → 3'"],isImportant:!0,isWeak:!1,order:1,completed:!0,createdAt:s-864e5*3},{id:"les_protein",subjectId:"subj_biology",title:"تخليق البروتين والشفرة الوراثية",summary:"عملية النسخ في النواة والترجمة في السيتوبلازم وكودونات البدء والوقف.",notes:`مرجع المذكرة: ص ٢٠ - ص ٢٨

النسخ: نقل المعلومات الوراثية من DNA إلى mRNA داخل النواة.
كودون البدء: AUG ويشفر الحمض الأميني ميثيونين (Met).
كودونات الوقف: UAA و UAG و UGA ولا تشفر أحماضاً أمينية.`,laws:["كودون البدء = AUG","كودونات الوقف = UAA, UAG, UGA"],isImportant:!0,isWeak:!1,order:2,completed:!1,createdAt:s-864e5*2}],d=[{id:"fc_1",subjectId:"subj_physics",lessonId:"les_ac",front:"متى تحدث حالة الرنين في دائرة RLC متوالية؟",back:"عندما تتساوى المفاعلة الحثية مع السعوية (XL = XC)، فتكون المعاوقة Z = R (أقل ما يمكن) والتيار أكبر ما يمكن.",easeFactor:2.5,intervalDays:0,repetitions:0,lastRating:null,nextReviewAt:s-1e3*60,createdAt:s-864e5*2},{id:"fc_2",subjectId:"subj_physics",lessonId:"les_ohm",front:"ما هي وحدة قياس المقاومة النوعية وما علاقتها بطول الموصل؟",back:"الوحدة: أوم.متر (Ω·m) — وهي خاصية مميزة للمادة تتوقف على نوع المادة ودرجة الحرارة فقط، ولا تتوقف على طول الموصل أو مساحة مقطعه.",easeFactor:2.5,intervalDays:4,repetitions:2,lastRating:2,nextReviewAt:s+864e5*2,createdAt:s-864e5*3},{id:"fc_3",subjectId:"subj_physics",lessonId:"les_kirchhoff",front:"على أي مبدأ فيزيائي يعتمد قانون كيرشوف الثاني؟",back:"مبدأ حفظ الطاقة: مجموع القوى الدافعة الكهربية يساوي مجموع فروق الجهد عبر المقاومات في المسار المغلق.",easeFactor:2.3,intervalDays:0,repetitions:0,lastRating:0,nextReviewAt:s-1e3*30,createdAt:s-864e5*2},{id:"fc_4",subjectId:"subj_biology",lessonId:"les_dna",front:"كم رابطة هيدروجينية تربط الجوانين (G) بالسيتوزين (C)؟",back:"٣ روابط هيدروجينية (أما الأدينين A والثايمين T فيرتبطان برابطتين فقط).",easeFactor:2.6,intervalDays:5,repetitions:2,lastRating:3,nextReviewAt:s+864e5*3,createdAt:s-864e5*2},{id:"fc_5",subjectId:"subj_biology",lessonId:"les_protein",front:"اذكر كودونات الوقف الثلاثة على شريط mRNA.",back:"UAA — UAG — UGA (ولا تمثل شفرة لأي حمض أميني بل يرتبط بها عامل الإطلاق).",easeFactor:2.5,intervalDays:0,repetitions:0,lastRating:null,nextReviewAt:s-1e3*10,createdAt:s-864e5*1}],r=[{id:"q_1",subjectId:"subj_physics",lessonId:"les_ac",type:"mcq",prompt:"في دائرة RLC في حالة رنين، إذا زاد تردد المصدر للضعف فإن المعاوقة الكلية للدائرة:",options:["تقل للنصف","تزداد","تبقى ثابتة","تصبح صفراً"],correctAnswer:"تزداد",explanation:"عند الرنين تكون المعاوقة أقل ما يمكن (Z = R). أي تغيير في التردد (زيادة أو نقصان) يخل بالشرط XL = XC فتزداد المعاوقة. (ص ٤٣)",difficulty:"medium",isImportant:!0,attempts:2,correctCount:0,lastAttemptAt:s-864e5,createdAt:s-864e5*2},{id:"q_2",subjectId:"subj_physics",lessonId:"les_ohm",type:"mcq",prompt:"إذا زاد طول سلك معدني إلى الضعف وقلّت مساحة مقطعه إلى النصف فإن مقاومته:",options:["تظل ثابتة","تزداد للضعف","تزداد ٤ أمثال","تقل للنصف"],correctAnswer:"تزداد ٤ أمثال",explanation:"من القانون R = ρL/A: مضاعفة L تعطي 2x، وخفض A للنصف يعطي 2x أخرى، فالمقاومة تصبح 4R. (ص ١٦)",difficulty:"easy",isImportant:!0,attempts:2,correctCount:2,lastAttemptAt:s-864e5,createdAt:s-864e5*3},{id:"q_3",subjectId:"subj_physics",lessonId:"les_kirchhoff",type:"tf",prompt:"قانون كيرشوف الأول هو تطبيق لمبدأ حفظ الشحنة الكهربية.",options:["صح","خطأ"],correctAnswer:"صح",explanation:"مجموع الشحنات (وبالتالي التيارات) الداخلة لأي عقدة يساوي الخارجة منها لأنه لا تتراكم شحنة عند النقطة. (ص ٢٥)",difficulty:"easy",isImportant:!1,attempts:1,correctCount:1,lastAttemptAt:s-864e5,createdAt:s-864e5*2},{id:"q_4",subjectId:"subj_biology",lessonId:"les_dna",type:"mcq",prompt:"ما الإنزيم المسؤول عن كسر الروابط الهيدروجينية بين شريطي DNA أثناء التضاعف؟",options:["إنزيم البلمرة","إنزيم اللولب","إنزيم الربط","إنزيم النسخ"],correctAnswer:"إنزيم اللولب",explanation:"إنزيم اللولب يتحرك على طول الحلزون ويفصل الشريطين بكسر الروابط الهيدروجينية. (ص ١٢)",difficulty:"easy",isImportant:!0,attempts:1,correctCount:1,lastAttemptAt:s-864e5,createdAt:s-864e5*2},{id:"q_5",subjectId:"subj_biology",lessonId:"les_protein",type:"essay",prompt:"اشرح باختصار دور كودون البدء AUG في عملية الترجمة.",options:[],correctAnswer:"يمثل نقطة بداية ترجمة mRNA إلى سلسلة عديد ببتيد ويشفر الحمض الأميني ميثيونين (Met) دائماً في أول السلسلة.",explanation:"يبدأ الريبوسوم القراءة من عند AUG ولا يترجم أي نيوكليوتيدات قبله. (ص ٢٣)",difficulty:"medium",isImportant:!0,attempts:1,correctCount:0,lastAttemptAt:s-864e5,createdAt:s-864e5*1}],n=[{id:"mst_1",questionId:"q_1",subjectId:"subj_physics",lessonId:"les_ac",selectedAnswer:"تقل للنصف",mistakeReason:"اتلخبطت وافتكرت إن زيادة التردد تقلل المعاوقة زي المكثف بس — لازم أفتكر إن الرنين أقل معاوقة أصلاً.",status:"active",count:2,lastWrongAt:s-36e5*12},{id:"mst_2",questionId:"q_5",subjectId:"subj_biology",lessonId:"les_protein",selectedAnswer:"نسيت أذكر الحمض الأميني ميثيونين",mistakeReason:"في المقالي لازم أكتب الوظيفة + اسم الحمض الأميني (ميثيونين) عشان آخد الدرجة كاملة.",status:"active",count:1,lastWrongAt:s-36e5*18}],i=[{id:"ses_1",subjectId:"subj_physics",lessonId:"les_ohm",durationMins:35,dateKey:K(a,-2),type:"pomodoro",createdAt:s-864e5*2},{id:"ses_2",subjectId:"subj_biology",lessonId:"les_dna",durationMins:25,dateKey:K(a,-1),type:"flashcards",createdAt:s-864e5*1},{id:"ses_3",subjectId:"subj_physics",lessonId:"les_ac",durationMins:25,dateKey:a,type:"pomodoro",createdAt:s-36e5*2}],u=[{id:"ex_1",subjectId:"subj_physics",mode:"quiz",total:4,correct:3,durationSec:210,createdAt:s-864e5}],b=[...ft(l[0],o),...ft(l[1],o)];await y.putMany("subjects",l),await y.putMany("lessons",o),await y.putMany("flashcards",d),await y.putMany("questions",r),await y.putMany("mistakes",n),await y.putMany("studySessions",i),await y.putMany("examHistory",u),await y.putMany("studyPlan",b),await y.setSetting("seeded_v1",!0),await y.setSetting("dailyGoalMins",60),await y.setSetting("pomodoroMins",25),await y.setSetting("breakMins",5),await y.setSetting("soundEnabled",!0)}function Wt(t){var o,d,r,n,i;const e=c.studySubjectFilter,a=e==="all"?c.flashcards:c.flashcards.filter(u=>u.subjectId===e),s=a.filter(u=>(u.nextReviewAt||0)<=Date.now()),l=e==="all"?c.questions:c.questions.filter(u=>u.subjectId===e);t.innerHTML=`
    <div class="row-between">
      <h1 style="font-size:19px;font-weight:800;">المذاكرة النشطة</h1>
      <button type="button" class="btn btn-primary btn-sm" id="study-add-btn">
        ${p.plus(15)} ${c.studySubTab==="flashcards"?"بطاقة جديدة":"سؤال جديد"}
      </button>
    </div>

    <div class="segmented" role="tablist">
      <button type="button" role="tab" class="seg-btn ${c.studySubTab==="flashcards"?"active":""}" data-sub="flashcards">
        ${p.layers(16)} فلاش كاردز (${s.length})
      </button>
      <button type="button" role="tab" class="seg-btn ${c.studySubTab==="quiz"?"active":""}" data-sub="quiz">
        ${p.help(16)} الأسئلة والامتحانات
      </button>
    </div>

    <div class="chip-row">
      <button type="button" class="chip ${e==="all"?"active":""}" data-sf="all">كل المواد</button>
      ${c.subjects.map(u=>`<button type="button" class="chip ${e===u.id?"active":""}" data-sf="${u.id}">${f(u.name)}</button>`).join("")}
    </div>

    ${c.studySubTab==="flashcards"?Kt(a,s):Gt(l)}
  `,t.querySelectorAll("[data-sub]").forEach(u=>{u.addEventListener("click",()=>{c.studySubTab=u.dataset.sub,$()})}),t.querySelectorAll("[data-sf]").forEach(u=>{u.addEventListener("click",()=>{c.studySubjectFilter=u.dataset.sf,$()})}),(o=t.querySelector("#study-add-btn"))==null||o.addEventListener("click",()=>{c.studySubTab==="flashcards"?It():jt()}),c.studySubTab==="flashcards"?((d=t.querySelector("#fc-start-due"))==null||d.addEventListener("click",()=>ct(s)),(r=t.querySelector("#fc-start-all"))==null||r.addEventListener("click",()=>ct(a)),t.querySelectorAll("[data-fc-edit]").forEach(u=>{u.addEventListener("click",()=>{const b=c.flashcards.find(m=>m.id===u.dataset.fcEdit);b&&It(b)})}),t.querySelectorAll("[data-fc-del]").forEach(u=>{u.addEventListener("click",async()=>{confirm("حذف البطاقة؟")&&(await y.delete("flashcards",u.dataset.fcDel),await j(),$())})})):((n=t.querySelector("#qz-start-practice"))==null||n.addEventListener("click",()=>{at(l,{mode:"quiz",title:"تدريب فوري بالشرح"})}),(i=t.querySelector("#qz-start-mock"))==null||i.addEventListener("click",()=>{const u=Math.max(2,Math.ceil(l.length*1.5));at(l,{mode:"mock",title:"امتحان تجريبي بتوقيت",timerSecs:u*60})}),t.querySelectorAll("[data-q-edit]").forEach(u=>{u.addEventListener("click",()=>{const b=c.questions.find(m=>m.id===u.dataset.qEdit);b&&jt(b)})}),t.querySelectorAll("[data-q-del]").forEach(u=>{u.addEventListener("click",async()=>{confirm("حذف السؤال؟")&&(await y.delete("questions",u.dataset.qDel),await j(),$())})}))}function Kt(t,e){return`
    <section class="surface" style="display:flex;flex-direction:column;gap:12px;">
      <div class="row-between">
        <div>
          <strong style="font-size:15px;">المراجعة المتباعدة (SM-2)</strong>
          <div class="text-xs text-muted">البطاقات الصعبة بتتكرر أسرع والسهلة بتتأجل أيام</div>
        </div>
        <span class="tag accent tnum">${e.length} مستحق</span>
      </div>
      <div class="grid-2">
        <button type="button" class="btn btn-primary" id="fc-start-due" ${e.length?"":'disabled style="opacity:0.45;"'}>
          ${p.play(15)} راجع المستحق
        </button>
        <button type="button" class="btn btn-secondary" id="fc-start-all" ${t.length?"":'disabled style="opacity:0.45;"'}>
          ${p.layers(15)} كل البطاقات (${t.length})
        </button>
      </div>
    </section>

    <section>
      <div class="section-head">
        <h2 class="section-title">بنك الفلاش كاردز (${t.length})</h2>
      </div>
      ${t.length?`<div class="list-stack">
              ${t.map(a=>{const s=(a.nextReviewAt||0)<=Date.now(),l=_(a.subjectId);return`
                    <div class="surface-elev" style="display:flex;flex-direction:column;gap:6px;">
                      <div class="row-between">
                        <div class="row" style="flex-wrap:wrap;">
                          <span class="tag">${f((l==null?void 0:l.name)||"")}</span>
                          <span class="tag ${s?"warn":"ok"}">${s?"مستحقة الآن":`بعد ${a.intervalDays||1} ي`}</span>
                        </div>
                        <div class="row" style="gap:2px;">
                          <button type="button" class="btn-ghost" data-fc-edit="${a.id}" style="padding:4px;" aria-label="تعديل">${p.edit(14)}</button>
                          <button type="button" class="btn-ghost" data-fc-del="${a.id}" style="padding:4px;color:var(--danger);" aria-label="حذف">${p.trash(14)}</button>
                        </div>
                      </div>
                      <strong style="font-size:13.5px;">${f(a.front)}</strong>
                      <p class="text-xs text-secondary">${f(a.back)}</p>
                    </div>
                  `}).join("")}
            </div>`:`<div class="empty-state">
               ${p.layers(26)}
               <strong>لسه مفيش بطاقات</strong>
               <p>اضغط «بطاقة جديدة» أو استخرجها تلقائياً من ملاحظات أي درس.</p>
             </div>`}
    </section>
  `}function Gt(t){const e=c.examHistory.slice(0,3);return`
    <section class="surface" style="display:flex;flex-direction:column;gap:12px;">
      <div class="row-between">
        <div>
          <strong style="font-size:15px;">اختبر نفسك وامتحانات تجريبية</strong>
          <div class="text-xs text-muted">أي سؤال تغلط فيه ينزل فوراً في خزنة الأخطاء</div>
        </div>
        <span class="tag accent tnum">${t.length} سؤال</span>
      </div>
      <div class="grid-2">
        <button type="button" class="btn btn-primary" id="qz-start-practice" ${t.length?"":'disabled style="opacity:0.45;"'}>
          ${p.play(15)} تدريب فوري
        </button>
        <button type="button" class="btn btn-secondary" id="qz-start-mock" ${t.length?"":'disabled style="opacity:0.45;"'}>
          ${p.timer(15)} امتحان بتوقيت
        </button>
      </div>
    </section>

    ${e.length?`<section>
             <div class="section-head"><h2 class="section-title">${p.award(16)} آخر النتائج</h2></div>
             <div class="chip-row">
               ${e.map(a=>{const s=a.total?Math.round(a.correct/a.total*100):0;return`<div class="surface-elev" style="flex-shrink:0;min-width:130px;padding:10px 12px;">
                     <div class="tnum fw-800" style="color:${s>=75?"var(--success)":s>=50?"var(--accent)":"var(--danger)"};font-size:16px;">${s}%</div>
                     <div class="text-xs text-muted">${a.correct}/${a.total} • ${a.mode==="mock"?"تجريبي":"تدريب"}</div>
                   </div>`}).join("")}
             </div>
           </section>`:""}

    <section>
      <div class="section-head">
        <h2 class="section-title">بنك الأسئلة (${t.length})</h2>
      </div>
      ${t.length?`<div class="list-stack">
              ${t.map(a=>{const s=a.type==="mcq"?"اختياري":a.type==="tf"?"صح / خطأ":"مقالي",l=_(a.subjectId);return`
                    <div class="surface-elev" style="display:flex;flex-direction:column;gap:6px;">
                      <div class="row-between">
                        <div class="row" style="flex-wrap:wrap;">
                          <span class="tag accent">${s}</span>
                          <span class="tag">${f((l==null?void 0:l.name)||"")}</span>
                          ${a.isImportant?'<span class="tag warn">مهم</span>':""}
                        </div>
                        <div class="row" style="gap:2px;">
                          <button type="button" class="btn-ghost" data-q-edit="${a.id}" style="padding:4px;" aria-label="تعديل">${p.edit(14)}</button>
                          <button type="button" class="btn-ghost" data-q-del="${a.id}" style="padding:4px;color:var(--danger);" aria-label="حذف">${p.trash(14)}</button>
                        </div>
                      </div>
                      <strong style="font-size:13.5px;">${f(a.prompt)}</strong>
                      <div class="text-xs text-muted">الإجابة: ${f(a.correctAnswer)}</div>
                    </div>
                  `}).join("")}
            </div>`:`<div class="empty-state">
               ${p.help(26)}
               <strong>بنك الأسئلة فاضي</strong>
               <p>أضف أسئلة MCQ أو صح/غلط أو مقالي وابدأ تحل امتحانات تجريبية.</p>
             </div>`}
    </section>
  `}function ct(t){const e=[...t];if(!e.length)return;let a=0,s=!1,l=0;rt({title:"جلسة الفلاش كاردز",subtitle:`بطاقة 1 من ${e.length}`,html:'<div id="fc-player-box"></div>',async onClose(){var o,d;l>0&&(await y.put("studySessions",{id:P("ses"),subjectId:((o=e[0])==null?void 0:o.subjectId)||"",lessonId:((d=e[0])==null?void 0:d.lessonId)||"",durationMins:Math.max(2,Math.round(l*1.2)),dateKey:F(),type:"flashcards",createdAt:Date.now()}),await j(),$())},onMount(o,d,r){const n=o.querySelector("#fc-player-box"),i=()=>{var I,L,D;const u=r.querySelector(".header-sub");if(a>=e.length){c.settings.soundEnabled&&ot("done"),u&&(u.textContent="اكتملت الجلسة"),n.innerHTML=`
            <div class="empty-state" style="margin-top:40px;border-style:solid;border-color:rgba(92,184,144,.3);">
              <div style="color:var(--success);">${p.checkCircle(44)}</div>
              <strong style="font-size:18px;color:var(--text-primary);">عاش! خلصت ${l} بطاقة</strong>
              <p>تم تحديث جدول المراجعة المتباعدة ونسبة إتقانك أوفلاين.</p>
              <button type="button" class="btn btn-primary" id="fc-finish-btn">تمام</button>
            </div>
          `,(I=n.querySelector("#fc-finish-btn"))==null||I.addEventListener("click",d);return}const b=e[a],m=_(b.subjectId),w=et(b.lessonId);u&&(u.textContent=`بطاقة ${a+1} من ${e.length}`),n.innerHTML=`
          <div class="progress-track" style="margin-bottom:14px;">
            <div class="progress-fill" style="width:${Math.round(a/e.length*100)}%"></div>
          </div>
          <div class="row-between" style="margin-bottom:10px;">
            <span class="tag accent">${f((m==null?void 0:m.name)||"")}</span>
            <span class="text-xs text-muted">${f((w==null?void 0:w.title)||"")}</span>
          </div>
          <div class="fc-stage">
            <div class="fc-card ${s?"flipped":""}" id="fc-flip-el">
              <div class="fc-face front">
                <span class="fc-kicker">السؤال</span>
                <div class="fc-text">${f(b.front)}</div>
                <span class="fc-hint">اضغط على البطاقة لإظهار الإجابة</span>
              </div>
              <div class="fc-face back">
                <span class="fc-kicker">الإجابة النموذجية</span>
                <div class="fc-text" style="font-size:16.5px;">${f(b.back)}</div>
              </div>
            </div>
          </div>
          ${s?`<div class="fc-rate-grid">
                   <button type="button" class="rate-btn again" data-rate="0">نسيت<span>${dt(b,0)}</span></button>
                   <button type="button" class="rate-btn hard" data-rate="1">صعب<span>${dt(b,1)}</span></button>
                   <button type="button" class="rate-btn good" data-rate="2">جيد<span>${dt(b,2)}</span></button>
                   <button type="button" class="rate-btn easy" data-rate="3">سهل<span>${dt(b,3)}</span></button>
                 </div>`:'<button type="button" class="btn btn-primary btn-block" id="fc-reveal-btn" style="margin-top:16px;">إظهار الإجابة</button>'}
        `;const k=()=>{s=!s,i()};(L=n.querySelector("#fc-flip-el"))==null||L.addEventListener("click",k),(D=n.querySelector("#fc-reveal-btn"))==null||D.addEventListener("click",k),n.querySelectorAll("[data-rate]").forEach(B=>{B.addEventListener("click",async()=>{const z=Number(B.dataset.rate),E=Tt(b,z);await y.put("flashcards",E),l++,z===0&&e.length<25&&e.push(E),a++,s=!1,i()})})};i()}})}function at(t,{mode:e="quiz",title:a="اختبار",timerSecs:s=0}={}){const l=[...t];if(!l.length)return;let o=0,d=0,r=!1,n=null,i=0,u=s,b=null;const m=[];rt({title:a,subtitle:`سؤال 1 من ${l.length}`,headerRight:s>0?`<span class="tag warn tnum" id="qz-timer">${Y(u)}</span>`:"",html:'<div id="qz-runner-box"></div>',onClose(){b&&clearInterval(b),j().then(()=>$())},onMount(w,k,I){const L=w.querySelector("#qz-runner-box"),D=I.querySelector("#qz-timer");b=setInterval(()=>{i++,s>0&&(u--,D&&(D.textContent=Y(u)),u<=0&&(clearInterval(b),b=null,o=l.length,z()))},1e3);const B=async(E,v)=>{const q=c.mistakes.find(T=>T.questionId===E.id);await y.put("mistakes",{id:(q==null?void 0:q.id)||P("mst"),questionId:E.id,subjectId:E.subjectId,lessonId:E.lessonId,selectedAnswer:v||"إجابة غير صحيحة",mistakeReason:(q==null?void 0:q.mistakeReason)||"",status:"active",count:((q==null?void 0:q.count)||0)+1,lastWrongAt:Date.now()})},z=async()=>{var H,G,g,A,M,R,C,X;const E=I.querySelector(".header-sub");if(o>=l.length){b&&(clearInterval(b),b=null),c.settings.soundEnabled&&ot("done");const N=Math.round(d/l.length*100);await y.put("examHistory",{id:P("ex"),subjectId:((H=l[0])==null?void 0:H.subjectId)||"",mode:e,total:l.length,correct:d,durationSec:i,createdAt:Date.now()}),await y.put("studySessions",{id:P("ses"),subjectId:((G=l[0])==null?void 0:G.subjectId)||"",lessonId:((g=l[0])==null?void 0:g.lessonId)||"",durationMins:Math.max(2,Math.ceil(i/60)),dateKey:F(),type:"quiz",createdAt:Date.now()}),await j(),E&&(E.textContent="النتيجة النهائية"),L.innerHTML=`
            <div class="surface" style="text-align:center;display:flex;flex-direction:column;align-items:center;gap:12px;padding:28px 18px;">
              <div style="font-size:44px;font-weight:800;color:${N>=75?"var(--success)":N>=50?"var(--accent)":"var(--danger)"};" class="tnum">${N}%</div>
              <strong style="font-size:17px;">جاوبت ${d} من ${l.length} صح</strong>
              <span class="text-xs text-muted tnum">الزمن: ${Y(i)}</span>
              ${m.length?`<div class="mistake-reason-box" style="width:100%;text-align:right;">
                       تمت إضافة <strong>${m.length}</strong> سؤال غلط لـ <strong>خزنة الأخطاء</strong> تلقائياً عشان تراجعهم ليلة الامتحان.
                     </div>`:'<span class="tag ok">ممتاز! مفيش أخطاء</span>'}
              <button type="button" class="btn btn-primary btn-block" id="qz-done-btn">العودة</button>
            </div>
          `,(A=L.querySelector("#qz-done-btn"))==null||A.addEventListener("click",k);return}const v=l[o],q=_(v.subjectId);E&&(E.textContent=`سؤال ${o+1} من ${l.length}`);const T=v.type==="tf"?["صح","خطأ"]:v.options||[];L.innerHTML=`
          <div class="progress-track" style="margin-bottom:14px;">
            <div class="progress-fill" style="width:${Math.round(o/l.length*100)}%"></div>
          </div>
          <div class="row-between" style="margin-bottom:10px;">
            <span class="tag accent">${f((q==null?void 0:q.name)||"")}</span>
            <span class="tag">${v.type==="mcq"?"اختيار من متعدد":v.type==="tf"?"صح / خطأ":"مقالي"}</span>
          </div>
          <div class="surface" style="margin-bottom:14px;">
            <h2 style="font-size:16.5px;font-weight:700;line-height:1.6;">${f(v.prompt)}</h2>
          </div>

          ${v.type==="essay"?`<div class="list-stack">
                   <textarea id="qz-essay-input" class="textarea" rows="3" placeholder="اكتب إجابتك باختصار للمقارنة..." ${r?"disabled":""}>${f(n||"")}</textarea>
                   ${r?`<div class="surface-elev" style="border-color:rgba(107,155,242,.3);">
                            <div class="text-xs text-secondary" style="margin-bottom:4px;">الإجابة النموذجية:</div>
                            <strong style="font-size:13.5px;line-height:1.6;">${f(v.correctAnswer)}</strong>
                            ${v.explanation?`<p class="text-xs text-muted" style="margin-top:6px;">${f(v.explanation)}</p>`:""}
                          </div>
                          <div class="grid-2">
                            <button type="button" class="btn btn-success" id="qz-essay-ok">عرفتها صح</button>
                            <button type="button" class="btn btn-danger" id="qz-essay-no">غلطت / نسيت</button>
                          </div>`:'<button type="button" class="btn btn-primary btn-block" id="qz-reveal-essay">إظهار الإجابة النموذجية</button>'}
                 </div>`:`<div class="list-stack">
                   ${T.map((N,U)=>{let O="";return r&&(N.trim()===String(v.correctAnswer).trim()?O="correct":N===n&&(O="wrong")),`<button type="button" class="quiz-option ${O}" data-opt-idx="${U}" ${r?"disabled":""}>${f(N)}</button>`}).join("")}
                 </div>
                 ${r?`<div class="surface-elev" style="margin-top:12px;">
                          <strong style="font-size:13px;color:${String(n).trim()===String(v.correctAnswer).trim()?"var(--success)":"var(--danger)"};">
                            ${String(n).trim()===String(v.correctAnswer).trim()?"إجابة صحيحة":`خطأ — الإجابة الصحيحة: ${f(v.correctAnswer)}`}
                          </strong>
                          ${v.explanation?`<p class="text-xs text-secondary" style="margin-top:6px;line-height:1.6;">${f(v.explanation)}</p>`:""}
                        </div>
                        <button type="button" class="btn btn-primary btn-block" id="qz-next-btn" style="margin-top:12px;">
                          ${o+1<l.length?"السؤال التالي":"عرض النتيجة"}
                        </button>`:""}`}
        `,L.querySelectorAll("[data-opt-idx]").forEach(N=>{N.addEventListener("click",async()=>{if(r)return;n=T[Number(N.dataset.optIdx)],r=!0;const U=String(n).trim()===String(v.correctAnswer).trim();if(U){d++,c.settings.soundEnabled&&ot("correct");const O=c.mistakes.find(V=>V.questionId===v.id&&V.status==="active");O&&await y.put("mistakes",{...O,status:"resolved"})}else m.push(v),c.settings.soundEnabled&&ot("wrong"),await B(v,n);await y.put("questions",{...v,attempts:(v.attempts||0)+1,correctCount:(v.correctCount||0)+(U?1:0),lastAttemptAt:Date.now()}),await j(),z()})}),(M=L.querySelector("#qz-reveal-essay"))==null||M.addEventListener("click",()=>{n=L.querySelector("#qz-essay-input").value,r=!0,z()}),(R=L.querySelector("#qz-essay-ok"))==null||R.addEventListener("click",async()=>{d++,await y.put("questions",{...v,attempts:(v.attempts||0)+1,correctCount:(v.correctCount||0)+1,lastAttemptAt:Date.now()});const N=c.mistakes.find(U=>U.questionId===v.id&&U.status==="active");N&&await y.put("mistakes",{...N,status:"resolved"}),o++,r=!1,n=null,z()}),(C=L.querySelector("#qz-essay-no"))==null||C.addEventListener("click",async()=>{m.push(v),await B(v,n||"نسيت الإجابة النموذجية"),await y.put("questions",{...v,attempts:(v.attempts||0)+1,lastAttemptAt:Date.now()}),o++,r=!1,n=null,z()}),(X=L.querySelector("#qz-next-btn"))==null||X.addEventListener("click",()=>{o++,r=!1,n=null,z()})};z()}})}function It(t=null){if(!c.subjects.length){x("أضف مادة الأول من تبويب المواد","error");return}const e=(t==null?void 0:t.subjectId)||(c.studySubjectFilter!=="all"?c.studySubjectFilter:c.subjects[0].id);tt({title:t?"تعديل البطاقة":"بطاقة فلاش كارد جديدة",html:`
      <div class="grid-2">
        <div class="field">
          <label for="fcf-subj">المادة</label>
          <select id="fcf-subj" class="select">
            ${c.subjects.map(a=>`<option value="${a.id}" ${a.id===e?"selected":""}>${f(a.name)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="fcf-les">الدرس</label>
          <select id="fcf-les" class="select"></select>
        </div>
      </div>
      <div class="field">
        <label for="fcf-front">الوجه (السؤال / المصطلح)</label>
        <textarea id="fcf-front" class="textarea" rows="2" placeholder="اكتب السؤال أو المصطلح...">${f((t==null?void 0:t.front)||"")}</textarea>
      </div>
      <div class="field">
        <label for="fcf-back">الظهر (الإجابة / التعريف)</label>
        <textarea id="fcf-back" class="textarea" rows="3" placeholder="اكتب الإجابة المختصرة الدقيقة...">${f((t==null?void 0:t.back)||"")}</textarea>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="fcf-save">${t?"حفظ التعديلات":"إضافة البطاقة"}</button>
    `,onMount(a,s){var r;const l=a.querySelector("#fcf-subj"),o=a.querySelector("#fcf-les"),d=()=>{const n=c.lessons.filter(i=>i.subjectId===l.value);o.innerHTML=n.length?n.map(i=>`<option value="${i.id}" ${i.id===(t==null?void 0:t.lessonId)?"selected":""}>${f(i.title)}</option>`).join(""):'<option value="">عام</option>'};l.addEventListener("change",d),d(),(r=a.querySelector("#fcf-save"))==null||r.addEventListener("click",async()=>{const n=a.querySelector("#fcf-front").value.trim(),i=a.querySelector("#fcf-back").value.trim();if(!n||!i){x("اكتب السؤال والإجابة","error");return}await y.put("flashcards",{id:(t==null?void 0:t.id)||P("fc"),subjectId:l.value,lessonId:o.value,front:n,back:i,easeFactor:(t==null?void 0:t.easeFactor)??2.5,intervalDays:(t==null?void 0:t.intervalDays)??0,repetitions:(t==null?void 0:t.repetitions)??0,lastRating:(t==null?void 0:t.lastRating)??null,nextReviewAt:(t==null?void 0:t.nextReviewAt)??Date.now(),createdAt:(t==null?void 0:t.createdAt)||Date.now()}),await j(),x(t?"تم تعديل البطاقة":"تمت إضافة البطاقة","ok"),s(),$()})}})}function jt(t=null){if(!c.subjects.length){x("أضف مادة الأول من تبويب المواد","error");return}const e=(t==null?void 0:t.subjectId)||(c.studySubjectFilter!=="all"?c.studySubjectFilter:c.subjects[0].id),a=(t==null?void 0:t.type)||"mcq";tt({title:t?"تعديل السؤال":"إضافة سؤال لبنك الأسئلة",html:`
      <div class="grid-2">
        <div class="field">
          <label for="qf-subj">المادة</label>
          <select id="qf-subj" class="select">
            ${c.subjects.map(s=>`<option value="${s.id}" ${s.id===e?"selected":""}>${f(s.name)}</option>`).join("")}
          </select>
        </div>
        <div class="field">
          <label for="qf-type">النوع</label>
          <select id="qf-type" class="select">
            <option value="mcq" ${a==="mcq"?"selected":""}>اختياري (MCQ)</option>
            <option value="tf" ${a==="tf"?"selected":""}>صح / خطأ</option>
            <option value="essay" ${a==="essay"?"selected":""}>مقالي</option>
          </select>
        </div>
      </div>
      <div class="field">
        <label for="qf-les">الدرس</label>
        <select id="qf-les" class="select"></select>
      </div>
      <div class="field">
        <label for="qf-prompt">نص السؤال</label>
        <textarea id="qf-prompt" class="textarea" rows="2" placeholder="اكتب السؤال...">${f((t==null?void 0:t.prompt)||"")}</textarea>
      </div>
      <div id="qf-dynamic-fields" style="display:flex;flex-direction:column;gap:10px;"></div>
      <div class="field">
        <label for="qf-exp">الشرح / مرجع الصفحة (اختياري)</label>
        <input id="qf-exp" class="input" type="text" placeholder="مثال: لأنه عند الرنين XL = XC (ص ٤٣)" value="${f((t==null?void 0:t.explanation)||"")}" />
      </div>
      <button type="button" class="btn btn-primary btn-block" id="qf-save">${t?"حفظ التعديلات":"إضافة السؤال"}</button>
    `,onMount(s,l){var b;const o=s.querySelector("#qf-subj"),d=s.querySelector("#qf-les"),r=s.querySelector("#qf-type"),n=s.querySelector("#qf-dynamic-fields"),i=()=>{const m=c.lessons.filter(w=>w.subjectId===o.value);d.innerHTML=m.length?m.map(w=>`<option value="${w.id}" ${w.id===(t==null?void 0:t.lessonId)?"selected":""}>${f(w.title)}</option>`).join(""):'<option value="">عام</option>'},u=()=>{var w;const m=r.value;if(m==="mcq"){const k=(w=t==null?void 0:t.options)!=null&&w.length?[...t.options,"","","",""].slice(0,4):["","","",""],I=t!=null&&t.correctAnswer?Math.max(0,k.findIndex(L=>L.trim()===String(t.correctAnswer).trim())):0;n.innerHTML=`
            <div class="field">
              <label>الاختيارات الأربعة</label>
              <div class="grid-2">
                ${k.map((L,D)=>`<input class="input" data-qopt="${D}" placeholder="اختيار ${D+1}" value="${f(L)}" />`).join("")}
              </div>
            </div>
            <div class="field">
              <label for="qf-ans-idx">حدد رقم الإجابة الصحيحة (لضمان التطابق ١٠٠%)</label>
              <select id="qf-ans-idx" class="select">
                ${[0,1,2,3].map(L=>`<option value="${L}" ${L===I?"selected":""}>الاختيار رقم ${L+1}</option>`).join("")}
              </select>
            </div>
          `}else if(m==="tf"){const k=(t==null?void 0:t.correctAnswer)==="خطأ"?"خطأ":"صح";n.innerHTML=`
            <div class="field">
              <label for="qf-ans">الإجابة الصحيحة</label>
              <select id="qf-ans" class="select">
                <option value="صح" ${k==="صح"?"selected":""}>صح</option>
                <option value="خطأ" ${k==="خطأ"?"selected":""}>خطأ</option>
              </select>
            </div>
          `}else n.innerHTML=`
            <div class="field">
              <label for="qf-ans">الإجابة النموذجية</label>
              <textarea id="qf-ans" class="textarea" rows="3" placeholder="اكتب الإجابة الكاملة للمقارنة...">${f((t==null?void 0:t.correctAnswer)||"")}</textarea>
            </div>
          `};o.addEventListener("change",i),r.addEventListener("change",u),i(),u(),(b=s.querySelector("#qf-save"))==null||b.addEventListener("click",async()=>{const m=s.querySelector("#qf-prompt").value.trim(),w=r.value;let k="",I=[];if(!m){x("اكتب نص السؤال الأول","error");return}if(w==="mcq"){const L=[...s.querySelectorAll("[data-qopt]")].map(B=>B.value.trim()),D=Number(s.querySelector("#qf-ans-idx").value);if(k=L[D]||"",I=L.filter(Boolean),I.length<2){x("اكتب اختيارين على الأقل","error");return}if(!k){x(`الاختيار رقم ${D+1} فاضي — اكتبه أو اختار إجابة تانية`,"error");return}}else{if(k=s.querySelector("#qf-ans").value.trim(),!k){x("اكتب الإجابة الصحيحة","error");return}w==="tf"&&(I=["صح","خطأ"])}await y.put("questions",{id:(t==null?void 0:t.id)||P("q"),subjectId:o.value,lessonId:d.value,type:w,prompt:m,options:I,correctAnswer:k,explanation:s.querySelector("#qf-exp").value.trim(),difficulty:(t==null?void 0:t.difficulty)||"medium",isImportant:(t==null?void 0:t.isImportant)??!1,attempts:(t==null?void 0:t.attempts)??0,correctCount:(t==null?void 0:t.correctCount)??0,lastAttemptAt:(t==null?void 0:t.lastAttemptAt)??null,createdAt:(t==null?void 0:t.createdAt)||Date.now()}),await j(),x(t?"تم تعديل السؤال":"تمت إضافة السؤال","ok"),l(),$()})}})}function Xt(t){var o,d;const e=c.vaultFilter,a=c.vaultSubjectFilter,s=c.mistakes.filter(r=>!(e!=="all"&&r.status!==e||a!=="all"&&r.subjectId!==a)),l=c.mistakes.filter(r=>r.status==="active").length;t.innerHTML=`
    <div class="row-between">
      <div>
        <h1 style="font-size:19px;font-weight:800;">خزنة الأخطاء</h1>
        <p class="text-xs text-muted">كل غلطة محفوظة بسببها عشان متتكررش في الامتحان</p>
      </div>
      <span class="tag ${l?"danger":"ok"} tnum">${l} نشط</span>
    </div>

    <button type="button" class="cram-cta" id="vault-cram-btn">
      <div class="cram-cta-icon">${p.zap(20)}</div>
      <div class="cram-cta-text">
        <strong>تشغيل وضع ليلة الامتحان</strong>
        <span>يعرض القوانين + نقاط الضعف + الأخطاء فقط</span>
      </div>
      ${p.chevronLeft(18)}
    </button>

    <div class="segmented">
      <button type="button" class="seg-btn ${e==="active"?"active":""}" data-vf="active">محتاج مراجعة</button>
      <button type="button" class="seg-btn ${e==="resolved"?"active":""}" data-vf="resolved">تم إتقانها</button>
      <button type="button" class="seg-btn ${e==="all"?"active":""}" data-vf="all">الكل</button>
    </div>

    <div class="chip-row">
      <button type="button" class="chip ${a==="all"?"active":""}" data-vsf="all">كل المواد</button>
      ${c.subjects.map(r=>`<button type="button" class="chip ${a===r.id?"active":""}" data-vsf="${r.id}">${f(r.name)}</button>`).join("")}
    </div>

    ${s.some(r=>r.status==="active")?`<button type="button" class="btn btn-primary btn-block btn-sm" id="vault-retest-all">
             ${p.rotate(15)} إعادة اختبار الأخطاء النشطة الآن
           </button>`:""}

    ${s.length?`<div class="list-stack">
            ${s.map(r=>{const n=lt(r.questionId),i=_(r.subjectId),u=et(r.lessonId);return n?`
                  <article class="mistake-card">
                    <div class="row-between">
                      <div class="row" style="flex-wrap:wrap;">
                        <span class="tag accent">${f((i==null?void 0:i.name)||"")}</span>
                        ${u?`<span class="tag">${f(u.title)}</span>`:""}
                        <span class="tag ${r.status==="active"?"danger":"ok"}">${r.status==="active"?`تكرر ${r.count||1}×`:"متقن"}</span>
                      </div>
                      <button type="button" class="btn-ghost" data-mdel="${r.id}" style="padding:4px;color:var(--text-muted);" aria-label="حذف">${p.trash(14)}</button>
                    </div>
                    <strong style="font-size:14px;line-height:1.5;">${f(n.prompt)}</strong>
                    <div class="text-xs text-muted">
                      إجابتك السابقة: <span style="color:var(--danger);">${f(r.selectedAnswer||"—")}</span>
                      • الصح: <span style="color:var(--success);">${f(n.correctAnswer)}</span>
                    </div>
                    ${r.mistakeReason?`<div class="mistake-reason-box"><strong>سبب الغلطة:</strong> ${f(r.mistakeReason)}</div>`:'<div class="text-xs text-muted">لم تضف سبب الغلطة بعد.</div>'}
                    <div class="row" style="flex-wrap:wrap;">
                      <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-mreason="${r.id}">${p.edit(14)} ${r.mistakeReason?"تعديل السبب":"اكتب السبب"}</button>
                      <button type="button" class="btn btn-secondary btn-sm" style="flex:1;" data-mretry="${r.id}">${p.rotate(14)} أعد المحاولة</button>
                      <button type="button" class="btn ${r.status==="active"?"btn-success":"btn-secondary"} btn-sm" data-mtoggle="${r.id}">
                        ${p.check(14)} ${r.status==="active"?"أتقنته":"إرجاع"}
                      </button>
                    </div>
                  </article>
                `:""}).join("")}
          </div>`:`<div class="empty-state">
             ${p.shield(28)}
             <strong>${e==="active"?"مفيش أخطاء نشطة — عاش!":"مفيش عناصر هنا"}</strong>
             <p>أي سؤال تغلط فيه أثناء الحل أو الامتحان التجريبي هيتحفظ هنا تلقائياً.</p>
           </div>`}
  `,(o=t.querySelector("#vault-cram-btn"))==null||o.addEventListener("click",()=>xt(a)),t.querySelectorAll("[data-vf]").forEach(r=>{r.addEventListener("click",()=>{c.vaultFilter=r.dataset.vf,$()})}),t.querySelectorAll("[data-vsf]").forEach(r=>{r.addEventListener("click",()=>{c.vaultSubjectFilter=r.dataset.vsf,$()})}),(d=t.querySelector("#vault-retest-all"))==null||d.addEventListener("click",()=>{const r=s.filter(n=>n.status==="active").map(n=>lt(n.questionId)).filter(Boolean);r.length&&at(r,{mode:"cram",title:"اختبار خزنة الأخطاء"})}),t.querySelectorAll("[data-mretry]").forEach(r=>{r.addEventListener("click",()=>{const n=c.mistakes.find(u=>u.id===r.dataset.mretry),i=n&&lt(n.questionId);i&&at([i],{mode:"cram",title:"إعادة اختبار السؤال"})})}),t.querySelectorAll("[data-mtoggle]").forEach(r=>{r.addEventListener("click",async()=>{const n=c.mistakes.find(i=>i.id===r.dataset.mtoggle);n&&(await y.put("mistakes",{...n,status:n.status==="active"?"resolved":"active"}),await j(),$())})}),t.querySelectorAll("[data-mdel]").forEach(r=>{r.addEventListener("click",async()=>{await y.delete("mistakes",r.dataset.mdel),await j(),$()})}),t.querySelectorAll("[data-mreason]").forEach(r=>{r.addEventListener("click",()=>{const n=c.mistakes.find(i=>i.id===r.dataset.mreason);n&&tt({title:"سبب الغلطة عشان متتكررش",html:`
          <div class="field">
            <label for="mr-input">إيه اللي لخبطك في السؤال ده؟</label>
            <textarea id="mr-input" class="textarea" rows="3" placeholder="مثال: نسيت أحول الوحدات أو اتلخبطت بين القانونين...">${f(n.mistakeReason||"")}</textarea>
          </div>
          <button type="button" class="btn btn-primary btn-block" id="mr-save">حفظ الملاحظة</button>
        `,onMount(i,u){var b;(b=i.querySelector("#mr-save"))==null||b.addEventListener("click",async()=>{await y.put("mistakes",{...n,mistakeReason:i.querySelector("#mr-input").value.trim()}),await j(),x("تم حفظ سبب الغلطة","ok"),u(),$()})}})})})}function xt(t="all"){var r;const e=n=>t==="all"||n.subjectId===t,a=c.lessons.filter(n=>e(n)&&n.isWeak),s=[];c.lessons.filter(e).forEach(n=>{(n.laws||[]).forEach(i=>{var u;s.push({law:i,lessonTitle:n.title,subjectName:((u=_(n.subjectId))==null?void 0:u.name)||""})})});const l=c.mistakes.filter(n=>e(n)&&n.status==="active"),o=c.flashcards.filter(n=>e(n)&&(n.lastRating===0||n.lastRating===1||(n.intervalDays||0)===0)),d=t==="all"?"كل المواد":((r=_(t))==null?void 0:r.name)||"";rt({title:"وضع ليلة الامتحان",subtitle:`${d} • تركيز صافي بدون تشتيت`,html:`
      <div class="stat-strip">
        <div class="stat-tile">
          <div class="stat-num accent">${s.length}</div>
          <div class="stat-lbl">قوانين مهمة</div>
        </div>
        <div class="stat-tile">
          <div class="stat-num warn">${a.length}</div>
          <div class="stat-lbl">نقاط ضعف</div>
        </div>
        <div class="stat-tile">
          <div class="stat-num" style="color:var(--danger);">${l.length}</div>
          <div class="stat-lbl">أخطاء نشطة</div>
        </div>
      </div>

      <div class="grid-2">
        <button type="button" class="btn btn-primary btn-sm" id="cram-quiz-btn" ${l.length?"":'disabled style="opacity:.45;"'}>
          ${p.rotate(14)} اختبر أخطائي (${l.length})
        </button>
        <button type="button" class="btn btn-secondary btn-sm" id="cram-fc-btn" ${o.length?"":'disabled style="opacity:.45;"'}>
          ${p.layers(14)} البطاقات الصعبة (${o.length})
        </button>
      </div>

      ${s.length?`<section class="surface" style="display:flex;flex-direction:column;gap:8px;">
               <h2 class="section-title">${p.formula(16)} ورقة القوانين السريعة</h2>
               ${s.map(n=>`
                   <div class="law-item" style="flex-direction:column;align-items:stretch;gap:3px;">
                     <span class="law-formula" dir="${Dt(n.law)}" style="font-size:14px;">${f(n.law)}</span>
                     <span class="text-xs text-muted">${f(n.subjectName)} • ${f(n.lessonTitle)}</span>
                   </div>
                 `).join("")}
             </section>`:""}

      ${a.length?`<section class="surface" style="display:flex;flex-direction:column;gap:8px;">
               <h2 class="section-title" style="color:var(--danger);">${p.alert(16)} دروس محددة كنقاط ضعف</h2>
               ${a.map(n=>{var i;return`
                   <button type="button" class="lesson-row" data-cram-les="${n.id}" data-cram-subj="${n.subjectId}">
                     <div class="lesson-body">
                       <div class="lesson-title">${f(n.title)}</div>
                       <div class="lesson-sub">${f(((i=_(n.subjectId))==null?void 0:i.name)||"")} • ${f(pt(n.summary||"",72))}</div>
                     </div>
                     ${p.chevronLeft(16)}
                   </button>
                 `}).join("")}
             </section>`:""}

      ${l.length?`<section class="surface" style="display:flex;flex-direction:column;gap:8px;">
               <h2 class="section-title" style="color:var(--warning);">${p.shield(16)} تذكير بأخطائك السابقة</h2>
               ${l.map(n=>{const i=lt(n.questionId);return i?`
                     <div class="surface-elev" style="display:flex;flex-direction:column;gap:4px;">
                       <strong style="font-size:13px;">${f(i.prompt)}</strong>
                       <div class="text-xs" style="color:var(--success);">الصح: ${f(i.correctAnswer)}</div>
                       ${n.mistakeReason?`<div class="text-xs" style="color:var(--warning);">انتبه: ${f(n.mistakeReason)}</div>`:""}
                     </div>
                   `:""}).join("")}
             </section>`:""}

      ${!s.length&&!a.length&&!l.length?'<div class="empty-state"><strong>ملخصك جاهز ورايق!</strong><p>أضف قوانين لدروسك أو علم على الدروس الصعبة عشان تظهر هنا ليلة الامتحان.</p></div>':""}
    `,onMount(n,i){var u,b;(u=n.querySelector("#cram-quiz-btn"))==null||u.addEventListener("click",()=>{const m=l.map(w=>lt(w.questionId)).filter(Boolean);i(),m.length&&at(m,{mode:"cram",title:"اختبار ليلة الامتحان"})}),(b=n.querySelector("#cram-fc-btn"))==null||b.addEventListener("click",()=>{i(),o.length&&ct(o)}),n.querySelectorAll("[data-cram-les]").forEach(m=>{m.addEventListener("click",()=>{i(),c.tab="subjects",c.selectedSubjectId=m.dataset.cramSubj,c.selectedLessonId=m.dataset.cramLes,$()})})}})}function qt(t){var I,L,D,B,z,E;const e=Ot(c),a=kt(c.studySessions),s=F(),l=c.flashcards.filter(v=>(v.nextReviewAt||0)<=Date.now()),o=c.mistakes.filter(v=>v.status==="active"),d=c.studySessions.filter(v=>v.dateKey===s).reduce((v,q)=>v+(q.durationMins||0),0),r=32,n=2*Math.PI*r,i=n*(1-e/100),u=[...c.subjects].filter(v=>v.examDate).sort((v,q)=>(J(v.examDate)??999)-(J(q.examDate)??999)).slice(0,3),b=c.studyPlan.filter(v=>v.dateKey===s),m=[];b.forEach(v=>{const q=_(v.subjectId);v.isReviewDay?m.push({isReview:!0,subject:q}):(v.lessonIds||[]).forEach(T=>{const H=et(T);H&&m.push({lesson:H,subject:q,done:(v.completedLessonIds||[]).includes(T)||H.completed})})});const w=["أ","ن","ث","ر","خ","ج","س"],k=a.last7.map(v=>{const[q,T,H]=v.dateKey.split("-").map(Number),G=new Date(q,T-1,H).getDay();return`<div class="streak-dot ${v.active?"done":""}" title="${v.mins} دقيقة">${w[G]}</div>`}).join("");t.innerHTML=`
    <section class="hero-card">
      <div class="hero-top">
        <div class="hero-greet">
          <h1>أهلاً يا بطل</h1>
          <p>${l.length>0?`عندك ${l.length} بطاقة مستحقة للمراجعة دلوقتي`:o.length>0?`راجع ${o.length} أخطاء في الخزنة لتقفل المنهج`:"مذاكرتك مظبوطة — كمّل على نفس النسق"}</p>
        </div>
        <div class="ring-wrap" aria-label="نسبة الإتقان الكلية ${e}%">
          <svg width="78" height="78" viewBox="0 0 78 78">
            <circle cx="39" cy="39" r="${r}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="6.5" />
            <circle cx="39" cy="39" r="${r}" fill="none" stroke="var(--accent)" stroke-width="6.5"
              stroke-linecap="round" stroke-dasharray="${n}" stroke-dashoffset="${i}" />
          </svg>
          <div class="ring-value">
            <strong>${e}%</strong>
            <span>إتقان</span>
          </div>
        </div>
      </div>

      <div class="stat-strip">
        <div class="stat-tile">
          <div class="stat-num accent">${l.length}</div>
          <div class="stat-lbl">بطاقة اليوم</div>
        </div>
        <div class="stat-tile">
          <div class="stat-num warn">${o.length}</div>
          <div class="stat-lbl">خطأ بالخزنة</div>
        </div>
        <div class="stat-tile">
          <div class="stat-num ok">${d} د</div>
          <div class="stat-lbl">مذاكرة اليوم</div>
        </div>
      </div>

      <div class="streak-row">
        <div class="streak-label">
          ${p.flame(17)}
          <span class="tnum">${a.current} ${a.current===1?"يوم متتالي":"أيام متتالية"}</span>
        </div>
        <div class="streak-dots">${k}</div>
      </div>
    </section>

    <button type="button" class="cram-cta" id="home-cram-btn">
      <div class="cram-cta-icon">${p.zap(20)}</div>
      <div class="cram-cta-text">
        <strong>وضع ليلة الامتحان</strong>
        <span>القوانين المهمة + نقاط الضعف + أخطاء الخزنة في مكان واحد</span>
      </div>
      ${p.chevronLeft(18)}
    </button>

    <section>
      <div class="section-head">
        <h2 class="section-title">${p.calendar(16)} خطة اليوم</h2>
        <button type="button" class="section-action" id="home-go-plan">تعديل الخطة ${p.chevronLeft(14)}</button>
      </div>
      ${m.length>0?`<div class="list-stack">
              ${m.slice(0,4).map(v=>{var q,T;return v.isReview?`<div class="lesson-row">
                         <div class="source-icon">${p.rotate(16)}</div>
                         <div class="lesson-body">
                           <div class="lesson-title">يوم مراجعة شاملة — ${f(((q=v.subject)==null?void 0:q.name)||"")}</div>
                           <div class="lesson-sub">حل امتحان تجريبي وراجع خزنة الأخطاء</div>
                         </div>
                       </div>`:`<button type="button" class="lesson-row" data-open-lesson="${v.lesson.id}" data-subj="${v.lesson.subjectId}">
                         <div class="lesson-check ${v.done?"done":""}">${p.check(14)}</div>
                         <div class="lesson-body">
                           <div class="lesson-title">${f(v.lesson.title)}</div>
                           <div class="lesson-sub">
                             <span>${f(((T=v.subject)==null?void 0:T.name)||"")}</span>
                             ${v.lesson.isWeak?'<span class="tag danger">نقطة ضعف</span>':""}
                           </div>
                         </div>
                         ${p.chevronLeft(16)}
                       </button>`}).join("")}
            </div>`:`<div class="empty-state" style="padding:20px 14px;">
               <strong>لا توجد مهام مجدولة لليوم</strong>
               <p>اضغط على «تعديل الخطة» لتقسيم الدروس على الأيام الباقية قبل الامتحان.</p>
             </div>`}
    </section>

    <section>
      <div class="section-head">
        <h2 class="section-title">${p.book(16)} المواد والامتحانات القادمة</h2>
        <button type="button" class="section-action" id="home-go-subjects">كل المواد ${p.chevronLeft(14)}</button>
      </div>
      ${u.length>0?`<div class="list-stack">
              ${u.map(v=>{const q=wt(v.id,c),T=J(v.examDate);return`
                    <button type="button" class="subject-card" data-open-subject="${v.id}">
                      <div class="subject-top">
                        <div class="subject-dot" style="background:${f(v.color||"#6B9BF2")};"></div>
                        <div class="subject-info">
                          <div class="subject-name">${f(v.name)}</div>
                          <div class="subject-meta">
                            <span>${yt(T)}</span>
                            <span>•</span>
                            <span>${c.lessons.filter(H=>H.subjectId===v.id).length} دروس</span>
                          </div>
                        </div>
                        <div class="subject-pct">${q}%</div>
                      </div>
                      <div class="progress-track">
                        <div class="progress-fill ${q>=75?"ok":q>=45?"":"warn"}" style="width:${q}%"></div>
                      </div>
                    </button>
                  `}).join("")}
            </div>`:`<div class="empty-state" style="padding:20px 14px;">
               <strong>أضف أول مادة للبدء</strong>
               <p>تقدر ترفع مذكراتك وتحدد تاريخ الامتحان وتتابع نسبة إتقانك الحقيقية.</p>
               <button type="button" class="btn btn-primary btn-sm" id="home-add-subj-cta">${p.plus(16)} إضافة مادة</button>
             </div>`}
    </section>

    <section class="grid-2">
      <button type="button" class="surface-elev" id="home-quick-fc" style="text-align:right;display:flex;flex-direction:column;gap:8px;">
        <div class="row-between">
          <div class="source-icon">${p.layers(18)}</div>
          <span class="tag accent tnum">${l.length} مستحق</span>
        </div>
        <strong style="font-size:14px;">مراجعة سريعة</strong>
        <span class="text-xs text-muted">فلاش كاردز ذكية (SM-2)</span>
      </button>
      <button type="button" class="surface-elev" id="home-quick-pomo" style="text-align:right;display:flex;flex-direction:column;gap:8px;">
        <div class="row-between">
          <div class="source-icon" style="color:var(--success);background:var(--success-soft);">${p.timer(18)}</div>
          <span class="tag ok tnum">${c.settings.pomodoroMins} د</span>
        </div>
        <strong style="font-size:14px;">جلسة تركيز</strong>
        <span class="text-xs text-muted">بومودورو مرتبط بالمادة</span>
      </button>
    </section>
  `,(I=t.querySelector("#home-cram-btn"))==null||I.addEventListener("click",()=>xt("all")),(L=t.querySelector("#home-go-plan"))==null||L.addEventListener("click",()=>{c.tab="focus",c.focusSubTab="plan",$()}),(D=t.querySelector("#home-go-subjects"))==null||D.addEventListener("click",()=>{c.tab="subjects",c.selectedSubjectId=null,c.selectedLessonId=null,$()}),(B=t.querySelector("#home-add-subj-cta"))==null||B.addEventListener("click",()=>{c.tab="subjects",c.selectedSubjectId=null,$()}),(z=t.querySelector("#home-quick-fc"))==null||z.addEventListener("click",()=>{l.length>0?ct(l):(c.tab="study",c.studySubTab="flashcards",$())}),(E=t.querySelector("#home-quick-pomo"))==null||E.addEventListener("click",()=>{c.tab="focus",c.focusSubTab="pomodoro",$()}),t.querySelectorAll("[data-open-subject]").forEach(v=>{v.addEventListener("click",()=>{c.tab="subjects",c.selectedSubjectId=v.dataset.openSubject,c.selectedLessonId=null,$()})}),t.querySelectorAll("[data-open-lesson]").forEach(v=>{v.addEventListener("click",()=>{c.tab="subjects",c.selectedSubjectId=v.dataset.subj,c.selectedLessonId=v.dataset.openLesson,$()})})}function Qt(){rt({title:"البحث الفوري في كل المواد",subtitle:"دروس • ملاحظات • قوانين • مصادر • أسئلة • فلاش كاردز",html:`
      <div class="field">
        <input id="gsearch-input" class="input" type="search" placeholder="ابحث عن قانون، مصطلح، درس، أو صفحة..." autocomplete="off" autofocus />
      </div>
      <div id="gsearch-results" class="list-stack"></div>
    `,onMount(t,e){const a=t.querySelector("#gsearch-input"),s=t.querySelector("#gsearch-results"),l=()=>{const o=a.value.trim();if(!o){s.innerHTML=`
            <div class="empty-state">
              ${p.search(26)}
              <strong>ابحث في ثانية ومن غير نت</strong>
              <p>اكتب أي كلمة زي "رنين" أو "كيرشوف" أو "DNA" أو "AUG".</p>
            </div>
          `;return}const d=st(o),r=[];if(c.lessons.forEach(n=>{var u;st(`${n.title} ${n.summary} ${n.notes} ${(n.laws||[]).join(" ")}`).includes(d)&&r.push({kind:"درس / ملاحظة",title:n.title,sub:((u=_(n.subjectId))==null?void 0:u.name)||"",snippet:pt(n.summary||n.notes||"",88),action:()=>{e(),c.tab="subjects",c.selectedSubjectId=n.subjectId,c.selectedLessonId=n.id,$()}})}),c.sources.forEach(n=>{var u;st(`${n.name} ${n.extractedText||""}`).includes(d)&&r.push({kind:"مصدر / ملف",title:n.name,sub:((u=_(n.subjectId))==null?void 0:u.name)||"",snippet:pt(n.extractedText||vt(n.size),88),action:()=>{e(),zt(n)}})}),c.flashcards.forEach(n=>{var u;st(`${n.front} ${n.back}`).includes(d)&&r.push({kind:"فلاش كارد",title:n.front,sub:((u=_(n.subjectId))==null?void 0:u.name)||"",snippet:pt(n.back,88),action:()=>{e(),c.tab="study",c.studySubTab="flashcards",$()}})}),c.questions.forEach(n=>{var u;st(`${n.prompt} ${n.correctAnswer} ${n.explanation}`).includes(d)&&r.push({kind:"سؤال",title:n.prompt,sub:((u=_(n.subjectId))==null?void 0:u.name)||"",snippet:`الإجابة: ${n.correctAnswer}`,action:()=>{e(),c.tab="study",c.studySubTab="quiz",$()}})}),!r.length){s.innerHTML='<div class="empty-state"><strong>مفيش نتائج مطابقة</strong><p>جرّب كلمة تانية أو أقصر.</p></div>';return}s.innerHTML=r.slice(0,30).map((n,i)=>`
              <button type="button" class="surface-elev" data-hit="${i}" style="text-align:right;display:flex;flex-direction:column;gap:5px;width:100%;">
                <div class="row-between">
                  <span class="tag accent">${f(n.kind)}</span>
                  <span class="text-xs text-muted">${f(n.sub)}</span>
                </div>
                <strong style="font-size:13.5px;">${f(n.title)}</strong>
                <span class="text-xs text-secondary">${f(n.snippet)}</span>
              </button>
            `).join(""),s.querySelectorAll("[data-hit]").forEach(n=>{n.addEventListener("click",()=>r[Number(n.dataset.hit)].action())})};a.addEventListener("input",l),l(),setTimeout(()=>a.focus(),60)}})}function zt(t){const e=(t.mimeType||"").startsWith("image/"),a=(t.mimeType||"").includes("pdf")||(t.name||"").toLowerCase().endsWith(".pdf"),s=t.blob?Et(t.blob):"";let l="";e&&s?l=`<img src="${s}" alt="${f(t.name)}" style="width:100%;border-radius:14px;border:1px solid var(--border-subtle);" />`:a&&s?l=`
      <div class="surface-elev text-sm text-secondary">لو معاينة الـ PDF مش ظاهرة على متصفح موبايلك، اضغط زر التحميل بالأعلى لفتحه مباشرة.</div>
      <iframe src="${s}" title="${f(t.name)}" style="width:100%;height:70dvh;border:1px solid var(--border-subtle);border-radius:14px;background:#fff;"></iframe>
    `:t.extractedText?l=`<pre class="surface-elev pre-wrap" style="font-family:inherit;font-size:13.5px;line-height:1.75;overflow-x:auto;">${f(t.extractedText)}</pre>`:l=`<div class="empty-state"><strong>ملف محفوظ أوفلاين (${vt(t.size)})</strong><p>اضغط على تحميل لفتح الملف على جهازك.</p></div>`,rt({title:t.name,subtitle:`${vt(t.size)} • محفوظ محلياً`,headerRight:s?`<a class="icon-btn accent" href="${s}" download="${f(t.name)}" aria-label="تحميل الملف">${p.download(18)}</a>`:"",html:l})}function Zt(){const t=c.deferredInstallPrompt?`<button type="button" class="btn btn-primary btn-block" id="set-install-pwa">${p.download(18)} تثبيت «أبو الخوارق» على الموبايل</button>`:'<div class="surface-elev text-xs text-secondary">لتثبيت التطبيق على موبايلك: من قائمة المتصفح اضغط <strong>Add to Home screen</strong> (إضافة للشاشة الرئيسية) وهيفتح شاشة كاملة أوفلاين.</div>';tt({title:"الإعدادات والنسخ الاحتياطي",html:`
      ${t}
      <div class="divider"></div>
      <div class="row-between">
        <div>
          <strong style="font-size:13.5px;">أصوات التنبيه الهادئة</strong>
          <div class="text-xs text-muted">صوت لطيف عند إنهاء بومودورو أو الإجابة</div>
        </div>
        <button type="button" class="btn btn-sm ${c.settings.soundEnabled?"btn-success":"btn-secondary"}" id="set-sound-toggle">
          ${c.settings.soundEnabled?"مفعّل":"مغلق"}
        </button>
      </div>
      <div class="field">
        <label for="set-daily-goal">هدف المذاكرة اليومي (دقيقة)</label>
        <input id="set-daily-goal" class="input tnum" type="number" min="15" max="600" step="5" value="${c.settings.dailyGoalMins}" />
      </div>
      <div class="divider"></div>
      <div class="field">
        <label>النسخ الاحتياطي الكامل (بالمرفقات والصوتيات)</label>
        <div class="grid-2">
          <button type="button" class="btn btn-secondary" id="set-export-btn">${p.download(16)} تصدير ملف</button>
          <button type="button" class="btn btn-secondary" id="set-import-btn">${p.upload(16)} استيراد ملف</button>
        </div>
        <input id="set-import-file" type="file" accept=".json,application/json" class="hide" />
      </div>
      <div class="divider"></div>
      <button type="button" class="btn btn-primary btn-block" id="set-save-btn">حفظ الإعدادات</button>
      <button type="button" class="btn btn-danger btn-block btn-sm" id="set-reset-btn">إعادة ضبط البيانات التجريبية</button>
      <div class="text-xs text-muted" style="text-align:center;margin-top:4px;">
        أبو الخوارق v1.0 • خصوصية 100% — كل بياناتك محفوظة محلياً على جهازك فقط.
      </div>
    `,onMount(e,a){var d,r,n,i,u;let s=!!c.settings.soundEnabled;const l=e.querySelector("#set-sound-toggle");l==null||l.addEventListener("click",()=>{s=!s,l.textContent=s?"مفعّل":"مغلق",l.className=`btn btn-sm ${s?"btn-success":"btn-secondary"}`}),(d=e.querySelector("#set-install-pwa"))==null||d.addEventListener("click",async()=>{c.deferredInstallPrompt&&(c.deferredInstallPrompt.prompt(),await c.deferredInstallPrompt.userChoice,c.deferredInstallPrompt=null,a())}),(r=e.querySelector("#set-save-btn"))==null||r.addEventListener("click",async()=>{const b=Math.max(15,Math.min(600,Number(e.querySelector("#set-daily-goal").value)||60));await y.setSetting("dailyGoalMins",b),await y.setSetting("soundEnabled",s),await j(),x("تم حفظ الإعدادات","ok"),a(),$()}),(n=e.querySelector("#set-export-btn"))==null||n.addEventListener("click",async()=>{try{x("جارٍ تجهيز النسخة الاحتياطية...");const b=await Pt(),m=new Blob([JSON.stringify(b)],{type:"application/json"}),w=URL.createObjectURL(m),k=document.createElement("a");k.href=w,k.download=`abu-elkhawareq-backup-${new Date().toISOString().slice(0,10)}.json`,document.body.appendChild(k),k.click(),k.remove(),setTimeout(()=>URL.revokeObjectURL(w),1e3),x("تم تصدير النسخة الاحتياطية بنجاح","ok")}catch{x("حدث خطأ أثناء التصدير","error")}});const o=e.querySelector("#set-import-file");(i=e.querySelector("#set-import-btn"))==null||i.addEventListener("click",()=>o==null?void 0:o.click()),o==null||o.addEventListener("change",async()=>{var m;const b=(m=o.files)==null?void 0:m[0];if(b)try{const w=await b.text(),k=JSON.parse(w);await Ft(k),await j(),c.selectedSubjectId=null,c.selectedLessonId=null,x("تم استعادة النسخة الاحتياطية كاملة","ok"),a(),$()}catch{x("الملف غير صالح أو تالف","error")}}),(u=e.querySelector("#set-reset-btn"))==null||u.addEventListener("click",async()=>{if(!confirm("متأكد؟ هيتم استبدال كل البيانات الحالية بالبيانات التجريبية من جديد."))return;const b=["subjects","lessons","sources","voiceNotes","flashcards","questions","mistakes","examHistory","studySessions","studyPlan","settings"];for(const m of b)await y.clear(m);await Rt(),await j(),c.selectedSubjectId=null,c.selectedLessonId=null,x("تمت إعادة التهيئة","ok"),a(),$()})}})}const Lt=["#6B9BF2","#5CB890","#D9A452","#E06C6C","#56B6C2","#8FA4B8"];let Q=null,Z=null,ut=0;function bt(){Q&&Q.state==="recording"&&Q.stop(),Z&&(clearInterval(Z),Z=null)}function Jt(t){if(c.selectedLessonId){const e=et(c.selectedLessonId);if(e)return ee(t,e);c.selectedLessonId=null}if(c.selectedSubjectId){const e=_(c.selectedSubjectId);if(e)return te(t,e);c.selectedSubjectId=null}return Yt(t)}function Yt(t){var e,a;t.innerHTML=`
    <div class="row-between">
      <div>
        <h1 style="font-size:19px;font-weight:800;">المواد والمصادر</h1>
        <p class="text-xs text-muted">كل دروسك وملفاتك وصوتياتك محفوظة أوفلاين</p>
      </div>
      <button type="button" class="btn btn-primary btn-sm" id="add-subject-btn">${p.plus(16)} مادة جديدة</button>
    </div>

    ${c.subjects.length?`<div class="list-stack">
            ${c.subjects.map(s=>{const l=c.lessons.filter(i=>i.subjectId===s.id),o=c.sources.filter(i=>i.subjectId===s.id).length,d=c.flashcards.filter(i=>i.subjectId===s.id).length,r=wt(s.id,c),n=J(s.examDate);return`
                  <button type="button" class="subject-card" data-subj-open="${s.id}">
                    <div class="subject-top">
                      <div class="subject-dot" style="background:${f(s.color||"#6B9BF2")};height:44px;"></div>
                      <div class="subject-info">
                        <div class="subject-name">${f(s.name)}</div>
                        ${s.description?`<div class="text-xs text-secondary">${f(s.description)}</div>`:""}
                        <div class="subject-meta">
                          <span>${l.length} دروس</span>
                          <span>•</span>
                          <span>${o} ملف</span>
                          <span>•</span>
                          <span>${d} بطاقة</span>
                          ${s.examDate?`<span>•</span><span class="tag ${n!==null&&n<=3?"danger":"accent"}">${yt(n)}</span>`:""}
                        </div>
                      </div>
                      <div class="subject-pct">${r}%</div>
                    </div>
                    <div class="progress-track">
                      <div class="progress-fill ${r>=75?"ok":r>=45?"":"warn"}" style="width:${r}%"></div>
                    </div>
                  </button>
                `}).join("")}
          </div>`:`<div class="empty-state">
             ${p.book(28)}
             <strong>لسه مفيش مواد مضافة</strong>
             <p>ابدأ بإضافة موادك الدراسية وحدد مواعيد الامتحانات.</p>
             <button type="button" class="btn btn-primary btn-sm" id="add-subject-empty">${p.plus(16)} إضافة أول مادة</button>
           </div>`}
  `,(e=t.querySelector("#add-subject-btn"))==null||e.addEventListener("click",()=>$t()),(a=t.querySelector("#add-subject-empty"))==null||a.addEventListener("click",()=>$t()),t.querySelectorAll("[data-subj-open]").forEach(s=>{s.addEventListener("click",()=>{c.selectedSubjectId=s.dataset.subjOpen,c.selectedLessonId=null,$()})})}function te(t,e){var d,r,n,i,u;const a=c.lessons.filter(b=>b.subjectId===e.id),s=wt(e.id,c),l=J(e.examDate),o=a.filter(b=>b.isWeak).length;t.innerHTML=`
    <div class="back-bar">
      <button type="button" class="back-btn" id="subj-back-btn">${p.chevronRight(18)} كل المواد</button>
      <div class="row">
        <button type="button" class="icon-btn" id="subj-edit-btn" aria-label="تعديل المادة">${p.edit(17)}</button>
        <button type="button" class="icon-btn" id="subj-del-btn" aria-label="حذف المادة" style="color:var(--danger);">${p.trash(17)}</button>
      </div>
    </div>

    <section class="surface" style="display:flex;flex-direction:column;gap:12px;">
      <div class="row-between" style="align-items:flex-start;">
        <div>
          <h1 style="font-size:20px;font-weight:800;">${f(e.name)}</h1>
          ${e.description?`<p class="text-xs text-secondary">${f(e.description)}</p>`:""}
        </div>
        <div class="subject-pct" style="font-size:22px;">${s}%</div>
      </div>
      <div class="progress-track">
        <div class="progress-fill ${s>=75?"ok":s>=45?"":"warn"}" style="width:${s}%"></div>
      </div>
      <div class="row" style="flex-wrap:wrap;">
        <span class="tag accent">${p.calendar(12)} ${yt(l)}</span>
        <span class="tag">${a.length} دروس</span>
        ${o?`<span class="tag danger">${o} نقاط ضعف</span>`:""}
      </div>
      <div class="grid-2">
        <button type="button" class="btn btn-secondary btn-sm" id="subj-cram-btn">${p.zap(15)} ليلة الامتحان</button>
        <button type="button" class="btn btn-primary btn-sm" id="subj-add-lesson">${p.plus(15)} درس جديد</button>
      </div>
    </section>

    <section>
      <div class="section-head">
        <h2 class="section-title">الدروس والملخصات</h2>
      </div>
      ${a.length?`<div class="list-stack">
              ${a.map(b=>{const m=mt(b,c),w=c.sources.filter(I=>I.lessonId===b.id).length,k=c.voiceNotes.filter(I=>I.lessonId===b.id).length;return`
                    <div class="lesson-row" style="padding:12px;">
                      <button type="button" class="lesson-check ${b.completed?"done":""}" data-toggle-done="${b.id}" aria-label="تحديد كمكتمل">
                        ${p.check(14)}
                      </button>
                      <button type="button" class="lesson-body" data-open-les="${b.id}" style="text-align:right;">
                        <div class="lesson-title">${f(b.title)}</div>
                        <div class="lesson-sub">
                          <span class="tnum fw-700" style="color:${m>=75?"var(--success)":m>=45?"var(--accent)":"var(--warning)"};">${m}% إتقان</span>
                          ${b.isWeak?'<span class="tag danger">نقطة ضعف</span>':""}
                          ${b.isImportant?'<span class="tag warn">مهم</span>':""}
                          ${w?`<span>• ${w} ملف</span>`:""}
                          ${k?`<span>• ${k} صوت</span>`:""}
                        </div>
                      </button>
                      <button type="button" class="icon-btn" style="width:34px;height:34px;" data-open-les="${b.id}" aria-label="فتح الدرس">${p.chevronLeft(16)}</button>
                    </div>
                  `}).join("")}
            </div>`:`<div class="empty-state">
               <strong>لسه مفيش دروس في المادة دي</strong>
               <p>أضف أول درس وابدأ ترفع ملفاتك وملاحظاتك وتسجيلات فاينمان.</p>
             </div>`}
    </section>
  `,(d=t.querySelector("#subj-back-btn"))==null||d.addEventListener("click",()=>{c.selectedSubjectId=null,$()}),(r=t.querySelector("#subj-edit-btn"))==null||r.addEventListener("click",()=>$t(e)),(n=t.querySelector("#subj-del-btn"))==null||n.addEventListener("click",async()=>{confirm(`حذف مادة "${e.name}" بكل دروسها وملفاتها وأسئلتها؟`)&&(await y.deleteBySubject(e.id),await j(),c.selectedSubjectId=null,x("تم حذف المادة"),$())}),(i=t.querySelector("#subj-cram-btn"))==null||i.addEventListener("click",()=>xt(e.id)),(u=t.querySelector("#subj-add-lesson"))==null||u.addEventListener("click",()=>Ct(e.id)),t.querySelectorAll("[data-toggle-done]").forEach(b=>{b.addEventListener("click",async m=>{m.stopPropagation();const w=et(b.dataset.toggleDone);w&&(await y.put("lessons",{...w,completed:!w.completed}),await j(),$())})}),t.querySelectorAll("[data-open-les]").forEach(b=>{b.addEventListener("click",()=>{c.selectedLessonId=b.dataset.openLes,$()})})}function ee(t,e){var k,I,L,D,B,z,E,v,q,T,H,G;const a=_(e.subjectId),s=mt(e,c),l=c.sources.filter(g=>g.lessonId===e.id),o=c.voiceNotes.filter(g=>g.lessonId===e.id),d=c.flashcards.filter(g=>g.lessonId===e.id),r=c.questions.filter(g=>g.lessonId===e.id),n=Array.isArray(e.laws)?e.laws:[];t.innerHTML=`
    <div class="back-bar">
      <button type="button" class="back-btn" id="les-back-btn">${p.chevronRight(18)} ${f((a==null?void 0:a.name)||"رجوع")}</button>
      <div class="row">
        <button type="button" class="icon-btn" id="les-edit-btn" aria-label="تعديل الدرس">${p.edit(17)}</button>
        <button type="button" class="icon-btn" id="les-del-btn" aria-label="حذف الدرس" style="color:var(--danger);">${p.trash(17)}</button>
      </div>
    </div>

    <section class="surface" style="display:flex;flex-direction:column;gap:12px;">
      <div class="row-between" style="align-items:flex-start;">
        <div style="flex:1;">
          <h1 style="font-size:18.5px;font-weight:800;line-height:1.3;">${f(e.title)}</h1>
          ${e.summary?`<p class="text-xs text-secondary" style="margin-top:4px;">${f(e.summary)}</p>`:""}
        </div>
        <div class="subject-pct" style="font-size:20px;">${s}%</div>
      </div>
      <div class="progress-track">
        <div class="progress-fill ${s>=75?"ok":s>=45?"":"warn"}" style="width:${s}%"></div>
      </div>
      <div class="row" style="flex-wrap:wrap;">
        <button type="button" class="chip ${e.completed?"active":""}" id="les-toggle-complete">${p.check(13)} ${e.completed?"مكتمل":"تحديد كمكتمل"}</button>
        <button type="button" class="chip ${e.isWeak?"active":""}" id="les-toggle-weak" style="${e.isWeak?"color:var(--danger);border-color:rgba(224,108,108,.4);background:var(--danger-soft);":""}">${p.alert(13)} نقطة ضعف</button>
        <button type="button" class="chip ${e.isImportant?"active":""}" id="les-toggle-imp" style="${e.isImportant?"color:var(--warning);border-color:rgba(217,164,82,.4);background:var(--warning-soft);":""}">${p.star(13)} مهم للامتحان</button>
      </div>
      <div class="grid-2">
        <button type="button" class="btn btn-secondary btn-sm" id="les-play-fc">${p.layers(15)} بطاقات (${d.length})</button>
        <button type="button" class="btn btn-secondary btn-sm" id="les-play-quiz">${p.help(15)} اختبر نفسك (${r.length})</button>
      </div>
    </section>

    <!-- Grounded Notes -->
    <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
      <div class="row-between">
        <h2 class="section-title">${p.file(16)} الملاحظات والملخص (مبني على مصادرك)</h2>
        <button type="button" class="btn btn-ghost btn-sm" id="les-extract-btn" style="color:var(--accent);">${p.sparkles(14)} استخراج بطاقات</button>
      </div>
      <textarea id="les-notes-area" class="textarea" rows="6" placeholder="اكتب ملخصك مع رقم الصفحة (مثلاً: مرجع الكتاب ص ١٤) — كل تعريف بصيغة 'المصطلح: التعريف' أو قانون فيه '=' تقدر تستخرج منه بطاقات فوراً أوفلاين!">${f(e.notes||"")}</textarea>
      <button type="button" class="btn btn-primary btn-sm" id="les-save-notes">حفظ الملاحظات</button>
    </section>

    <!-- Key Laws / Formulas -->
    <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
      <div class="row-between">
        <h2 class="section-title">${p.formula(16)} القوانين والنقاط المهمة</h2>
        <span class="tag accent">تظهر في ليلة الامتحان</span>
      </div>
      <div class="list-stack" id="les-laws-list">
        ${n.length?n.map((g,A)=>`
                  <div class="law-item">
                    <span class="law-formula" dir="${Dt(g)}" style="flex:1;">${f(g)}</span>
                    <button type="button" class="btn-ghost" data-del-law="${A}" aria-label="حذف القانون" style="padding:4px;color:var(--text-muted);">${p.x(15)}</button>
                  </div>
                `).join(""):'<p class="text-xs text-muted">أضف أهم القوانين أو التعاريف هنا عشان تظهرلك بضغطة واحدة ليلة الامتحان.</p>'}
      </div>
      <div class="row">
        <input id="les-new-law" class="input" type="text" placeholder="مثال: V = I × R أو قانون مهم..." style="flex:1;" />
        <button type="button" class="btn btn-secondary btn-sm" id="les-add-law" aria-label="إضافة قانون" style="min-height:44px;">${p.plus(16)}</button>
      </div>
    </section>

    <!-- Source Files (PDF, Images, Text) -->
    <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
      <div class="row-between">
        <h2 class="section-title">${p.upload(16)} المصادر والملفات (${l.length})</h2>
        <button type="button" class="btn btn-secondary btn-sm" id="les-upload-btn">${p.plus(15)} إرفاق ملف</button>
        <input id="les-file-input" type="file" accept=".pdf,image/*,.txt,.md,text/plain" class="hide" multiple />
      </div>
      ${l.length?`<div class="list-stack">
              ${l.map(g=>`
                    <div class="source-item">
                      <div class="source-icon">${(g.mimeType||"").startsWith("image/")?p.image(17):p.file(17)}</div>
                      <button type="button" class="source-info" data-view-src="${g.id}" style="text-align:right;">
                        <div class="source-name">${f(g.name)}</div>
                        <div class="source-meta">${vt(g.size)} • محفوظ محلياً</div>
                      </button>
                      <button type="button" class="icon-btn" style="width:34px;height:34px;" data-view-src="${g.id}" aria-label="عرض">${p.eye(15)}</button>
                      <button type="button" class="icon-btn" style="width:34px;height:34px;color:var(--danger);" data-del-src="${g.id}" aria-label="حذف">${p.trash(15)}</button>
                    </div>
                  `).join("")}
            </div>`:'<p class="text-xs text-muted">ارفع ملفات PDF أو صور السبورة/الملزمة أو ملفات نصية وتُحفظ على موبايلك أوفلاين.</p>'}
    </section>

    <!-- Feynman Technique Voice Notes -->
    <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
      <div class="row-between">
        <h2 class="section-title">${p.mic(16)} تقنية فاينمان (اشرح بصوتك)</h2>
        <span class="tag ok">${o.length} تسجيل</span>
      </div>
      <p class="text-xs text-muted">اشرح فكرة الدرس ببساطة بصوتك في ٣٠ ثانية — لو عرفت تشرحها، تبقى فهمتها ١٠٠%.</p>
      <div class="voice-recorder">
        <div>
          <strong id="rec-status" style="font-size:13px;">اضغط للتسجيل الصوتي</strong>
          <div id="rec-timer" class="text-xs text-muted tnum">00:00</div>
        </div>
        <button type="button" class="rec-btn" id="les-rec-btn" aria-label="بدء أو إيقاف التسجيل">${p.mic(20)}</button>
      </div>
      ${o.length?`<div class="list-stack">
              ${o.map(g=>{const A=g.blob?Et(g.blob):"";return`
                    <div class="voice-item">
                      <div class="row-between">
                        <strong style="font-size:12.5px;">${f(g.title||"شرح فاينمان")}</strong>
                        <div class="row">
                          <span class="text-xs text-muted tnum">${Y(g.durationSec||0)}</span>
                          <button type="button" class="btn-ghost" data-del-voice="${g.id}" style="padding:4px;color:var(--danger);">${p.trash(14)}</button>
                        </div>
                      </div>
                      ${A?`<audio controls preload="metadata" src="${A}"></audio>`:'<span class="text-xs text-muted">تعذر قراءة الملف الصوتي</span>'}
                    </div>
                  `}).join("")}
            </div>`:""}
    </section>
  `,(k=t.querySelector("#les-back-btn"))==null||k.addEventListener("click",()=>{bt(),c.selectedLessonId=null,$()}),(I=t.querySelector("#les-edit-btn"))==null||I.addEventListener("click",()=>Ct(e.subjectId,e)),(L=t.querySelector("#les-del-btn"))==null||L.addEventListener("click",async()=>{confirm(`حذف درس "${e.title}" وكل مرفقاته؟`)&&(bt(),await y.deleteByLesson(e.id),await j(),c.selectedLessonId=null,x("تم حذف الدرس"),$())});const i=async g=>{await y.put("lessons",{...e,[g]:!e[g]}),await j(),$()};(D=t.querySelector("#les-toggle-complete"))==null||D.addEventListener("click",()=>i("completed")),(B=t.querySelector("#les-toggle-weak"))==null||B.addEventListener("click",()=>i("isWeak")),(z=t.querySelector("#les-toggle-imp"))==null||z.addEventListener("click",()=>i("isImportant")),(E=t.querySelector("#les-play-fc"))==null||E.addEventListener("click",()=>{if(!d.length){x('لسه مفيش بطاقات للدرس ده — جرب زر "استخراج بطاقات"!');return}ct(d)}),(v=t.querySelector("#les-play-quiz"))==null||v.addEventListener("click",()=>{if(!r.length){x("لسه مفيش أسئلة للدرس ده — أضفها من تبويب المذاكرة.");return}at(r,{mode:"quiz",title:`اختبار: ${e.title}`})}),(q=t.querySelector("#les-save-notes"))==null||q.addEventListener("click",async()=>{const g=t.querySelector("#les-notes-area").value;await y.put("lessons",{...e,notes:g}),await j(),x("تم حفظ الملاحظات أوفلاين","ok"),$()}),(T=t.querySelector("#les-extract-btn"))==null||T.addEventListener("click",async()=>{const g=t.querySelector("#les-notes-area").value,A=l.map(R=>R.extractedText||"").join(`
`),M=Vt(`${g}
${A}`);if(!M.cards.length&&!M.laws.length){x('اكتب سطور فيها "المصطلح: التعريف" أو معادلات فيها "=" لاستخراج البطاقات تلقائياً');return}tt({title:"استخراج تلقائي أوفلاين",html:`
        <p class="text-xs text-secondary">تم اكتشاف ${M.cards.length} بطاقة مقترحة و ${M.laws.length} قانون من ملاحظاتك وملفاتك النصية.</p>
        <div class="list-stack" style="max-height:46dvh;overflow-y:auto;">
          ${M.cards.map((R,C)=>`
              <label class="surface-elev" style="display:flex;gap:10px;align-items:flex-start;cursor:pointer;">
                <input type="checkbox" checked data-ext-card="${C}" style="margin-top:4px;accent-color:var(--accent);" />
                <div style="font-size:12.5px;">
                  <strong>${f(R.front)}</strong>
                  <div class="text-secondary">${f(R.back)}</div>
                </div>
              </label>
            `).join("")}
        </div>
        <button type="button" class="btn btn-primary btn-block" id="ext-save-btn">إضافة البطاقات المحددة للدرس</button>
      `,onMount(R,C){var X;(X=R.querySelector("#ext-save-btn"))==null||X.addEventListener("click",async()=>{const N=[...R.querySelectorAll("[data-ext-card]:checked")].map(V=>M.cards[Number(V.dataset.extCard)]),U=Date.now(),O=N.map(V=>({id:P("fc"),subjectId:e.subjectId,lessonId:e.id,front:V.front,back:V.back,easeFactor:2.5,intervalDays:0,repetitions:0,lastRating:null,nextReviewAt:U,createdAt:U}));if(await y.putMany("flashcards",O),M.laws.length){const V=Array.from(new Set([...e.laws||[],...M.laws]));await y.put("lessons",{...e,laws:V})}await j(),x(`تمت إضافة ${O.length} بطاقة جاهزة للمراجعة`,"ok"),C(),$()})}})}),(H=t.querySelector("#les-add-law"))==null||H.addEventListener("click",async()=>{const A=t.querySelector("#les-new-law").value.trim();A&&(await y.put("lessons",{...e,laws:[...n,A]}),await j(),x("تمت إضافة القانون لليلة الامتحان","ok"),$())}),t.querySelectorAll("[data-del-law]").forEach(g=>{g.addEventListener("click",async()=>{const A=Number(g.dataset.delLaw),M=n.filter((R,C)=>C!==A);await y.put("lessons",{...e,laws:M}),await j(),$()})});const u=t.querySelector("#les-file-input");(G=t.querySelector("#les-upload-btn"))==null||G.addEventListener("click",()=>u==null?void 0:u.click()),u==null||u.addEventListener("change",async()=>{const g=Array.from(u.files||[]);if(g.length){for(const A of g){let M="";if((A.type||"").startsWith("text/")||/\.(txt|md)$/i.test(A.name))try{M=await A.text()}catch{M=""}await y.put("sources",{id:P("src"),subjectId:e.subjectId,lessonId:e.id,name:A.name,mimeType:A.type||"application/octet-stream",size:A.size,blob:A,extractedText:M,createdAt:Date.now()})}await j(),x(`تم حفظ ${g.length} ملف أوفلاين`,"ok"),$()}}),t.querySelectorAll("[data-view-src]").forEach(g=>{g.addEventListener("click",()=>{const A=l.find(M=>M.id===g.dataset.viewSrc);A&&zt(A)})}),t.querySelectorAll("[data-del-src]").forEach(g=>{g.addEventListener("click",async()=>{confirm("حذف الملف من التطبيق؟")&&(await y.delete("sources",g.dataset.delSrc),await j(),$())})});const b=t.querySelector("#les-rec-btn"),m=t.querySelector("#rec-status"),w=t.querySelector("#rec-timer");b==null||b.addEventListener("click",async()=>{var g;if(Q&&Q.state==="recording"){bt();return}if(!((g=navigator.mediaDevices)!=null&&g.getUserMedia)||typeof MediaRecorder>"u"){x("التسجيل الصوتي غير مدعوم على المتصفح ده","error");return}try{const A=await navigator.mediaDevices.getUserMedia({audio:!0}),M=[],R=new MediaRecorder(A);Q=R,ut=0,R.ondataavailable=C=>{C.data&&C.data.size>0&&M.push(C.data)},R.onstop=async()=>{A.getTracks().forEach(X=>X.stop()),Z&&(clearInterval(Z),Z=null);const C=new Blob(M,{type:R.mimeType||"audio/webm"});C.size>0&&(await y.put("voiceNotes",{id:P("vc"),subjectId:e.subjectId,lessonId:e.id,title:`شرح فاينمان #${o.length+1}`,durationSec:ut,mimeType:C.type,blob:C,createdAt:Date.now()}),await j(),x("تم حفظ تسجيل فاينمان أوفلاين","ok")),Q=null,$()},R.start(),b.classList.add("recording"),b.innerHTML=p.stop(18),m.textContent="جارٍ التسجيل... اضغط للإيقاف",Z=setInterval(()=>{ut++,w.textContent=Y(ut)},1e3)}catch{x("اسمح بالوصول للميكروفون عشان تسجل شرحك","error")}}),t.querySelectorAll("[data-del-voice]").forEach(g=>{g.addEventListener("click",async()=>{confirm("حذف التسجيل الصوتي؟")&&(await y.delete("voiceNotes",g.dataset.delVoice),await j(),$())})})}function $t(t=null){let e=(t==null?void 0:t.color)||Lt[0];tt({title:t?"تعديل المادة":"إضافة مادة جديدة",html:`
      <div class="field">
        <label for="sf-name">اسم المادة</label>
        <input id="sf-name" class="input" type="text" placeholder="مثال: الفيزياء، التفاضل، التشريح..." value="${f((t==null?void 0:t.name)||"")}" />
      </div>
      <div class="field">
        <label for="sf-desc">وصف مختصر (اختياري)</label>
        <input id="sf-desc" class="input" type="text" placeholder="مثال: الباب الأول والثاني" value="${f((t==null?void 0:t.description)||"")}" />
      </div>
      <div class="grid-2">
        <div class="field">
          <label for="sf-date">تاريخ الامتحان</label>
          <input id="sf-date" class="input" type="date" value="${f((t==null?void 0:t.examDate)||"")}" />
        </div>
        <div class="field">
          <label for="sf-mins">دقائق يومياً</label>
          <input id="sf-mins" class="input tnum" type="number" min="15" max="300" value="${(t==null?void 0:t.dailyTargetMins)||45}" />
        </div>
      </div>
      <div class="field">
        <label>لون المادة</label>
        <div class="color-swatches">
          ${Lt.map(a=>`<button type="button" class="swatch ${a===e?"active":""}" data-color="${a}" style="background:${a};" aria-label="${a}"></button>`).join("")}
        </div>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="sf-save">${t?"حفظ التعديلات":"إضافة المادة"}</button>
    `,onMount(a,s){var l;a.querySelectorAll("[data-color]").forEach(o=>{o.addEventListener("click",()=>{e=o.dataset.color,a.querySelectorAll("[data-color]").forEach(d=>d.classList.remove("active")),o.classList.add("active")})}),(l=a.querySelector("#sf-save"))==null||l.addEventListener("click",async()=>{const o=a.querySelector("#sf-name").value.trim();if(!o){x("اكتب اسم المادة الأول","error");return}const d={id:(t==null?void 0:t.id)||P("subj"),name:o,description:a.querySelector("#sf-desc").value.trim(),examDate:a.querySelector("#sf-date").value||"",dailyTargetMins:Number(a.querySelector("#sf-mins").value)||45,color:e,createdAt:(t==null?void 0:t.createdAt)||Date.now()};if(await y.put("subjects",d),d.examDate){const r=await y.getAll("lessons"),n=(await y.getAll("studyPlan")).filter(u=>u.subjectId===d.id);for(const u of n)await y.delete("studyPlan",u.id);const i=ft(d,r);await y.putMany("studyPlan",i)}await j(),x(t?"تم تعديل المادة":"تمت إضافة المادة","ok"),s(),$()})}})}function Ct(t,e=null){tt({title:e?"تعديل الدرس":"إضافة درس جديد",html:`
      <div class="field">
        <label for="lf-title">عنوان الدرس</label>
        <input id="lf-title" class="input" type="text" placeholder="مثال: الحث الكهرومغناطيسي" value="${f((e==null?void 0:e.title)||"")}" />
      </div>
      <div class="field">
        <label for="lf-summary">ملخص في سطر</label>
        <textarea id="lf-summary" class="textarea" rows="3" placeholder="أهم فكرة في الدرس...">${f((e==null?void 0:e.summary)||"")}</textarea>
      </div>
      <button type="button" class="btn btn-primary btn-block" id="lf-save">${e?"حفظ التعديلات":"إضافة الدرس"}</button>
    `,onMount(a,s){var l;(l=a.querySelector("#lf-save"))==null||l.addEventListener("click",async()=>{const o=a.querySelector("#lf-title").value.trim();if(!o){x("اكتب عنوان الدرس","error");return}const d=c.lessons.filter(n=>n.subjectId===t).length,r={id:(e==null?void 0:e.id)||P("les"),subjectId:t,title:o,summary:a.querySelector("#lf-summary").value.trim(),notes:(e==null?void 0:e.notes)||"",laws:(e==null?void 0:e.laws)||[],isImportant:(e==null?void 0:e.isImportant)??!1,isWeak:(e==null?void 0:e.isWeak)??!1,completed:(e==null?void 0:e.completed)??!1,order:(e==null?void 0:e.order)??d+1,createdAt:(e==null?void 0:e.createdAt)||Date.now()};await y.put("lessons",r),await j(),x(e?"تم تحديث الدرس":"تمت إضافة الدرس","ok"),s(),$()})}})}const h={phase:"focus",running:!1,totalSec:1500,remainingSec:1500,subjectId:"",intervalId:null};function se(){const t=document.getElementById("pomo-digits"),e=document.getElementById("pomo-progress-ring"),a=document.getElementById("pomo-phase-lbl");if(t&&(t.textContent=Y(h.remainingSec)),a&&(a.textContent=h.phase==="focus"?"وقت التركيز":"استراحة قصيرة"),e){const l=2*Math.PI*98,o=h.totalSec?h.remainingSec/h.totalSec:0;e.style.strokeDashoffset=String(l*(1-o)),e.style.stroke=h.phase==="focus"?"var(--accent)":"var(--success)"}}function ae(){if(h.running){h.running=!1,h.intervalId&&(clearInterval(h.intervalId),h.intervalId=null),$();return}h.running=!0,h.intervalId=setInterval(async()=>{var t;if(h.remainingSec--,se(),h.remainingSec<=0){if(clearInterval(h.intervalId),h.intervalId=null,h.running=!1,c.settings.soundEnabled&&ot("done"),h.phase==="focus"){const e=Math.max(1,Math.round(h.totalSec/60));await y.put("studySessions",{id:P("ses"),subjectId:h.subjectId||((t=c.subjects[0])==null?void 0:t.id)||"",lessonId:"",durationMins:e,dateKey:F(),type:"pomodoro",createdAt:Date.now()}),await j(),x(`عاش! خلصت جلسة تركيز (${e} دقيقة)`,"ok"),h.phase="break",h.totalSec=(c.settings.breakMins||5)*60,h.remainingSec=h.totalSec}else x("خلصت الاستراحة — جاهز لجولة جديدة؟"),h.phase="focus",h.totalSec=(c.settings.pomodoroMins||25)*60,h.remainingSec=h.totalSec;$()}},1e3),$()}function ne(t){var e,a,s,l;if(!h.subjectId&&c.subjects.length&&(h.subjectId=c.subjects[0].id),!h.running&&h.totalSec===1500&&h.remainingSec===1500){const o=h.phase==="focus"?c.settings.pomodoroMins||25:c.settings.breakMins||5;h.totalSec=o*60,h.remainingSec=o*60}if(t.innerHTML=`
    <div class="row-between">
      <h1 style="font-size:19px;font-weight:800;">التركيز وخطة المذاكرة</h1>
      <span class="tag ok tnum">${kt(c.studySessions).current} أيام Streak</span>
    </div>

    <div class="segmented">
      <button type="button" class="seg-btn ${c.focusSubTab==="pomodoro"?"active":""}" data-ftab="pomodoro">
        ${p.timer(16)} بومودورو
      </button>
      <button type="button" class="seg-btn ${c.focusSubTab==="plan"?"active":""}" data-ftab="plan">
        ${p.calendar(16)} خطة الامتحان
      </button>
    </div>

    ${c.focusSubTab==="pomodoro"?le():oe()}
  `,t.querySelectorAll("[data-ftab]").forEach(o=>{o.addEventListener("click",()=>{c.focusSubTab=o.dataset.ftab,$()})}),c.focusSubTab==="pomodoro"){const o=t.querySelector("#pomo-subj-sel");o==null||o.addEventListener("change",()=>{h.subjectId=o.value}),(e=t.querySelector("#pomo-play-btn"))==null||e.addEventListener("click",ae),(a=t.querySelector("#pomo-reset-btn"))==null||a.addEventListener("click",()=>{h.intervalId&&(clearInterval(h.intervalId),h.intervalId=null),h.running=!1;const d=h.phase==="focus"?c.settings.pomodoroMins||25:c.settings.breakMins||5;h.totalSec=d*60,h.remainingSec=d*60,$()}),(s=t.querySelector("#pomo-switch-phase"))==null||s.addEventListener("click",()=>{h.intervalId&&(clearInterval(h.intervalId),h.intervalId=null),h.running=!1,h.phase=h.phase==="focus"?"break":"focus";const d=h.phase==="focus"?c.settings.pomodoroMins||25:c.settings.breakMins||5;h.totalSec=d*60,h.remainingSec=d*60,$()}),t.querySelectorAll("[data-preset]").forEach(d=>{d.addEventListener("click",async()=>{const r=Number(d.dataset.preset);h.intervalId&&(clearInterval(h.intervalId),h.intervalId=null),h.running=!1,h.phase="focus",h.totalSec=r*60,h.remainingSec=r*60,await y.setSetting("pomodoroMins",r),await j(),$()})}),(l=t.querySelector("#pomo-log-manual"))==null||l.addEventListener("click",async()=>{var d;await y.put("studySessions",{id:P("ses"),subjectId:h.subjectId||((d=c.subjects[0])==null?void 0:d.id)||"",lessonId:"",durationMins:15,dateKey:F(),type:"review",createdAt:Date.now()}),await j(),x("تم تسجيل +15 دقيقة مذاكرة","ok"),$()})}else t.querySelectorAll("[data-regen-plan]").forEach(o=>{o.addEventListener("click",async()=>{const d=_(o.dataset.regenPlan);if(!d)return;if(!d.examDate){x("حدد تاريخ الامتحان للمادة الأول من صفحة تعديل المادة","error");return}const r=c.studyPlan.filter(i=>i.subjectId===d.id);for(const i of r)await y.delete("studyPlan",i.id);const n=ft(d,c.lessons);await y.putMany("studyPlan",n),await j(),x(`تم إنشاء خطة عكسية لـ ${d.name}`,"ok"),$()})}),t.querySelectorAll("[data-plan-toggle]").forEach(o=>{o.addEventListener("click",async()=>{const[d,r]=o.dataset.planToggle.split("|"),n=c.studyPlan.find(m=>m.id===d),i=et(r);if(!n||!i)return;const u=!i.completed;await y.put("lessons",{...i,completed:u});const b=new Set(n.completedLessonIds||[]);u?b.add(r):b.delete(r),await y.put("studyPlan",{...n,completedLessonIds:Array.from(b)}),await j(),$()})})}function le(){const e=2*Math.PI*98,a=h.totalSec?h.remainingSec/h.totalSec:0,s=e*(1-a),l=kt(c.studySessions),o=Math.max(30,...l.last7.map(i=>i.mins)),d=["أحد","إثن","ثلا","أرب","خمي","جمع","سبت"],r=c.studySessions.filter(i=>i.dateKey===F()).reduce((i,u)=>i+(u.durationMins||0),0),n=Math.min(100,Math.round(r/Math.max(1,c.settings.dailyGoalMins)*100));return`
    <section class="surface pomo-wrap">
      <div class="chip-row" style="justify-content:center;">
        ${[15,25,40,50].map(i=>`<button type="button" class="chip ${h.phase==="focus"&&c.settings.pomodoroMins===i?"active":""}" data-preset="${i}">${i} د</button>`).join("")}
      </div>

      <div class="pomo-ring-box">
        <svg width="224" height="224" viewBox="0 0 224 224">
          <circle cx="112" cy="112" r="98" fill="none" stroke="rgba(255,255,255,0.07)" stroke-width="10" />
          <circle id="pomo-progress-ring" cx="112" cy="112" r="98" fill="none"
            stroke="${h.phase==="focus"?"var(--accent)":"var(--success)"}"
            stroke-width="10" stroke-linecap="round" stroke-dasharray="${e}" stroke-dashoffset="${s}"
            style="transition:stroke-dashoffset 450ms linear;" />
        </svg>
        <div class="pomo-time">
          <div class="pomo-digits" id="pomo-digits">${Y(h.remainingSec)}</div>
          <div class="pomo-phase" id="pomo-phase-lbl">${h.phase==="focus"?"وقت التركيز":"استراحة قصيرة"}</div>
        </div>
      </div>

      <div class="field" style="width:100%;">
        <label for="pomo-subj-sel">مرتبط بمادة:</label>
        <select id="pomo-subj-sel" class="select">
          ${c.subjects.length?c.subjects.map(i=>`<option value="${i.id}" ${i.id===h.subjectId?"selected":""}>${f(i.name)}</option>`).join(""):'<option value="">مذاكرة عامة</option>'}
        </select>
      </div>

      <div class="pomo-controls">
        <button type="button" class="icon-btn" id="pomo-reset-btn" aria-label="إعادة ضبط">${p.rotate(18)}</button>
        <button type="button" class="btn btn-primary" id="pomo-play-btn" style="min-width:140px;">
          ${h.running?`${p.pause(18)} إيقاف مؤقت`:`${p.play(18)} ابدأ التركيز`}
        </button>
        <button type="button" class="icon-btn" id="pomo-switch-phase" aria-label="تبديل تركيز / استراحة">${p.moon(18)}</button>
      </div>
    </section>

    <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
      <div class="row-between">
        <h2 class="section-title">${p.target(16)} هدف اليوم</h2>
        <span class="tag accent tnum">${r} / ${c.settings.dailyGoalMins} دقيقة</span>
      </div>
      <div class="progress-track">
        <div class="progress-fill ${n>=100?"ok":""}" style="width:${n}%"></div>
      </div>
      <div class="week-bars">
        ${l.last7.map(i=>{const u=i.mins>0?Math.max(12,Math.round(i.mins/o*58)):5,[b,m,w]=i.dateKey.split("-").map(Number),k=new Date(b,m-1,w).getDay();return`<div class="week-col" title="${i.mins} دقيقة">
              <div class="week-bar ${i.active?"active":""}" style="height:${u}px;"></div>
              <span class="week-day">${d[k]}</span>
            </div>`}).join("")}
      </div>
      <button type="button" class="btn btn-secondary btn-sm" id="pomo-log-manual">${p.plus(14)} تسجيل ١٥ دقيقة يدوياً</button>
    </section>
  `}function oe(){const t=F();return`
    <p class="text-xs text-secondary">
      الخطة العكسية بتقسملك الدروس المتبقية تلقائياً على الأيام الباقية قبل كل امتحان مع حجز أيام للمراجعة الشاملة وليلة الامتحان.
    </p>
    <div class="list-stack">
      ${c.subjects.length?c.subjects.map(e=>{const a=J(e.examDate),s=c.studyPlan.filter(l=>l.subjectId===e.id&&l.dateKey>=t).sort((l,o)=>l.dateKey.localeCompare(o.dateKey)).slice(0,6);return`
                  <section class="surface" style="display:flex;flex-direction:column;gap:10px;">
                    <div class="row-between">
                      <div>
                        <strong style="font-size:15.5px;">${f(e.name)}</strong>
                        <div class="text-xs text-muted">${e.examDate?`${ht(e.examDate)} • ${yt(a)}`:"لم يُحدد موعد الامتحان"}</div>
                      </div>
                      <button type="button" class="btn btn-secondary btn-sm" data-regen-plan="${e.id}">
                        ${p.rotate(14)} إعادة التوزيع
                      </button>
                    </div>
                    ${s.length?`<div class="list-stack" style="gap:7px;">
                            ${s.map(l=>{const o=l.dateKey===t;if(l.isReviewDay)return`
                                    <div class="surface-elev row-between" style="padding:10px 12px;border-color:rgba(107,155,242,.2);">
                                      <span class="text-xs fw-700">${o?"اليوم":ht(l.dateKey)}</span>
                                      <span class="tag accent">يوم مراجعة وليلة امتحان</span>
                                    </div>
                                  `;const d=(l.lessonIds||[]).map(r=>{const n=et(r);return n?`
                                      <button type="button" class="row" data-plan-toggle="${l.id}|${r}" style="width:100%;text-align:right;padding-top:4px;">
                                        <span class="lesson-check ${n.completed?"done":""}" style="width:20px;height:20px;border-radius:6px;">${p.check(12)}</span>
                                        <span style="font-size:13px;${n.completed?"text-decoration:line-through;color:var(--text-muted);":""}">${f(n.title)}</span>
                                      </button>
                                    `:""}).join("");return`
                                  <div class="surface-elev" style="padding:10px 12px;${o?"border-color:rgba(107,155,242,.35);":""}">
                                    <div class="row-between">
                                      <span class="text-xs fw-800" style="color:${o?"var(--accent)":"var(--text-secondary)"};">${o?"اليوم":ht(l.dateKey)}</span>
                                      <span class="text-xs text-muted">${(l.lessonIds||[]).length} درس</span>
                                    </div>
                                    ${d||'<div class="text-xs text-muted" style="margin-top:4px;">مراجعة خفيفة أو حل أسئلة</div>'}
                                  </div>
                                `}).join("")}
                          </div>`:'<div class="text-xs text-muted">اضغط «إعادة التوزيع» لبناء جدول المذاكرة اليومي.</div>'}
                  </section>
                `}).join(""):'<div class="empty-state"><strong>أضف مواد الأول لبناء خطة المذاكرة</strong></div>'}
    </div>
  `}const ce=[{id:"home",label:"الرئيسية",icon:()=>p.home(20)},{id:"subjects",label:"المواد",icon:()=>p.book(20)},{id:"study",label:"المذاكرة",icon:()=>p.layers(20)},{id:"vault",label:"الخزنة",icon:()=>p.shield(20)},{id:"focus",label:"التركيز",icon:()=>p.timer(20)}];function gt(){var a,s;const t=document.getElementById("app-header");if(!t)return;const e=c.isOnline?"":`<span class="tag warn" style="font-size:10px;">${p.wifiOff(11)} أوفلاين</span>`;t.innerHTML=`
    <div class="header-brand">
      <div class="header-logo">
        <img src="./icons/icon-96.png" alt="شعار أبو الخوارق" />
      </div>
      <div class="header-title-wrap">
        <div class="header-title">أبو الخوارق</div>
        <div class="header-sub">${e||"مذاكرة ذكية أوفلاين"}</div>
      </div>
    </div>
    <div class="header-actions">
      <button type="button" class="icon-btn" id="hdr-search-btn" aria-label="بحث فوري">${p.search(18)}</button>
      <button type="button" class="icon-btn" id="hdr-settings-btn" aria-label="الإعدادات والنسخ الاحتياطي">${p.settings(18)}</button>
    </div>
  `,(a=t.querySelector("#hdr-search-btn"))==null||a.addEventListener("click",Qt),(s=t.querySelector("#hdr-settings-btn"))==null||s.addEventListener("click",Zt)}function re(){const t=document.getElementById("app-nav");if(!t)return;const e=c.mistakes.filter(a=>a.status==="active").length;t.innerHTML=ce.map(a=>{const s=c.tab===a.id,l=a.id==="vault"&&e>0,o=l?`<span class="nav-badge" aria-hidden="true">${e}</span>`:"",d=l?`${a.label} (${e} أخطاء نشطة)`:a.label;return`
      <button type="button" class="nav-item ${s?"active":""}" data-nav="${a.id}" aria-label="${d}" aria-current="${s?"page":"false"}">
        ${a.icon()}
        ${o}
        <span>${a.label}</span>
      </button>
    `}).join(""),t.querySelectorAll("[data-nav]").forEach(a=>{a.addEventListener("click",()=>{const s=a.dataset.nav;c.tab!==s&&bt(),s==="subjects"&&c.tab==="subjects"&&(c.selectedLessonId=null,c.selectedSubjectId=null),c.tab=s,St(),window.scrollTo(0,0),document.documentElement.scrollTop=0,document.body.scrollTop=0})})}function St(){Ut(),gt(),re();const t=document.getElementById("app-main");if(t)switch(t.innerHTML="",c.tab){case"home":qt(t);break;case"subjects":Jt(t);break;case"study":Wt(t);break;case"vault":Xt(t);break;case"focus":ne(t);break;default:qt(t)}}c.renderCallback=St;async function ie(){window.addEventListener("beforeinstallprompt",t=>{t.preventDefault(),c.deferredInstallPrompt=t}),window.addEventListener("online",()=>{c.isOnline=!0,gt()}),window.addEventListener("offline",()=>{c.isOnline=!1,gt(),x("إنت الآن أوفلاين — كل بياناتك وأدواتك شغالة عادي")}),"serviceWorker"in navigator&&window.addEventListener("load",()=>{navigator.serviceWorker.register("./sw.js").catch(()=>{})});try{await Rt(),await j(),St()}catch(t){console.error("Boot error:",t);const e=document.getElementById("app-main");e&&(e.innerHTML='<div class="empty-state"><strong>تعذر فتح قاعدة البيانات المحلية</strong><p>تأكد من أن المتصفح يسمح بالتخزين المحلي (IndexedDB) وحاول إعادة التحميل.</p></div>')}}ie();
