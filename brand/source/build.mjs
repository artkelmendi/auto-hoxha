import fs from 'fs'; import {Resvg} from '@resvg/resvg-js';
const {black,red}=JSON.parse(fs.readFileSync('paths.json','utf8'));
const S=0.25;
const scale=d=>d.replace(/-?\d+(\.\d+)?/g,n=>(+(n*S).toFixed(2)).toString());
const B=scale(black), R=scale(red);
// bbox from numbers (approx, includes control points)
const nums=(B+' '+R).match(/-?\d+(\.\d+)?/g).map(Number); const xs=[],ys=[];
// potrace path cmds use absolute coords pairs
for(let i=0;i<nums.length;i+=2){xs.push(nums[i]);ys.push(nums[i+1]);}
const x0=Math.floor(Math.min(...xs)), y0=Math.floor(Math.min(...ys)), x1=Math.ceil(Math.max(...xs)), y1=Math.ceil(Math.max(...ys));
const pad=6, vb=`${x0-pad} ${y0-pad} ${x1-x0+2*pad} ${y1-y0+2*pad}`;
console.log('viewBox', vb);
const svg=(k='#1a1a1a',r='#ac2432')=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" role="img" aria-label="Auto Aksesorë Hoxha"><path fill-rule="evenodd" fill="${k}" d="${B}"/><path fill-rule="evenodd" fill="${r}" d="${R}"/></svg>`;
fs.mkdirSync('out',{recursive:true});
fs.writeFileSync('out/logo.svg', svg());
fs.writeFileSync('out/logo-white.svg', svg('#ffffff','#ffffff'));
fs.writeFileSync('out/logo-on-dark.svg', svg('#ffffff','#d23a48'));
// full-frame render to compare with original
const full=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1080 1080"><rect width="1080" height="1080" fill="#fff"/><path fill-rule="evenodd" fill="#1a1a1a" d="${B}"/><path fill-rule="evenodd" fill="#ac2432" d="${R}"/></svg>`;
fs.writeFileSync('out/render-1080.png', new Resvg(full,{fitTo:{mode:'width',value:1080}}).render().asPng());
console.log('svg bytes', fs.statSync('out/logo.svg').size);
