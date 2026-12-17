import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import jwt from 'jsonwebtoken';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import User from '../models/User.js';
import { errorHandler } from '../middleware/errorMiddleware.js';

let mongoServer;

before(async () => {
  process.env.JWT_SECRET = 'test_jwt_secret_for_applytrack_suite_only';
  process.env.JWT_EXPIRES_IN = '1h';
  process.env.CLIENT_URL = 'http://localhost:5173';
  process.env.NODE_ENV = 'test';

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await User.syncIndexes();
});

beforeEach(async () => {
  await User.deleteMany({});
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Auth API & Middleware (Phase 2)', () => {
  it('GET /api/health returns 200 OK', async () => {
    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('POST /api/auth/register creates user, hashes password, sets HttpOnly cookie, and hides password', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'Atharv Student',
        email: 'Atharv@Example.com',
        password: 'password123',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, 'atharv@example.com');
    assert.equal(res.body.data.user.password, undefined);

    const setCookieHeader = res.headers['set-cookie'];
    assert.ok(Array.isArray(setCookieHeader));
    assert.match(setCookieHeader[0], /^token=/);
    assert.match(setCookieHeader[0], /HttpOnly/);
    assert.match(setCookieHeader[0], /SameSite=Lax/);

    const defaultQueryUser = await User.findOne({ email: 'atharv@example.com' });
    assert.equal(defaultQueryUser.password, undefined);

    const userWithPassword = await User.findOne({ email: 'atharv@example.com' }).select('+password');
    assert.ok(userWithPassword.password);
    assert.notEqual(userWithPassword.password, 'password123');
  });

  it('POST /api/auth/register rejects invalid inputs with 400', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({
        name: 'A',
        email: 'not-an-email',
        password: '123',
      });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
    assert.equal(res.body.errors.length, 3);
  });

  it('POST /api/auth/register prevents duplicate email registration (409)', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'First User',
      email: 'dup@example.com',
      password: 'password123',
    });

    const duplicateRes = await request(app).post('/api/auth/register').send({
      name: 'Second User',
      email: 'DUP@example.com',
      password: 'password123',
    });

    assert.equal(duplicateRes.status, 409);
    assert.equal(duplicateRes.body.success, false);
  });

  it('MongoDB unique index / errorHandler maps duplicate key error (11000) to 409', async () => {
    await User.create({
      name: 'Original',
      email: 'race@example.com',
      password: 'password123',
    });

    let caughtError = null;
    try {
      await User.create({
        name: 'Concurrent',
        email: 'race@example.com',
        password: 'password123',
      });
    } catch (error) {
      caughtError = error;
    }

    assert.ok(caughtError);
    assert.equal(caughtError.code, 11000);

    let capturedStatus = null;
    let capturedBody = null;
    const mockRes = {
      status(code) {
        capturedStatus = code;
        return this;
      },
      json(payload) {
        capturedBody = payload;
      },
    };

    errorHandler(caughtError, {}, mockRes, () => {});
    assert.equal(capturedStatus, 409);
    assert.equal(capturedBody.success, false);
    assert.match(capturedBody.message, /email already exists/i);
  });

  it('POST /api/auth/login succeeds with valid credentials and sets cookie', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Login Tester',
      email: 'login@example.com',
      password: 'secretPassword',
    });

    const res = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'secretPassword',
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.email, 'login@example.com');
    assert.equal(res.body.data.user.password, undefined);
    assert.ok(res.headers['set-cookie']);
  });

  it('POST /api/auth/login rejects wrong password or unknown email with 401', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Login Tester',
      email: 'login@example.com',
      password: 'secretPassword',
    });

    const wrongPassRes = await request(app).post('/api/auth/login').send({
      email: 'login@example.com',
      password: 'wrongPassword',
    });
    assert.equal(wrongPassRes.status, 401);
    assert.equal(wrongPassRes.body.message, 'Invalid email or password.');

    const unknownEmailRes = await request(app).post('/api/auth/login').send({
      email: 'missing@example.com',
      password: 'secretPassword',
    });
    assert.equal(unknownEmailRes.status, 401);
    assert.equal(unknownEmailRes.body.message, 'Invalid email or password.');
  });

  it('GET /api/auth/me requires valid authentication cookie and rejects expired/invalid tokens', async () => {
    const unauthRes = await request(app).get('/api/auth/me');
    assert.equal(unauthRes.status, 401);

    const invalidCookieRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', ['token=invalid.jwt.token']);
    assert.equal(invalidCookieRes.status, 401);

    const expiredToken = jwt.sign({ id: new mongoose.Types.ObjectId().toString() }, process.env.JWT_SECRET, {
      expiresIn: -10,
    });
    const expiredCookieRes = await request(app)
      .get('/api/auth/me')
      .set('Cookie', [`token=${expiredToken}`]);
    assert.equal(expiredCookieRes.status, 401);
    assert.match(expiredCookieRes.body.message, /expired/i);

    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Me Tester',
      email: 'me@example.com',
      password: 'password123',
    });

    const meRes = await agent.get('/api/auth/me');
    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.user.email, 'me@example.com');
    assert.equal(meRes.body.data.user.password, undefined);
  });

  it('POST /api/auth/logout clears cookie and revokes access to /api/auth/me', async () => {
    const agent = request.agent(app);
    await agent.post('/api/auth/register').send({
      name: 'Logout Tester',
      email: 'logout@example.com',
      password: 'password123',
    });

    const logoutRes = await agent.post('/api/auth/logout');
    assert.equal(logoutRes.status, 200);
    assert.equal(logoutRes.body.success, true);

    const clearedCookie = logoutRes.headers['set-cookie'][0];
    assert.match(clearedCookie, /^token=;/);
    assert.match(clearedCookie, /Path=\//);
    assert.match(clearedCookie, /HttpOnly/);
    assert.match(clearedCookie, /SameSite=Lax/);

    const afterLogoutMe = await agent.get('/api/auth/me');
    assert.equal(afterLogoutMe.status, 401);
  });

  it('blocks state-changing requests from untrusted Origin (CSRF/CORS protection)', async () => {
    const blockedRes = await request(app)
      .post('/api/auth/login')
      .set('Origin', 'https://malicious-site.example')
      .send({ email: 'a@b.com', password: 'password123' });

    assert.equal(blockedRes.status, 403);
    assert.equal(blockedRes.body.success, false);

    const allowedOriginRes = await request(app)
      .post('/api/auth/register')
      .set('Origin', 'http://localhost:5173')
      .send({
        name: 'Origin Ok',
        email: 'origin@example.com',
        password: 'password123',
      });

    assert.equal(allowedOriginRes.status, 201);
  });
});
