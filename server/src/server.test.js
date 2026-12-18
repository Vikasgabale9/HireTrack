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

test('new protected modules reject anonymous requests', async () => {
  const paths = [
    '/api/interviews',
    '/api/insights/overview',
    '/api/users/me'
  ];

  for (const path of paths) {
    const response = await request(app).get(path);
    assert.equal(response.status, 401, `${path} should require authentication`);
    assert.equal(response.body.success, false);
  }
});

test('unknown API routes return a JSON 404', async () => {
  const response = await request(app).get('/api/not-a-real-module');
  assert.equal(response.status, 404);
  assert.equal(response.body.success, false);
});

test('password recovery endpoints validate input before attempting email delivery', async () => {
  const response = await request(app).post('/api/auth/forgot-password').send({ email: 'not-an-email' });
  assert.equal(response.status, 400);
  assert.equal(response.body.success, false);
});

test('profile photo endpoints require normal user authentication', async () => {
  const response = await request(app).post('/api/users/me/photo');
  assert.equal(response.status, 401);
});

test('admin login page is served separately from user authentication', async () => {
  const response = await request(app).get('/admin/login');
  assert.equal(response.status, 200);
  assert.match(response.text, /Admin sign in/);
});

test('admin dashboard redirects unauthenticated visitors to admin login', async () => {
  const response = await request(app).get('/admin');
  assert.equal(response.status, 302);
  assert.equal(response.headers.location, '/admin/login');
});
