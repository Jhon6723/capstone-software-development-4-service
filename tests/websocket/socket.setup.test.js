const http = require('http');
const setupWebSocket = require('../../src/websocket/socket.setup');

describe('socket.setup', () => {
  test('returns an io instance with expected CORS origin', () => {
    const server = http.createServer();
    const io = setupWebSocket(server);

    expect(io).toBeDefined();
    // socket.io stores cors options on `io.opts.cors` depending on version
    expect(io.opts).toBeDefined();
    const origin = io.opts?.cors?.origin;
    expect(origin).toBeDefined();

    // Cleanup
    try { io.close(); } catch(e) {}
    try { server.close(); } catch(e) {}
  });
});
