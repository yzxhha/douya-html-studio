const http=require('http'),fs=require('fs'),path=require('path'),pp=require('puppeteer-core');
const ROOT=path.join(__dirname,'..','app');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css'};
const server=http.createServer((req,res)=>{let p=decodeURIComponent(req.url.split('?')[0]);if(p==='/')p='/index.html';const f=path.join(ROOT,p);if(!fs.existsSync(f)){res.writeHead(404);res.end('404');return;}res.writeHead(200,{'Content-Type':MIME[path.extname(f)]||'text/plain'});fs.createReadStream(f).pipe(res);});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  await new Promise(r=>server.listen(8896,'127.0.0.1',r));
  const b=await pp.launch({executablePath:'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',headless:'new',protocolTimeout:90000,args:['--no-sandbox','--disable-gpu']});
  const p=await b.newPage();
  p.on('dialog',d=>d.accept());
  await p.setViewport({width:1580,height:940});
  await p.goto('http://127.0.0.1:8896/',{waitUntil:'networkidle0'});
  await p.evaluate(()=>localStorage.setItem('douya_guide_seen','1'));
  await p.reload({waitUntil:'networkidle0'});
  await wait(700);
  // 1. 选中一个文字元素，展示右侧属性面板
  await p.evaluate(()=>{
    const els=[...document.querySelectorAll('.da-el')];
    const t=els.find(e=>/\u8ba9\u60f3\u6cd5/.test(e.textContent))||els[0];
    const r=t.getBoundingClientRect();
    t.dispatchEvent(new MouseEvent('pointerdown',{bubbles:true,clientX:r.left+20,clientY:r.top+20,button:0}));
    t.dispatchEvent(new MouseEvent('pointerup',{bubbles:true,clientX:r.left+20,clientY:r.top+20,button:0}));
  });
  await wait(600);
  await p.screenshot({path:path.join(__dirname,'shot-select.png')});
  // 2. 模板库
  await p.evaluate(()=>{const tabs=[...document.querySelectorAll('#leftTabs *')];const t=tabs.find(x=>/模板/.test(x.textContent));if(t)t.click();});
  await wait(600);
  await p.screenshot({path:path.join(__dirname,'shot-templates.png')});
  // 3. 图层
  await p.evaluate(()=>{const tabs=[...document.querySelectorAll('#leftTabs *')];const t=tabs.find(x=>/图层/.test(x.textContent));if(t)t.click();});
  await wait(500);
  await p.screenshot({path:path.join(__dirname,'shot-layers.png')});
  // 4. 预览
  await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>/预览/.test(x.textContent));if(b)b.click();});
  await wait(1400);
  await p.screenshot({path:path.join(__dirname,'shot-preview.png')});
  console.log('gallery done');
  await b.close();server.close();
})();
