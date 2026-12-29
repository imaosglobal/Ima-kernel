import fs from 'node:fs';
const jsx=fs.readFileSync(new URL('../src/ImaAvatar.jsx',import.meta.url),'utf8');
const css=fs.readFileSync(new URL('../src/presence.css',import.meta.url),'utf8');
const canon=fs.readFileSync(new URL('../src/imaCanonicalPresence.js',import.meta.url),'utf8');
const checks=[
 ['caption inside wrap after button', jsx.indexOf('ima-avatar-wrap')<jsx.indexOf('ima-caption-below')],
 ['wrap transform moves unit', /ima-avatar-wrap[^>]*translate\(\$\{placement\.x\}/.test(jsx)],
 ['wrap column shrink-wrap', css.includes('flex-direction:column!important')&&css.includes('width:fit-content!important')],
 ['caption static second row', css.includes('.ima-avatar-wrap>.ima-caption-below{display:block!important')],
 ['bar caption visible', css.includes('[data-avatar-size="bar"]>.ima-live-caption{display:block!important}')],
 ['floating drag moves wrap unit not circle', canon.includes("closest?.('.ima-avatar-wrap')")&&canon.includes('unit.style.translate')&&!canon.includes('el.style.translate = `${nx}px')],
 ['saved float applies to wrap, heals circle offset', canon.includes("el.style.translate = ''")],
 ['zoom scales whole unit not circle alone', /ima-avatar-wrap[^>]*scale\(\$\{placement\.scale\}\)/.test(jsx)&&!jsx.includes('transform: `scale(${placement.scale})`')],
 ['caption counter-scales, anchored under circle', css.includes('scale(calc(1 / var(--ima-scale,1)))')],
];
let fail=0; for(const [n,ok] of checks){console.log(ok?'PASS':'FAIL',n); if(!ok)fail++;}
process.exit(fail?1:0);
