"""Render frames of an animated illustration with headless Chromium: python3 preview.py area-1 0 4 9 14 ..."""
import sys, subprocess, json, pathlib
name, times = sys.argv[1], [float(t) for t in sys.argv[2:]] or [0]
svg = pathlib.Path(__file__).resolve().parents[2] / f"public/images/illustrations/{name}.svg"
js = f"""
const {{chromium}}=require("playwright");
(async()=>{{const b=await chromium.launch();const p=await b.newPage({{viewport:{{width:1200,height:675}}}});
const svg=require("fs").readFileSync({json.dumps(str(svg))},"utf8");
await p.setContent('<body style="margin:0;background:#F4F3EE">'+svg.replace('width="1600" height="900"','width="1200" height="675"')+'</body>');
for(const t of {json.dumps(times)}){{
 await p.evaluate((t)=>{{document.getAnimations().forEach(a=>{{a.pause();a.currentTime=t*1000}});document.querySelectorAll('svg animateMotion, svg animate').forEach(()=>{{}});const s=document.querySelector('svg');if(s.pauseAnimations){{s.pauseAnimations();s.setCurrentTime(t)}}}},t);
 await p.screenshot({{path:`/tmp/{name}_${{t}}.png`}});}}
await b.close();console.log("frames done")}})()"""
pathlib.Path("/tmp/prev.js").write_text(js)
subprocess.run(["node", "/tmp/prev.js"], cwd="/opt/npm-tools", check=True)
