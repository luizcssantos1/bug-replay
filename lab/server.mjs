import http from 'node:http';
import {pathToFileURL} from 'node:url';
const page = `<!doctype html><html lang="en"><meta charset="utf-8"><title>BugReplay QA Lab</title><style>body{font:16px system-ui;max-width:760px;margin:40px auto;padding:16px}button{padding:10px;margin:5px}pre{background:#eee;padding:16px;white-space:pre-wrap}</style><h1>BugReplay QA Lab</h1><p>Local synthetic data only. Start BugReplay on this tab before using the buttons. No external services are contacted.</p><button onclick="call('/api/ok')">GET 200</button><button onclick="call('/api/items','POST')">POST 201</button><button onclick="call('/api/bad')">GET 400</button><button onclick="call('/api/error')">GET 500</button><button onclick="call('/api/slow')">Slow response</button><button onclick="xhr()">XHR 200</button><button onclick="console.error('Synthetic QA console error')">Console error</button><button onclick="throw new Error('Synthetic QA exception')">JavaScript exception</button><p><a href="/next">Navigate within same origin</a></p><pre id="out">Ready</pre><script>
async function call(path,method='GET'){try{const options={method,headers:{'X-QA-Run':'synthetic'}};if(method==='POST'){options.headers['Content-Type']='application/json';options.body=JSON.stringify({name:'Synthetic item',quantity:2});}const r=await fetch(path,options);document.getElementById('out').textContent=r.status+' '+await r.text();}catch(e){document.getElementById('out').textContent=String(e);}}
function xhr(){const x=new XMLHttpRequest();x.open('GET','/api/ok');x.onload=()=>document.getElementById('out').textContent=x.status+' '+x.responseText;x.send();}
</script></html>`;
export function createLab(){
 return http.createServer(async(req,res)=>{
  const path=new URL(req.url,'http://127.0.0.1').pathname;
  res.setHeader('Cache-Control','no-store');
  if(path==='/'||path==='/next'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'});return res.end(page);}
  let status=200,body={ok:true};
  if(path==='/api/items'&&req.method==='POST'){let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>16384){res.writeHead(413);return res.end();}}try{body={created:JSON.parse(raw)};status=201;}catch{status=400;body={error:'Invalid JSON'};}}
  else if(path==='/api/bad'){status=400;body={error:'Synthetic bad request'};}
  else if(path==='/api/error'){status=500;body={error:'Synthetic server error'};}
  else if(path==='/api/slow'){await new Promise(r=>setTimeout(r,800));body={ok:true,delayMs:800};}
  else if(path!=='/api/ok'){status=404;body={error:'Not found'};}
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','X-QA-Lab':'synthetic'});res.end(JSON.stringify(body));
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 createLab().listen(8765,'127.0.0.1',()=>console.log('BugReplay QA Lab: http://127.0.0.1:8765'));
}
