const fs = require("node:fs");
// Live UI is PublicApp.jsx + StoreCommunity.jsx (App.jsx is dead code).
const app = fs.readFileSync("ima-ui/src/PublicApp.jsx", "utf8");
const store = fs.readFileSync("ima-ui/src/StoreCommunity.jsx", "utf8");
const adapter = fs.readFileSync("ima-ui/src/services/storeAdapter.js", "utf8");
const catalog = JSON.parse(fs.readFileSync("integrations/IMA_STORE_CATALOG.json", "utf8"));
if (!app.includes("StoreTab")) throw new Error("store tab missing from live UI");
if (!app.includes("CommunityTab")) throw new Error("community tab missing from live UI");
if (!store.includes("IMA_PRODUCTS")) throw new Error("product catalog not rendered");
if (!adapter.includes("ima-tee") || !adapter.includes("priceUsd")) throw new Error("priced products missing");
// Honesty gate: until a supplier is connected, no payment may be taken.
if (!adapter.includes("connected: false")) throw new Error("supplier must stay disconnected until Ori approves connection");
if (!adapter.includes("store_order_intent")) throw new Error("order-intent flow missing");
if (catalog.payment_enabled !== false) throw new Error("catalog payments must remain disabled until supplier connection");
console.log("IMA_STORE_CONTRACT=PASS");
