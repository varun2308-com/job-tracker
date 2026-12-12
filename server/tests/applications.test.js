import assert from 'node:assert/strict';
import { after, before, beforeEach, test } from 'node:test';
import mongoose from 'mongoose';
import app from '../app.js';
import Application from '../models/Application.js';

const testDatabaseUri = 'mongodb://127.0.0.1:27017/jobtracker_test';
let server;
let baseUrl;

before(async () => {
  await mongoose.connect(testDatabaseUri);
  await new Promise((resolve, reject) => {
    server = app.listen(0, resolve); // start after the database is ready
    server.once('error', reject);
  });
  baseUrl = `http://127.0.0.1:${server.address().port}/api/applications`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
  await mongoose.disconnect();
});

beforeEach(async () => {
  await Application.deleteMany({});
});

test('GET /api/applications returns saved applications', async () => {
  await Application.create([
    { company: 'Acme', role: 'Engineer' },
    { company: 'Globex', role: 'Designer' },
  ]);

  const response = await fetch(baseUrl);
  const applications = await response.json();

  assert.equal(response.status, 200);
  assert.equal(applications.length, 2);
  assert.deepEqual(
    applications.map(({ company }) => company).sort(),
    ['Acme', 'Globex']
  );
});

test('POST /api/applications creates an application', async () => {
  const response = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ company: 'Acme', role: 'Engineer' }),
  });
  const application = await response.json();

  assert.equal(response.status, 201);
  assert.equal(application.company, 'Acme');
  assert.equal(application.role, 'Engineer');
});

test('POST /api/applications rejects invalid input', async () => {
  const response = await fetch(baseUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ company: ' ', role: 'Engineer' }),
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: 'Company is required' });
});

test('PUT /api/applications/:id updates an application', async () => {
  const saved = await Application.create({ company: 'Acme', role: 'Engineer' });
  const response = await fetch(`${baseUrl}/${saved.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ company: 'Acme', role: 'Senior Engineer', status: 'Interview' }),
  });
  const application = await response.json();

  assert.equal(response.status, 200);
  assert.equal(application.role, 'Senior Engineer');
  assert.equal(application.status, 'Interview');
});

test('PUT /api/applications/:id rejects invalid input', async () => {
  const saved = await Application.create({ company: 'Acme', role: 'Engineer' });
  const response = await fetch(`${baseUrl}/${saved.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ company: 'Acme', role: 'Engineer', status: 'Hired' }),
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), { message: 'Invalid status' });
});

test('PUT /api/applications/:id returns 404 for an unknown id', async () => {
  const id = new mongoose.Types.ObjectId().toString();
  const response = await fetch(`${baseUrl}/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ company: 'Acme', role: 'Engineer' }),
  });

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { message: 'Application not found' });
});

test('PUT /api/applications/:id rejects a malformed id', async () => {
  const response = await fetch(`${baseUrl}/not-an-id`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ company: 'Acme', role: 'Engineer' }),
  });

  assert.equal(response.status, 400);
});

test('DELETE /api/applications/:id deletes an application', async () => {
  const saved = await Application.create({ company: 'Acme', role: 'Engineer' });
  const response = await fetch(`${baseUrl}/${saved.id}`, { method: 'DELETE' });

  assert.equal(response.status, 204);
  assert.equal(await Application.countDocuments(), 0);
});

test('DELETE /api/applications/:id returns 404 for an unknown id', async () => {
  const id = new mongoose.Types.ObjectId().toString();
  const response = await fetch(`${baseUrl}/${id}`, { method: 'DELETE' });

  assert.equal(response.status, 404);
  assert.deepEqual(await response.json(), { message: 'Application not found' });
});

test('DELETE /api/applications/:id rejects a malformed id', async () => {
  const response = await fetch(`${baseUrl}/not-an-id`, { method: 'DELETE' });

  assert.equal(response.status, 400);
});
