const { test, expect } = require('@playwright/test');
require('dotenv').config();

const base = process.env.BASE_URL || 'http://localhost:3000';
const authHeader = () =>
  'Basic ' +
  Buffer.from(`${process.env.ADMIN_USER}:${process.env.ADMIN_PASSWORD}`).toString('base64');

test.describe('admin write access', () => {
  test('rejects anonymous add page and mutations', async () => {
    const addPage = await fetch(`${base}/diseases/add`);
    expect(addPage.status).toBe(401);

    const add = await fetch(`${base}/api/disease/add`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: '{}',
    });
    expect(add.status).toBe(401);

    const del = await fetch(`${base}/api/disease?id=000000000000000000000000`, {
      method: 'DELETE',
    });
    expect(del.status).toBe(401);
  });

  test('admin credentials pass the gate and reach validation', async () => {
    test.skip(
      !process.env.ADMIN_USER || !process.env.ADMIN_PASSWORD,
      'ADMIN_USER / ADMIN_PASSWORD not set'
    );

    const addPage = await fetch(`${base}/diseases/add`, {
      headers: { authorization: authHeader() },
    });
    expect(addPage.status).toBe(200);

    const add = await fetch(`${base}/api/disease/add`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: authHeader() },
      body: '{}',
    });
    // Authenticated, so the empty body is rejected by schema validation rather than auth.
    expect(add.status).toBe(400);
  });
});
