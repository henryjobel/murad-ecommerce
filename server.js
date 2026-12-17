// AESTY production server for cPanel CloudLinux Node Selector (Passenger).
// cPanel: Setup Node.js App -> Application startup file: server.js
// Passenger provides PORT; locally defaults to 3000.
const { createServer } = require('http');
const next = require('next');

const port = parseInt(process.env.PORT, 10) || 3000;
const hostname = process.env.HOSTNAME || '0.0.0.0';
const dev = process.env.NODE_ENV !== 'production';

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer((req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const query = Object.fromEntries(parsedUrl.searchParams);
    handle(req, res, { pathname: parsedUrl.pathname, query });
  }).listen(port, hostname, () => {
    console.log(`AESTY ready on http://${hostname}:${port} (${dev ? 'development' : 'production'})`);
  });
});
