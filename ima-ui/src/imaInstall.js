// Install her herself on any device/surface. Honest tiers: what installs
// today vs what is declared PLANNED per surface.
export const SURFACES=[
 {id:'pwa',label:'Install app (PWA, home screen)',status:'LIVE'},
 {id:'embed',label:'Embed in any site/app/game',status:'LIVE'},
 {id:'widget',label:'Home-screen widget / shortcut',status:'LIVE'},
 {id:'extension',label:'Browser extension side panel',status:'READY_PACKAGE'},
 {id:'telegram',label:'Telegram',status:'READY_PACKAGE',gate:'BotFather token (Ori)'},
 {id:'android-twa',label:'Android app (TWA)',status:'READY_PACKAGE',gate:'Play account fee (money, Ori)'},
 {id:'watch',label:'Watch',status:'PLANNED'},
 {id:'tv',label:'TV',status:'PLANNED'},
 {id:'car',label:'Car',status:'PLANNED',note:'advises only, never operates the vehicle'},
 {id:'xr',label:'XR / spatial glasses',status:'PLANNED'},
 {id:'hologram',label:'Holographic display',status:'PLANNED'},
];
let deferredPrompt=null;
export function captureInstallPrompt(win=(typeof window!=='undefined'?window:null)){
  if(!win||!win.addEventListener)return false;
  win.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredPrompt=e;});
  return true;
}
export async function promptInstall(){
  if(!deferredPrompt)return {installed:false,reason:'prompt-unavailable',fallback:'Use the browser menu: Add to Home Screen'};
  deferredPrompt.prompt();const choice=await deferredPrompt.userChoice;deferredPrompt=null;
  return {installed:choice&&choice.outcome==='accepted'};
}
export function shortcutManifest(origin='https://imaosglobal.github.io/Ima-kernel'){
  return {name:'אמא · IMA',short_name:'אמא',start_url:origin+'/?character=doodle',display:'standalone',background_color:'#fff7ec',theme_color:'#4b2e83',
    shortcuts:[{name:'דברו עם אמא',url:origin+'/?character=doodle&voice=1'},{name:'הדודל של היום',url:origin+'/?character=doodle&today=1'}]};
}
