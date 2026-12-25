// Local preview only. Serve a fixed list of browser assets on one private network.
const http = require('node:http');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');

const adapters = Object.entries(os.networkInterfaces()).flatMap(([name, addresses]) =>
  addresses.filter(a => !a.internal && a.family === 'IPv4' &&
    /^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(a.address))
    .map(a => ({name,ip:a.address})));
const address = process.argv.includes('--loopback') ? '127.0.0.1' :
  (adapters.find(a => /wi-?fi|wireless|wlan/i.test(a.name)) || adapters[0])?.ip;
if (!address) {
  console.error('Connect the computer to the same Wi-Fi as the phone and try again.');
  process.exit(1);
}

const files = new Set([
  'index.html', 'js/main.js', 'js/api.js',
  ...['garden','stickers','snow','finale'].map(n => 'js/components/'+n+'.js'),
  ...['style','animations','keepsakes','finale','phone'].map(n => 'css/'+n+'.css'),
  ...['great-vibes','cormorant-garamond','dm-sans'].map(n => 'assets/fonts/'+n+'.woff2'),
  ...['bow.svg','forest.svg','heart.svg','leaves.svg','sleigh.svg','eve.webp',
      'portrait.webp','village.webp'].map(n => 'assets/images/'+n)
]);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.woff2':'font/woff2','.svg':'image/svg+xml','.webp':'image/webp'};
const prefix = '/' + randomBytes(5).toString('hex') + '/';
const server = http.createServer((req,res) => {
  const route=req.url.split('?')[0];
  if(route===prefix.slice(0,-1)){
    res.writeHead(302,{Location:prefix}).end();
    return;
  }
  const name=route.slice(prefix.length) || 'index.html';
  if(req.method!=='GET' || !route.startsWith(prefix) || !files.has(name)){
    res.writeHead(404).end();
    return;
  }
  fs.readFile(path.join(__dirname,name),(error,data)=>{
    if(error){ res.writeHead(404).end(); return; }
    if(name==='index.html') data=data.toString('utf8').replace('<html lang="en">','<html lang="en" data-local-preview>');
    res.writeHead(200,{'Content-Type':types[path.extname(name)],'Cache-Control':'no-store',
      'Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'});
    res.end(data);
  });
});
server.on('error',error=>{console.error('Could not start preview:',error.message);process.exitCode=1});
server.listen(0,address,()=>{
  console.log('On the same trusted Wi-Fi, open this address in Safari:');
  console.log('http://'+address+':'+server.address().port+prefix);
  console.log('Keep this window open. Press Ctrl+C or close the window to stop the preview.');
});
