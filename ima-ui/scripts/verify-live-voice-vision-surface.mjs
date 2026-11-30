#!/usr/bin/env node
import fs from 'node:fs';

const app=fs.readFileSync(new URL('../src/App.jsx',import.meta.url),'utf8');
const voice=app.includes('SpeechRecognition') && app.includes('SpeechSynthesisUtterance');
const camera=app.includes('getUserMedia') && app.includes('video');
if(!voice) throw new Error('Browser voice input/output surface is missing');
console.log(JSON.stringify({
  check:'ima-live-voice-vision-surface',
  voice_input:voice,
  voice_output:app.includes('speechSynthesis'),
  camera_vision_surface:camera,
  status:camera?'partial':'voice_only'
},null,2));
