import potrace from 'potrace'; import fs from 'fs';
const opt={turdSize:12, optTolerance:0.25, alphaMax:1.0, threshold:128, blackOnWhite:true};
const getPath=f=>new Promise((res,rej)=>{const t=new potrace.Potrace(); t.setParameters(opt); t.loadImage(f,e=>{if(e)rej(e); else res(t.getPathTag().match(/ d="([^"]+)"/)[1]);});});
const black=await getPath('black.png'), red=await getPath('red.png');
fs.writeFileSync('paths.json', JSON.stringify({black,red}));
console.log(black.length, red.length);
