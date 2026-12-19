'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {build}=require('../site/atlas/wiki-sources.js');
const shell={};vm.runInNewContext(fs.readFileSync(__dirname+'/../site/atlas/library.js','utf8'),{window:shell});
const sheets=rows=>[[],[],[],...rows.map(row=>row.map(v=>({v,f:''})))];
const stories=[{code:'AX01',genre:'Tower',title:'Stone trial',pitch:'Survive the ascent',rules:{topics:[{code:'P0042',name:'Wind shield'}]}}];
const data={
 'World Index':sheets([
  ['AX01','A','Tower','First test','P0042,P0042,P0051','Climb the gate'],
  ['BX02','B','Murim','Cloud Sect','P0042','Mountain challenge'],
  ['CX03','B','Drama','Café Society','—','Ordinary life']
 ]),
 'Power Ontology':sheets([
  ['P0042','FORM','Wind shield','','','','Redirect a projectile','Focus'],
  ['P0051','SKL','Endurance','','','','Increase resistance','Fatigue']
 ])
};
test('public source index uses only the story collection and named topics',()=>{
 const source=structuredClone(shell.CrossroadsLibrary.stories),before=JSON.stringify(source),w=build(source,{});
 assert.equal(w.books.length,18);
 assert.ok(w.books.every(b=>b.id==='story-'+b.code&&b.kind==='Story'&&b.summary));
 assert.ok(w.concepts.length&&w.concepts.every(c=>!c.cost&&!c.meaning&&c.books.length));
 assert.equal(w.search('','','Book').books.length,0);
 assert.equal(JSON.stringify(source),before);
});
test('distinct book counts, exact genre filters and topic intersections never conflate reused codes',()=>{
 const w=build(stories,data);
 assert.deepEqual(w.books.map(b=>b.id),['story-AX01','ref-AX01','ref-BX02','ref-CX03']);
 assert.deepEqual(w.genres,['Drama','Murim','Tower']);
 assert.deepEqual(w.search().concepts.map(c=>c.count),[3,1]);
 assert.deepEqual(w.search('','','Book').concepts.map(c=>c.count),[2,1]);
 assert.deepEqual(w.search('shield','tower','Book').concepts.map(c=>c.books),[['ref-AX01']]);
 assert.deepEqual(w.search('first test').concepts.map(c=>c.count),[1,1]);
 assert.deepEqual(w.search('murim projectile').books.map(b=>b.code),['BX02']);
 assert.deepEqual(w.search('P0042','Tower','Story').concepts.map(c=>c.meaning),['Redirect a projectile']);
 assert.equal(w.search('cafe').books.length,1);assert.equal(w.search('cafe').concepts.length,0);
 assert.equal(w.search('wind shield','Drama').books.length,0);assert.equal(w.concepts[0].books.length,3);
});
test('invalid rows, repeated source IDs, and dangling links do not add references',()=>{
 const damaged={'World Index':sheets([['bad"','A','X','Short','P0042'],['AX01','B','X','Safe','P0000'],['AX01','B','X','Repeat','P0042']])};
 const w=build([...stories,...stories,null],damaged);
 assert.equal(w.books.length,2);assert.deepEqual(w.books[1].links,[]);
 assert.equal(w.search().concepts[0].count,1);
 assert.deepEqual(build([],{}).search(),{books:[],concepts:[]});
});
