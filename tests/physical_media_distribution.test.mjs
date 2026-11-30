import fs from "node:fs";
import assert from "node:assert/strict";

const manifest = JSON.parse(fs.readFileSync("distribution/physical-media/channel-manifest.json","utf8"));
const readme = fs.readFileSync("distribution/physical-media/README.md","utf8");
const press = fs.readFileSync("distribution/physical-media/PRESS_KIT.md","utf8");

assert.equal(manifest.schema, "IMA-PHYSICAL-MEDIA-DISTRIBUTION-1.0");
assert.equal(manifest.canonical_identity, "IMA — אמא");
assert.equal(manifest.canonical_entry, "https://imaosglobal.github.io/Ima-kernel/");
assert.ok(manifest.channels.length >= 5);
assert.ok(manifest.channels.every(c => ["PREPARED","CONNECTED","SUBMITTED","APPROVED/PUBLISHED","DELIVERING","MEASURED","VERIFIED","IMPROVED"].includes(c.state) || c.state === "IDEA"));
assert.match(readme, /IDEA.*PREPARED.*CONNECTED/s);
assert.match(readme, /billboard/i);
assert.match(readme, /press/i);
assert.match(press, /must not be claimed/i);
assert.match(press, /verified global reach/i);

console.log(JSON.stringify({ok:true, channels:manifest.channels.map(c=>({id:c.id,state:c.state}))}, null, 2));
