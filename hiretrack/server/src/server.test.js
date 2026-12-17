import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { app } from './server.js';

test('GET / returns API welcome response', async () => {
  const response = await request(app).get('/');
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});

test('protected applications endpoint rejects anonymous requests', async () => {
  const response = await request(app).get('/api/applications');
  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

test('health endpoint responds', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.success, true);
});
