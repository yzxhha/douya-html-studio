const http=require('http'),fs=require('fs'),path=require('path'),pp=require('puppeteer-core');
const ROOT=path.join(__dirname,'..','app');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){res.writeHead(404);res.end('404');return;}res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(res);});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await new Promise(r=>server.listen(8895,'127.0.0.1',r));
  const b=await pp.launch({executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:'new',protocolTimeout:90000,args:['--no-sandbox','--disable-gpu']});
  const p=await b.newPage(); p.on('dialog',d=>d.accept());
  await p.setViewport({width:1580,height:940});
  await p.goto('http://127.0.0.1:8895/',{waitUntil:'networkidle0'});
  await p.evaluate(()=>localStorage.setItem('douya_guide_seen','1'));
  await p.reload({waitUntil:'networkidle0'}); await wait(600);
  await p.evaluate(()=>{
    const t=[...document.querySelectorAll('.da-el')].find(e=>/\u8ba9\u60f3\u6cd5/.test(e.textContent));
    const r=t.getBoundingClientRect();
    t.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,clientX:r.left+20,clientY:r.top+20,button:0}));
    t.dispatchEvent(new MouseEvent('pointerup',{bubbles:true,clientX:r.left+20,clientY:r.top+20,button:0}));
  });
  await wait(500);
  const info=await p.evaluate(()=>{
    const panel=document.querySelector('aside.sidebar.right')||document.querySelector('.sidebar.right');
    const g=document.querySelector('.mini-grid');
    const kids=g?[...g.children].map(k=>{const r=k.getBoundingClientRect();return [Math.round(r.left),Math.round(r.width)];}):[];
    const pr=panel?panel.getBoundingClientRect():null;
    return {panel:pr?{l:Math.round(pr.left),w:Math.round(pr.width),sw:panel.scrollWidth,cw:panel.clientWidth}:null,
            grid:g?(()=>{const r=g.getBoundingClientRect();return {l:Math.round(r.left),w:Math.round(r.width),cols:getComputedStyle(g).gridTemplateColumns};})():null,
            kids};
  });
  console.log(JSON.stringify(info,null,1));
  await b.close();server.close();
})();
