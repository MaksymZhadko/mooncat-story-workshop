/* Non-destructive workbook scenarios. Parse only the operations used by ATLAS.
   Source strings never become executable code, external requests or DOM markup. */
(function(root){
'use strict';
const functions=new Set('ABS AND AVERAGE COUNT COUNTA COUNTIF COUNTIFS IF IFERROR INT ISNUMBER MAX MIN NOT OR ROUNDUP SUM SUMIF SUMIFS'.split(' '));
const fail=reason=>{throw Error(reason)};
function coords(s){
 const match=/^\$?([A-Z]{1,3})\$?([1-9]\d{0,4})$/i.exec(s);
 if(!match)fail('Unsupported cell');
 const col=[...match[1].toUpperCase()].reduce((n,ch)=>n*26+ch.charCodeAt(0)-64,0)-1,row=Number(match[2])-1;
 if(row>=10000||col>=150)fail('Reference exceeds workbook limits');
 return [row,col];
}
const priority=new Map([['=',1],['<>',1],['>',1],['<',1],['<=',1],['>=',1],['&',2],['+',3],['-',3],['*',4],['/',4],['^',5]]);
function parse(formula,source){
 if(typeof formula!=='string'||formula[0]!=='='||formula.length>2000)fail('Unsupported formula');
 const tokens=[],scan=/\s*(?:("(?:[^"]|"")*")|('(?:[^']|'')*')|(\$?[A-Za-z_]+\$?\d*)|(\d+(?:\.\d*)?(?:[Ee][+-]?\d+)?)|(<>|<=|>=|[-+*/^=<>!&(),:]))/gy;
 let pos=1;
 formula=formula.trimEnd();
 while(pos<formula.length){
  scan.lastIndex=pos;const m=scan.exec(formula);if(!m)fail('Invalid spreadsheet expression');
  tokens.push(m[0].trim());pos=scan.lastIndex;
 }
 let i=0;
 const take=t=>tokens[i]===t&&!!(++i);
 const expect=t=>take(t)||fail('Expected '+t);
 function expr(p=1,depth=0){
  if(depth>60)fail('Too deeply nested');
  let t=tokens[i++],node;
  if(!t)fail('Missing value');
  if(t==='('){node=expr(1,depth+1);expect(')')}
  else if(t==='-'||t==='+')node={op:t,args:[0,expr(6,depth+1)]};
  else if(t.startsWith('"'))node={literal:t.slice(1,-1).replaceAll('""','"')};
  else if(/^\d/.test(t))node=Number(t);
  else if(take('(')){
   const fn=t.toUpperCase();if(!functions.has(fn))fail('Unsupported function');
   const args=[];do{args.push(expr(1,depth+1))}while(take(','));
   expect(')');node={fn,args};
  }else{
   let sheet=source;
   if(take('!')){sheet=t.startsWith("'")?t.slice(1,-1).replaceAll("''","'"):t;t=tokens[i++]}
   node={sheet,from:coords(t)};
   if(take(':'))node.to=coords(tokens[i++]);
  }
  while((priority.get(tokens[i])||0)>=p){
   const op=tokens[i++];node={op,args:[node,expr(priority.get(op)+1,depth+1)]};
  }
  return node;
 }
 const root=expr();if(i!==tokens.length)fail('Unexpected expression');return root;
}
const scalar=v=>Array.isArray(v)?fail('Expected a single cell'):v;
const number=v=>{scalar(v);if(v==null||v==='')return 0;if(!Number.isFinite(Number(v)))fail('Expected a number');return Number(v)};
const checked=v=>{
 if(typeof v==='number'&&!Number.isFinite(v)||typeof v==='string'&&v.length>24000)fail('Result outside supported range');
 return v;
};
function compare(a,b,op){
 scalar(a);scalar(b);
 if(a==null)a=typeof b==='string'?'':0;
 if(b==null)b=typeof a==='string'?'':0;
 if(typeof a==='string')a=a.toLowerCase();
 if(typeof b==='string')b=b.toLowerCase();
 const c=a===b?0:typeof a===typeof b?(a>b?1:-1):typeof a==='string'?1:-1;
 return ({'=':c===0,'<>':c!==0,'>':c>0,'<':c<0,'>=':c>=0,'<=':c<=0})[op];
}
function criterion(v,condition){
 const m=typeof condition==='string'&&/^(<>|>=|<=|<|>|=)(.*)$/.exec(condition);
 if(!m)return compare(v,condition,'=');
 return compare(v,m[2].length&&Number.isFinite(Number(m[2]))?Number(m[2]):m[2],m[1]);
}
function group(fn,values){
 const sum=fn.startsWith('SUM');
 if(fn==='SUMIF')values=[values[2]??values[0],values[0],values[1]];
 const amounts=sum?values.shift():null;
 if(!Array.isArray(values[0])||values.length%2!==0)fail('Expected criteria ranges');
 let total=0;
 for(let i=0;i<values[0].length;i++){
  let pass=true;
  for(let j=0;j<values.length;j+=2){
   if(!Array.isArray(values[j])||values[j].length!==values[0].length)fail('Mismatched ranges');
   if(!criterion(values[j][i],values[j+1])){pass=false;break}
  }
  if(pass)total+=sum?(Number.isFinite(amounts[i])?amounts[i]:0):1;
 }
 return total;
}
// The legacy JSON serializes every cached cell, including numbers, as text.
function input(v){
 if(v==null||v==='')return null;
 if(typeof v==='string'&&/^-?(?:(?:0|[1-9]\d*)(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?$/.test(v)&&Number.isFinite(Number(v)))return Number(v);
 return v;
}
function book(data){
 const memo=new Map(),path=new Set(),overrides=new Map(),trees=new Map();
 let work=0;
 const id=(s,r,c)=>JSON.stringify([s,r,c]);
 const source=(s,r,c)=>Object.hasOwn(data,s)?data[s][r]?.[c]:fail('Unknown worksheet');
 function get(s,r,c){
  if(!path.size)work=0;
  if(++work>120000)fail('Too many dependencies');
  const k=id(s,r,c);
  if(memo.has(k))return memo.get(k);
  if(overrides.has(k))return overrides.get(k);
  const cell=source(s,r,c);
  if(!cell?.f)return input(cell?.v);
  if(path.has(k)||path.size>=80)fail('Circular or deep reference');
  path.add(k);
  try{
   if(!trees.has(k))trees.set(k,parse(cell.f,s));
   const v=checked(scalar(calc(trees.get(k))));
   memo.set(k,v);return v;
  }finally{path.delete(k)}
 }
 function calc(node){
  if(++work>120000)fail('Calculation limit');
  if(typeof node==='number')return node;
  if(!node)fail('Missing argument');
  if('literal' in node)return node.literal;
  if(node.from){
   if(!node.to)return get(node.sheet,...node.from);
   const [r,c]=node.from,[y,x]=node.to;
   if(y<r||x<c||(y-r+1)*(x-c+1)>10000)fail('Unsupported range');
   const values=[];for(let i=r;i<=y;i++)for(let j=c;j<=x;j++)values.push(get(node.sheet,i,j));
   return values;
  }
  const {fn,args,op}=node;
  if(op){
   const a=calc(args[0]),b=calc(args[1]);
   if(priority.get(op)===1)return compare(a,b,op);
   if(op==='&')return checked(String(scalar(a)??'')+String(scalar(b)??''));
   const x=number(a),y=number(b);
   return checked(op==='+'?x+y:op==='-'?x-y:op==='*'?x*y:op==='/'?x/y:x**y);
  }
  if(fn==='IF')return calc(args[0])?calc(args[1]):calc(args[2]);
  if(fn==='IFERROR'){try{return calc(args[0])}catch{return calc(args[1])}}
  if(fn==='AND')return args.every(n=>!!calc(n));
  if(fn==='OR')return args.some(n=>!!calc(n));
  if(fn==='NOT')return !calc(args[0]);
  if(fn==='ISNUMBER')return Number.isFinite(calc(args[0]));
  const values=args.map(calc);
  if(['COUNTIF','COUNTIFS','SUMIF','SUMIFS'].includes(fn))return group(fn,values);
  const list=values.flat(),nums=list.filter(Number.isFinite);
  switch(fn){
   case 'COUNT':return nums.length;
   case 'COUNTA':return list.filter(v=>v!=null).length;
   case 'MAX':return nums.length?Math.max(...nums):0;
   case 'MIN':return nums.length?Math.min(...nums):0;
   case 'SUM':return nums.reduce((a,b)=>a+b,0);
   case 'AVERAGE':return checked(nums.reduce((a,b)=>a+b,0)/nums.length);
   case 'ABS':return Math.abs(number(list[0]));
   case 'INT':return Math.floor(number(list[0]));
   case 'ROUNDUP':{const n=number(list[0]),scale=10**number(list[1]);return Math.sign(n)*Math.ceil(Math.abs(n)*scale)/scale}
   default:fail('Unsupported calculation');
  }
 }
 function set(s,r,c,value){
  const cell=source(s,r,c);
  if(!cell||cell.f)fail('Choose an input cell');
  if(value!==null&&typeof value!=='boolean'&&!Number.isFinite(value)&&!(typeof value==='string'&&value.length<=20000))fail('Invalid input');
  const k=id(s,r,c);
  if(input(cell.v)===value)overrides.delete(k);else overrides.set(k,value);
  memo.clear();
 }
 return {get,set,reset(){overrides.clear();memo.clear()},get size(){return overrides.size},edited:(s,r,c)=>overrides.has(id(s,r,c))};
}
const api={book,parse,coords,input};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.AtlasFormulas=api;
})(globalThis);
