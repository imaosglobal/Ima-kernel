const engine = require("./runtime/engine");
const sync = require("./runtime/autonomous_sync");
const accessPolicy = require("./runtime/CANONICAL/IMA_CONTENT_ACCESS_POLICY");

function register(app){

  app.get("/health",(req,res)=>{
    res.json({ ok:true, system:"IMA_AUTONOMOUS_SYNC" });
  });

  app.get("/engine",(req,res)=>{
    res.json(engine.status());
  });

  app.get("/access-policy",(req,res)=>{
    res.json({ ok:true, policy:"ima-open-safe-v1", decisions:accessPolicy.DECISIONS, contexts:accessPolicy.CONTENT_CONTEXTS });
  });

  app.post("/access-policy/decide",(req,res)=>{
    res.json(accessPolicy.decide(req.body?.evaluation || {}, req.body?.options || {}));
  });

  app.get("/modules",(req,res)=>{
    res.json(engine.status().modules);
  });

  app.post("/sync/cycle",(req,res)=>{
    res.json(sync.cycle());
  });

}

module.exports = { register };
