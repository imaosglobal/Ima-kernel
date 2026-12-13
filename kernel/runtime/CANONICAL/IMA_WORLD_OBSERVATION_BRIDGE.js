"use strict";

/**
 * Canonical world-observation boundary.
 * This module does not silently access cameras, maps, devices or networks.
 * Adapters must be explicitly connected and authorized, then submit observations
 * with provenance and verification metadata.
 */
const state = { adapters:new Map(), observations:[], max:1000 };

function registerAdapter(adapter){
  if(!adapter || !adapter.id) throw new Error("adapter_id_required");
  state.adapters.set(adapter.id,{...adapter,registered_at:new Date().toISOString()});
  return {ok:true,id:adapter.id,status:"REGISTERED"};
}

function listAdapters(){
  return Array.from(state.adapters.values()).map(a=>({
    id:a.id, kind:a.kind||"unknown", status:a.status||"REGISTERED",
    capabilities:a.capabilities||[], authorization:a.authorization||"REQUIRED"
  }));
}

function ingest(observation){
  if(!observation || !observation.source_id) throw new Error("source_id_required");
  const adapter=state.adapters.get(observation.source_id);
  if(!adapter) return {ok:false,reason:"ADAPTER_NOT_REGISTERED",source_id:observation.source_id};
  if(adapter.authorization !== "GRANTED")
    return {ok:false,reason:"AUTHORIZATION_REQUIRED",source_id:observation.source_id};
  if(!observation.provenance) return {ok:false,reason:"PROVENANCE_REQUIRED"};
  if(!observation.evidence_state) return {ok:false,reason:"EVIDENCE_STATE_REQUIRED"};
  const record={
    id:"obs-"+Date.now()+"-"+(state.observations.length+1),
    source_id:observation.source_id,
    kind:observation.kind||adapter.kind,
    observed_at:observation.observed_at||new Date().toISOString(),
    location:observation.location||null,
    payload:observation.payload||null,
    provenance:observation.provenance,
    privacy:observation.privacy||"UNSPECIFIED",
    evidence_state:observation.evidence_state,
    confidence:observation.confidence||"UNSPECIFIED",
    reversible:observation.reversible!==false
  };
  state.observations.push(record);
  if(state.observations.length>state.max) state.observations.shift();
  return {ok:true,record};
}

function status(){
  return {
    canonical:true,
    adapters:listAdapters(),
    observations:state.observations.length,
    learning_rule:"OBSERVE -> VERIFY -> ABSTRACT -> CONNECT -> MEASURE -> TEACH_BACK",
    live_camera_access:"REQUIRES_EXPLICIT_DEVICE_ADAPTER_AND_PERMISSION",
    maps_access:"REQUIRES_AUTHORIZED_MAPS_ADAPTER_AND_CREDENTIALS",
    uncontrolled_access:false
  };
}

module.exports={registerAdapter,listAdapters,ingest,status,state};
