const { spawn } = require('child_process');
const path = require('path');
const axios = require('axios');
const io = require('socket.io-client');
const { generateToken } = require('../src/utils/jwt');

jest.setTimeout(30000);

describe('Socket.IO integration', () => {
  let serverProc;
  const serverDir = path.resolve(__dirname, '..');
  const env = Object.assign({}, process.env, { JWT_SECRET: 'your-secret-key', PORT: '3001' });
  const baseUrl = 'http://localhost:3001';

  beforeAll((done) => {
    // start server as a child process
    serverProc = spawn('node', ['src/index.js'], { cwd: serverDir, env, stdio: ['ignore', 'pipe', 'pipe'] });

    const onData = (chunk) => {
      const str = chunk.toString();
      if (str.includes('Server is running') || str.includes('Server is running on port')) {
        serverProc.stdout.off('data', onData);
        return done();
      }
    };

    serverProc.stdout.on('data', onData);
    serverProc.stderr.on('data', (c) => {
      // still wait for readiness
      const str = c.toString();
      if (str.includes('Server is running') || str.includes('Server is running on port')) {
        return done();
      }
    });

    // fallback timeout
    setTimeout(done, 8000);
  });

  afterAll(() => {
    if (serverProc && !serverProc.killed) {
      serverProc.kill('SIGTERM');
    }
  });

  test('connects, joins room and receives events', (done) => {
    (async () => {
      // check HTTP health
      await axios.get(baseUrl + '/').catch(() => {});

      const token = generateToken({ id: 'itest-user', username: 'itest' });
      const socket = io(baseUrl, { auth: { token }, transports: ['websocket'], reconnection: false });

      const received = { message: false, gift: false, like: false };

      socket.on('connect', () => {
        socket.emit('join_room', { room_id: 'itestroom' });
        socket.emit('send_message', { room_id: 'itestroom', message: 'hello jest' });
        socket.emit('send_gift', { room_id: 'itestroom', gift_id: 'giftX', gift_name: 'Test', count: 1, total_coins: 5 });
        socket.emit('like', { room_id: 'itestroom' });
      });

      socket.on('receive_message', (d) => {
        try {
          expect(d).toHaveProperty('message', 'hello jest');
          received.message = true;
        } catch (e) {
          socket.disconnect();
          done(e);
        }
      });

      socket.on('receive_gift', (d) => {
        try {
          expect(d).toHaveProperty('gift_id', 'giftX');
          received.gift = true;
        } catch (e) {
          socket.disconnect();
          done(e);
        }
      });

      socket.on('like_update', () => {
        received.like = true;
      });

      socket.on('connect_error', (err) => {
        socket.disconnect();
        done(err || new Error('connect_error'));
      });

      setTimeout(() => {
        socket.disconnect();
        try {
          expect(received.message).toBe(true);
          expect(received.gift).toBe(true);
          expect(received.like).toBe(true);
          done();
        } catch (e) {
          done(e);
        }
      }, 5000);
    })();
  });
});
