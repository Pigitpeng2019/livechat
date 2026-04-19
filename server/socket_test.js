#!/usr/bin/env node
const assert = require('assert');
const io = require('socket.io-client');
const { generateToken } = require('./src/utils/jwt');

const token = generateToken({ id: 'test-user', username: 'tester' });
console.log('Generated token (truncated):', token.slice(0, 40) + '...');

const socket = io('http://localhost:3000', {
  auth: { token },
  transports: ['websocket'],
  reconnection: false
});

let received = {
  message: null,
  gift: null,
  like: null
};

socket.on('connect', () => {
  console.log('connected', socket.id);

  socket.emit('join_room', { room_id: 'testroom' });
  socket.emit('send_message', { room_id: 'testroom', message: 'Hello from test client' });
  socket.emit('send_gift', { room_id: 'testroom', gift_id: 'gift1', gift_name: 'Flower', count: 1, total_coins: 10 });
  socket.emit('like', { room_id: 'testroom' });
});

// Note: 'user_join' is broadcast to other sockets in the room; single test client won't receive it

socket.on('receive_message', (data) => {
  console.log('receive_message', data);
  received.message = data;
});

socket.on('receive_gift', (data) => {
  console.log('receive_gift', data);
  received.gift = data;
});

socket.on('like_update', (d) => {
  console.log('like_update', d);
  received.like = d;
});

socket.on('connect_error', (err) => {
  console.error('connect_error', err && err.message ? err.message : err);
  process.exit(1);
});

// Wait for events then assert
setTimeout(() => {
  try {
    assert(received.message, 'did not receive message');
    assert.strictEqual(received.message.message, 'Hello from test client');
    assert(received.gift, 'did not receive gift');
    assert.strictEqual(received.gift.gift_id, 'gift1');
    assert(received.like, 'did not receive like_update');

    console.log('All socket assertions passed');
    socket.disconnect();
    process.exit(0);
  } catch (err) {
    console.error('Assertion failed:', err && err.message ? err.message : err);
    socket.disconnect();
    process.exit(2);
  }
}, 4000);
