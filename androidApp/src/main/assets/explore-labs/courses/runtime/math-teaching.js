(()=>{'use strict';
const query=new URLSearchParams(location.search),style=document.documentElement.style;
for(const [key,css] of [['bg','--bg'],['surface','--surface'],['fg','--ink']]){
 const value=query.get(key);if(/^[0-9a-f]{6}$/i.test(value||''))style.setProperty(css,'#'+value);
}
const fg=query.get('fg');if(/^[0-9a-f]{6}$/i.test(fg||''))for(const key of ['--line','--ink-soft','--muted'])style.setProperty(key,'#'+fg);
})();
