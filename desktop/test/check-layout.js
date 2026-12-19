const http=require('http'),fs=require('fs'),path=require('path'),pp=require('puppeteer-core');
const ROOT=path.join(__dirname,'..','app');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){res.writeHead(404);res.end('404');return;}res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(res);});
(async()=>{
  await new Promise(r=>server.listen(8897,'127.0.0.1',r));
  const b=await pp.launch({executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:'new',protocolTimeout:60000,args:['--no-sandbox','--disable-gpu']});
  const p=await b.newPage();
  p.on('dialog',d=>d.accept());
  await p.setViewport({width:1580,height:940});
  await p.goto('http://127.0.0.1:8897/',{waitUntil:'networkidle0'});
  await p.evaluate(()=>localStorage.setItem('douya_guide_seen','1'));
  await p.reload({waitUntil:'networkidle0'});
  await new Promise(r=>setTimeout(r,700));
  const info=await p.evaluate(()=>{
    const out={docScrollW:document.documentElement.scrollWidth, docClientW:document.documentElement.clientWidth,
               bodyScrollW:document.body.scrollWidth, bodyClientW:document.body.clientWidth, over:[]};
    document.querySelectorAll('*').forEach(el=>{
      const r=el.getBoundingClientRect();
      if(r.width>0 && r.height>0 && r.right>document.documentElement.clientWidth+1){
        out.over.push({cls:el.className&&el.className.toString().slice(0,40), tag:el.tagName, right:Math.round(r.right), w:Math.round(r.width)});
      }
    });
    out.over=out.over.slice(0,12);
    return out;
  });
  console.log(JSON.stringify(info,null,1));
  await p.screenshot({path:path.join(__dirname,'shot-layout.png')});
  await b.close();server.close();
})();
