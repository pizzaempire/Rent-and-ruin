// Build a standalone offline copy for easy mobile testing.
const fs=require('node:fs'), vm=require('node:vm'), assert=require('node:assert/strict');
let html=fs.readFileSync('index.html','utf8');
html=html.replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+fs.readFileSync('style.css','utf8')+'</style>').replace('<script src="engine.js"></script>',()=>'<script>'+fs.readFileSync('engine.js','utf8')+'</script>').replace('<script src="ui.js"></script>',()=>'<script>'+fs.readFileSync('ui.js','utf8')+'</script>');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.equal(scripts.length,2);for(const [,script] of scripts)new vm.Script(script);
fs.writeFileSync('play.html',html);
