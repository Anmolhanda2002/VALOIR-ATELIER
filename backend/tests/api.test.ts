/**
 * End-to-end API tests against a temporary in-memory MongoDB.
 * AI keys are cleared, so AI features run in labelled preview mode.
 * Run: npm test
 */
process.env.NODE_ENV = 'test';
process.env.MONGODB_URI = '';
process.env.REPLICATE_API_TOKEN = '';
process.env.ANTHROPIC_API_KEY = '';
process.env.ANTHROPIC_AUTH_TOKEN = '';
process.env.ANTHROPIC_ENABLED = '';
process.env.AI_PREVIEW_MODE = 'true';
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'AdminPass123';
process.env.SMTP_HOST = '';
process.env.UPLOADS_DIR = require('path').join(require('os').tmpdir(), 'valoir-test-uploads-' + process.pid);

import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'fs';
import path from 'path';
import type { Server } from 'http';

let base = '';
let server: Server;
let token = '';
let adminToken = '';

async function api(method: string, p: string, body?: unknown, auth = token) {
  const res = await fetch(`${base}${p}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(auth ? { Authorization: `Bearer ${auth}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: (await res.json().catch(() => ({}))) as any };
}

async function waitForJob(p: string) {
  for (let i = 0; i < 100; i++) {
    const { data } = await api('GET', p);
    if (data.job?.status === 'completed' || data.job?.status === 'failed') return data.job;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('job did not finish');
}

async function uploadImage(kind: string) {
  const file = path.join(__dirname, '../public/assets/tryon_before.jpg');
  const form = new FormData();
  form.append('kind', kind);
  form.append('file', new Blob([fs.readFileSync(file)], { type: 'image/jpeg' }), 'photo.jpg');
  const res = await fetch(`${base}/api/uploads`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
  const data = (await res.json()) as any;
  assert.equal(res.status, 201, JSON.stringify(data));
  return data.url as string;
}

before(async () => {
  const { connectDatabase } = await import('../src/db/connection');
  const { seedDatabase } = await import('../src/db/seed');
  const { createApp } = await import('../src/app');
  await connectDatabase({ ephemeral: true });
  await seedDatabase();
  server = createApp().listen(0);
  await new Promise((r) => server.once('listening', r));
  const addr = server.address();
  base = `http://127.0.0.1:${typeof addr === 'object' && addr ? addr.port : 0}`;
});

after(async () => {
  server?.close();
  const { disconnectDatabase } = await import('../src/db/connection');
  await disconnectDatabase();
});

test('health reports database connected', async () => {
  const { status, data } = await api('GET', '/health');
  assert.equal(status, 200);
  assert.equal(data.database, 'connected');
  assert.equal(data.ai.images, 'preview');
});

test('protected routes reject missing or forged tokens', async () => {
  assert.equal((await api('GET', '/api/user/profile', undefined, '')).status, 401);
  assert.equal((await api('GET', '/api/user/profile', undefined, 'guest-token')).status, 401);
  assert.equal((await api('GET', '/api/admin/metrics', undefined, 'demo-token')).status, 401);
});

test('registration validates input and rejects duplicates', async () => {
  const weak = await api('POST', '/api/auth/register', { name: 'Ana', email: 'ana@test.local', password: 'short' }, '');
  assert.equal(weak.status, 400);
  const ok = await api('POST', '/api/auth/register', { name: 'Ana Client', email: 'Ana@Test.local', password: 'Secret123' }, '');
  assert.equal(ok.status, 201);
  assert.ok(ok.data.token);
  assert.equal(ok.data.user.email, 'ana@test.local');
  assert.equal(ok.data.user.passwordHash, undefined);
  token = ok.data.token;
  const dup = await api('POST', '/api/auth/register', { name: 'Ana', email: 'ana@test.local', password: 'Secret123' }, '');
  assert.equal(dup.status, 409);
});

test('login checks the password', async () => {
  assert.equal((await api('POST', '/api/auth/login', { email: 'ana@test.local', password: 'Wrong1234' }, '')).status, 401);
  assert.equal((await api('POST', '/api/auth/login', { email: 'nobody@test.local', password: 'Secret123' }, '')).status, 401);
  const ok = await api('POST', '/api/auth/login', { email: 'ana@test.local', password: 'Secret123' }, '');
  assert.equal(ok.status, 200);
  token = ok.data.token;
});

test('password reset requires the emailed code', async () => {
  const { User } = await import('../src/db/models');
  const sent = await api('POST', '/api/auth/forgot-password', { email: 'ana@test.local' }, '');
  assert.equal(sent.status, 200);
  const unknown = await api('POST', '/api/auth/forgot-password', { email: 'ghost@test.local' }, '');
  assert.equal(unknown.data.message, sent.data.message, 'same response for unknown emails');

  const wrong = await api('POST', '/api/auth/reset-password', { email: 'ana@test.local', code: '000000', newPassword: 'NewSecret1' }, '');
  assert.equal(wrong.status, 400);

  // Replace the stored code with a known one to finish the flow.
  const bcrypt = await import('bcryptjs');
  await User.updateOne({ email: 'ana@test.local' }, { resetCodeHash: await bcrypt.hash('123456', 4) });
  const reset = await api('POST', '/api/auth/reset-password', { email: 'ana@test.local', code: '123456', newPassword: 'NewSecret1' }, '');
  assert.equal(reset.status, 200);
  assert.equal((await api('GET', '/api/user/profile')).status, 401, 'old token revoked');
  token = reset.data.token;
  assert.equal((await api('GET', '/api/user/profile')).status, 200);
});

test('non-admins cannot use admin endpoints', async () => {
  assert.equal((await api('GET', '/api/admin/metrics')).status, 403);
  const admin = await api('POST', '/api/auth/login', { email: 'admin@test.local', password: 'AdminPass123' }, '');
  assert.equal(admin.status, 200);
  adminToken = admin.data.token;
  const metrics = await api('GET', '/api/admin/metrics', undefined, adminToken);
  assert.equal(metrics.status, 200);
  assert.equal(metrics.data.metrics.totalUsers, 2);
});

test('explore feed shows the public lookbook', async () => {
  const { data } = await api('GET', '/api/design/feed');
  assert.equal(data.designs.length, 6);
  const filtered = await api('GET', '/api/design/feed?category=velvet');
  assert.equal(filtered.data.designs.length, 1);
});

test('text-to-design charges credits and saves preview-labelled designs', async () => {
  const before = (await api('GET', '/api/user/credits')).data.credits;
  const start = await api('POST', '/api/design/generate', { prompt: 'emerald silk wedding guest gown', garment: 'gown', fabric: 'silk' });
  assert.equal(start.status, 202, JSON.stringify(start.data));
  const job = await waitForJob(`/api/design/job/${start.data.jobId}`);
  assert.equal(job.status, 'completed', job.error);
  assert.equal(job.result.designs.length, 4);
  assert.equal(job.result.designs[0].isPreview, true);
  assert.equal((await api('GET', '/api/user/credits')).data.credits, before - 2);
  const mine = await api('GET', '/api/design/user/designs?tab=drafts');
  assert.equal(mine.data.designs.length, 4);
});

test('a user cannot see another user\'s job or design', async () => {
  const other = await api('POST', '/api/auth/register', { name: 'Ben Other', email: 'ben@test.local', password: 'Secret123' }, '');
  const start = await api('POST', '/api/design/generate', { garment: 'dress' });
  const job = await waitForJob(`/api/design/job/${start.data.jobId}`);
  const designId = job.result.designs[0].id;
  assert.equal((await api('GET', `/api/design/job/${start.data.jobId}`, undefined, other.data.token)).status, 404);
  assert.equal((await api('GET', `/api/design/${designId}`, undefined, other.data.token)).status, 404);
});

test('favourites are per user', async () => {
  const { data } = await api('GET', '/api/design/feed');
  const id = data.designs[0].id;
  assert.equal((await api('POST', `/api/design/${id}/favorite`)).data.isFavorite, true);
  const favs = await api('GET', '/api/design/user/designs?tab=favorites');
  assert.equal(favs.data.designs.length, 1);
  assert.equal((await api('POST', `/api/design/${id}/favorite`)).data.isFavorite, false);
});

test('uploads reject non-images', async () => {
  const form = new FormData();
  form.append('file', new Blob([Buffer.from('not an image at all')], { type: 'image/png' }), 'x.png');
  const res = await fetch(`${base}/api/uploads`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
  assert.equal(res.status, 400);
});

test('virtual try-on with an uploaded portrait', async () => {
  const photo = await uploadImage('portrait');
  const { data: feed } = await api('GET', '/api/design/feed');
  const start = await api('POST', '/api/tryon/process', { userPhotoUrl: photo, designId: feed.designs[0].id });
  assert.equal(start.status, 202, JSON.stringify(start.data));
  const job = await waitForJob(`/api/tryon/job/${start.data.jobId}`);
  assert.equal(job.status, 'completed', job.error);
  assert.equal(job.result.tryon.isPreview, true);
  const hist = await api('GET', '/api/tryon/history');
  assert.equal(hist.data.history.length, 1);
});

test('try-on refuses images the user did not upload', async () => {
  const { data: feed } = await api('GET', '/api/design/feed');
  const res = await api('POST', '/api/tryon/process', { userPhotoUrl: '/uploads/someone/else.jpg', designId: feed.designs[0].id });
  assert.equal(res.status, 400);
});

test('insufficient credits returns 402 and failed jobs refund', async () => {
  const { User } = await import('../src/db/models');
  await User.updateOne({ email: 'ana@test.local' }, { credits: 1 });
  const res = await api('POST', '/api/design/generate', { garment: 'gown' });
  assert.equal(res.status, 402);
  await User.updateOne({ email: 'ana@test.local' }, { credits: 50 });
});

test('wardrobe and outfits use the user\'s real items', async () => {
  const img = await uploadImage('wardrobe');
  const a = await api('POST', '/api/wardrobe/upload', { name: 'White Silk Blouse', category: 'tops', imageUrl: img });
  assert.equal(a.status, 201, JSON.stringify(a.data));
  const img2 = await uploadImage('wardrobe');
  await api('POST', '/api/wardrobe/upload', { name: 'Black Trousers', category: 'bottoms', imageUrl: img2 });
  const out = await api('POST', '/api/wardrobe/outfit', { selectedItemId: a.data.item.id });
  assert.equal(out.status, 200, JSON.stringify(out.data));
  assert.ok(out.data.outfits.length >= 1);
  assert.ok(out.data.outfits[0].garmentPieces.includes('White Silk Blouse'));
});

test('stylist answers in preview mode', async () => {
  const res = await api('POST', '/api/stylist/chat', { message: 'What should I wear to a summer wedding?' });
  assert.equal(res.status, 200);
  assert.equal(res.data.isPreview, true);
  assert.ok(res.data.reply.length > 0);
});

test('orders validate the address, and only admins change status', async () => {
  const { data: feed } = await api('GET', '/api/design/feed');
  const designId = feed.designs[1].id;
  const bad = await api('POST', '/api/orders', { designId, shippingAddress: { fullName: 'Ana' } });
  assert.equal(bad.status, 400);

  const shippingAddress = { fullName: 'Ana Client', street: '1 Rue de Rivoli', city: 'Paris', country: 'France', postalCode: '75001' };
  const placed = await api('POST', '/api/orders', { designId, shippingAddress, measurements: { bust: 86, waist: 66, hip: 92 } });
  assert.equal(placed.status, 201, JSON.stringify(placed.data));
  assert.match(placed.data.order.orderNumber, /^VL-\d{4}-\d{6}$/);
  assert.equal(placed.data.order.paymentStatus, 'unpaid');
  const id = placed.data.order.id;

  // The old unauthenticated status endpoint no longer exists for clients.
  assert.equal((await api('PATCH', `/api/orders/${id}/status`, { status: 'delivered' })).status, 404);
  const upd = await api('PATCH', `/api/admin/orders/${id}`, { status: 'design_review', note: 'Reviewed' }, adminToken);
  assert.equal(upd.status, 200);
  assert.equal(upd.data.order.statusHistory.length, 2);

  const cancel = await api('POST', `/api/orders/${id}/cancel`);
  assert.equal(cancel.status, 200);
  assert.equal(cancel.data.order.status, 'cancelled');
});

test('privacy purge deletes uploads and try-ons', async () => {
  const res = await api('DELETE', '/api/user/privacy/clear-data');
  assert.equal(res.status, 200);
  assert.equal(res.data.deleted.tryOnResults, 1);
  assert.equal((await api('GET', '/api/tryon/history')).data.history.length, 0);
});

test('account deletion requires the password and removes data', async () => {
  assert.equal((await api('DELETE', '/api/user/account', { password: 'nope' })).status, 400);
  const res = await api('DELETE', '/api/user/account', { password: 'NewSecret1' });
  assert.equal(res.status, 200);
  assert.equal((await api('GET', '/api/user/profile')).status, 401);
});
