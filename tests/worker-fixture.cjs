'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'../server');
const {DatabaseSync}=require('node:sqlite');
function setup(){
 const db=new DatabaseSync(':memory:');db.exec(fs.readFileSync(root+'/schema.sql','utf8'));
 const DB={prepare(sql){
  const stmt=db.prepare(sql);let a=[];
  return {bind(...v){a=v;return this},first:()=>stmt.get(...a),all:()=>({results:stmt.all(...a)}),run:()=>stmt.run(...a)};
 },batch:items=>items.map(x=>x.run())};
 const saves=new DatabaseSync(':memory:');saves.exec(fs.readFileSync(root+'/saves.sql','utf8'));
 const SAVES={prepare(sql){
  const stmt=saves.prepare(sql);let values=[];
  return {bind(...v){values=v;return this},first:()=>stmt.get(...values),all:()=>({results:stmt.all(...values)}),run:()=>({meta:stmt.run(...values)})};
 },batch(items){
  saves.exec('BEGIN');try{const out=items.map(x=>x.run());saves.exec('COMMIT');return out}catch(e){saves.exec('ROLLBACK');throw e}
 }};
 const env={DB,SAVES,SAVE_KEY:Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64'),APP_WRAP_KEY:Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString('base64')};
 return {db,env,saves};
}
module.exports=setup;
