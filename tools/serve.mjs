import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { site } from '../src/catalog.mjs';
const base = '/' + site.repo.split('/').pop() + '/';
const folder = fileURLToPath(new URL('../docs/', import.meta.url));
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.woff2':'font/woff2'};
export function serve(port = 0) {
  const s = http.createServer((req,res)=>{
    try {
      const url = new URL(req.url,'http://localhost');
      if(url.pathname === base.slice(0,-1)) {res.writeHead(301,{Location:base});res.end();return}
      let rel = decodeURIComponent(url.pathname);
      rel = rel.startsWith(base) ? rel.slice(base.length) : rel.slice(1);
      const full = path.resolve(folder,rel || 'index.html');
      const ext = path.extname(full);
      if (!full.startsWith(folder) || !Object.hasOwn(types,ext) || !fs.statSync(full,{throwIfNoEntry:false})?.isFile()) throw Error();
      res.writeHead(200,{'Content-Type':types[ext], 'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
      fs.createReadStream(full).pipe(res);
    } catch {
      res.writeHead(404,{'Content-Type':types['.html']});
      res.end(fs.readFileSync(folder + '404.html'));
    }
  });
  return new Promise((resolve,reject)=>{
    s.once('error',reject);
    s.listen(port,'127.0.0.1',()=>resolve({server:s, url:'http://127.0.0.1:'+s.address().port+base}));
  });
}
if (path.resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  const {url} = await serve(Number(process.argv[2] || 4173));
  console.log('Предпросмотр: ' + url);
}
