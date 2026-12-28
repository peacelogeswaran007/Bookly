const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const files = new Map([
  ['/index.html','text/html'], ['/style.css','text/css'],
  ['/app.js','text/javascript'], ['/books.json','application/json']
]);
function start(port) {
  const server = http.createServer((req,res) => {
    const file = req.url === '/' ? '/index.html' : req.url;
    if (!files.has(file)) return res.writeHead(404).end('Not found');
    fs.readFile(path.join(__dirname,'shop',file), (err, data) => {
      if (err) return res.writeHead(404).end('Unavailable');
      res.writeHead(200, {'Content-Type':files.get(file)+'; charset=utf-8'});
      res.end(data);
    });
  });
  return server.listen(port,'127.0.0.1');
}
module.exports = start;
if (require.main === module) start(8000).on('listening',()=>console.log('Bookly: http://127.0.0.1:8000/'));
