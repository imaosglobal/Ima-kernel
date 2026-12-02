#!/usr/bin/env node
import fs from 'node:fs';
const app=fs.readFileSync(new URL('../src/PublicApp.jsx',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../src/PublicApp.css',import.meta.url),'utf8');
const support=fs.readFileSync(new URL('../public/support.html',import.meta.url),'utf8');
const funding=fs.readFileSync(new URL('../public/funding.html',import.meta.url),'utf8');
const required=[
 ['device-language',/detectLanguage\(\)/.test(app)],
 ['chat-tab',/navChat/.test(app)&&/tab==='chat'/.test(app)],
 ['store-tab',/navStore/.test(app)&&/function Store/.test(app)],
 ['community-tab',/navCommunity/.test(app)&&/function Community/.test(app)],
 ['google-auth',/signInWithGoogleCredential/.test(app)],
 ['campaign-id',app.includes('24409551537')],
 ['campaign-logo',/campaign-card/.test(app)&&app.includes('IMA_LOGO')],
 ['support-language-detection',/navigator\.language/.test(support)],
 ['funding-language-detection',/navigator\.language/.test(funding)],
 ['major-design-layer',css.includes('.hero')&&css.includes('.product-grid')&&css.includes('.community-grid')]
];
const failed=required.filter(([,ok])=>!ok).map(([name])=>name);
if(failed.length) throw new Error('Public experience gaps: '+failed.join(', '));
console.log(JSON.stringify({check:'ima-public-experience',passed:true,required:required.map(([name])=>name)},null,2));
