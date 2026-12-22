// Consent-first aggregate measurement sink (Ori, 2026-12-22).
// No persistent identifier, no GA4, no timezone/locale/path. Events are
// counted only after explicit consent, as aggregate counters on device.
import { recordAggregateEvent } from '../consentMeasurement';
function attribution(){try{const q=new URLSearchParams(window.location.search);const fresh={ref:q.get('ref')||'',campaign:q.get('campaign')||q.get('utm_campaign')||'',utm_source:q.get('utm_source')||''};if(fresh.ref||fresh.campaign||fresh.utm_source)sessionStorage.setItem('ima-attribution',JSON.stringify(fresh));return JSON.parse(sessionStorage.getItem('ima-attribution')||'{}')}catch{return{}}}
export function trackImaEvent(name,properties={}){try{recordAggregateEvent(window.localStorage,name,{...attribution(),...properties,language:properties.language||document.documentElement.lang||'unknown'})}catch{/* measurement never breaks her */}}
export function initializeImaAnalytics(){trackImaEvent('ima_visit')}
