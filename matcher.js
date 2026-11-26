// Match text read from a nameplate/label against plugin aliases. Fuzzy (edit distance) to tolerate OCR errors.
function norm(s){return s.toUpperCase().replace(/[^A-Z0-9 ]/g,' ').replace(/\s+/g,' ').trim();}
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;const d=[];for(let i=0;i<=m;i++){d[i]=[i];}for(let j=1;j<=n;j++)d[0][j]=j;
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)d[i][j]=Math.min(d[i-1][j]+1,d[i][j-1]+1,d[i-1][j-1]+(a[i-1]===b[j-1]?0:1));return d[m][n];}
function matchModels(text,plugins){
  const toks=norm(text).split(' ').filter(t=>t.length>=2); const out=[];
  for(const p of plugins){ let best=0,hit=null;
    for(const al of p.aliases){ for(const t of toks){
      const d=lev(t,al); const sc=1-d/Math.max(t.length,al.length);
      const sub=(t.includes(al)&&al.length>=3)?0.95:0; const s=Math.max(sc,sub);
      if(s>best){best=s;hit=al+' ← '+t;} } }
    if(best>=0.6) out.push({plugin:p,score:best,hit}); }
  return out.sort((a,b)=>b.score-a.score).slice(0,3);
}
if(typeof module!=='undefined') module.exports={matchModels,norm,lev};
