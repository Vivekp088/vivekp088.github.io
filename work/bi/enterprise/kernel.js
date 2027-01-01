'use strict';
importScripts('../lib/skulpt.min.js','../lib/skulpt-stdlib.js');
onmessage=async e=>{
 let out='';
 Sk.configure({__future__:Sk.python3,execLimit:3500,output:t=>{
  if(out.length+t.length>16000)throw Error('Output limit reached. Print fewer rows.');
  out+=t;
 },read:path=>{
  if(!Object.prototype.hasOwnProperty.call(Sk.builtinFiles.files,path))throw Error('Package unavailable. Export to Jupyter to use external packages.');
  return Sk.builtinFiles.files[path];
 }});
 try{
  await Sk.misceval.asyncToPromise(()=>Sk.importMainWithBody('<stdin>',false,e.data,true));
  postMessage(out||'Completed without printed output.');
 }catch(error){postMessage(out+String(error))}
};
