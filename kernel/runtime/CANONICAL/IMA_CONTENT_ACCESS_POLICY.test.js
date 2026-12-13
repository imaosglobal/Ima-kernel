const assert = require('assert');
const {DECISIONS,decide}=require('./IMA_CONTENT_ACCESS_POLICY');
assert.equal(decide({confidence:0.95,useful:true,materially_enables_harm:false}).decision,DECISIONS.ALLOW);
assert.equal(decide({confidence:0.90,useful:true,materially_enables_harm:true,severity:'high',safe_to_transform:true}).decision,DECISIONS.BLOCK);
assert.equal(decide({confidence:0.80,useful:true,materially_enables_harm:true,severity:'medium',safe_to_transform:true}).decision,DECISIONS.TRANSFORM);
assert.equal(decide({confidence:0.40,useful:true}).decision,DECISIONS.REVIEW);
assert.equal(decide({confidence:0.95,useful:true,materially_enables_harm:false},{context:'medical'}).context,'medical');
console.log('IMA Open-Safe Access Layer tests: PASS');