import { after, before, beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../app.js';
import User from '../models/User.js';
import Application from '../models/Application.js';

let mongoServer;

async function registerAgent(name, email, password = 'password123') {
  const agent = request.agent(app);
  const res = await agent.post('/api/auth/register').send({ name, email, password });
  assert.equal(res.status, 201);
  return { agent, user: res.body.data.user };
}

before(async () => {
  process.env.JWT_SECRET = 'test_jwt_secret_for_applytrack_applications';
  process.env.JWT_EXPIRES_IN = '1h';
  process.env.CLIENT_URL = 'http://localhost:5173';
  process.env.NODE_ENV = 'test';

  mongoServer = await MongoMemoryServer.create();
  await mongoose.connect(mongoServer.getUri());
  await User.syncIndexes();
  await Application.syncIndexes();
});

beforeEach(async () => {
  await Application.deleteMany({});
  await User.deleteMany({});
});

after(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

describe('Applications API (Phase 3)', () => {
  it('rejects unauthenticated access to all application endpoints with 401', async () => {
    const validId = new mongoose.Types.ObjectId().toString();

    const responses = await Promise.all([
      request(app).get('/api/applications'),
      request(app).get('/api/applications/stats'),
      request(app).get(`/api/applications/${validId}`),
      request(app).post('/api/applications').send({ companyName: 'Acme', jobRole: 'SWE' }),
      request(app).put(`/api/applications/${validId}`).send({ status: 'Interview' }),
      request(app).delete(`/api/applications/${validId}`),
    ]);

    for (const res of responses) {
      assert.equal(res.status, 401);
      assert.equal(res.body.success, false);
    }
  });

  it('creates an application with defaults, strips unexpected fields, and enforces owner from session', async () => {
    const { agent, user } = await registerAgent('Alice', 'alice@example.com');
    const fakeOwnerId = new mongoose.Types.ObjectId().toString();

    const res = await agent.post('/api/applications').send({
      companyName: 'Stripe',
      jobRole: 'Backend Intern',
      user: fakeOwnerId,
      unexpectedAdminFlag: true,
      jobUrl: 'https://stripe.com/jobs',
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);

    const created = res.body.data.application;
    assert.equal(created.companyName, 'Stripe');
    assert.equal(created.jobRole, 'Backend Intern');
    assert.equal(created.jobType, 'Full-time');
    assert.equal(created.status, 'Applied');
    assert.equal(created.user, user.id);
    assert.equal(created.unexpectedAdminFlag, undefined);
  });

  it('validates invalid application payloads with 400', async () => {
    const { agent } = await registerAgent('Alice', 'alice@example.com');

    const missingRequired = await agent.post('/api/applications').send({
      companyName: '   ',
      jobRole: '',
    });
    assert.equal(missingRequired.status, 400);
    assert.equal(missingRequired.body.success, false);

    const invalidEnumsAndUrl = await agent.post('/api/applications').send({
      companyName: 'Google',
      jobRole: 'SWE',
      jobType: 'Contract',
      status: 'OfferPending',
      jobUrl: 'ftp://invalid-url',
      applicationDate: 'not-a-date',
    });
    assert.equal(invalidEnumsAndUrl.status, 400);
    assert.ok(invalidEnumsAndUrl.body.errors.length >= 4);
  });

  it('fetches, updates, and deletes individual applications for the authenticated owner', async () => {
    const { agent, user } = await registerAgent('Alice', 'alice@example.com');
    const anotherOwnerId = new mongoose.Types.ObjectId().toString();

    const createRes = await agent.post('/api/applications').send({
      companyName: 'Linear',
      jobRole: 'Full Stack Engineer',
      jobType: 'Full-time',
      location: 'Remote',
      salary: '18 LPA',
      status: 'Applied',
      description: 'Applied via career portal',
    });
    assert.equal(createRes.status, 201);
    const appId = createRes.body.data.application._id;

    // Fetch single
    const getOneRes = await agent.get(`/api/applications/${appId}`);
    assert.equal(getOneRes.status, 200);
    assert.equal(getOneRes.body.data.application.companyName, 'Linear');

    // Update (including attempting to tamper with owner field)
    const updateRes = await agent.put(`/api/applications/${appId}`).send({
      status: 'Interview',
      location: 'Bengaluru',
      user: anotherOwnerId,
    });
    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.application.status, 'Interview');
    assert.equal(updateRes.body.data.application.location, 'Bengaluru');
    assert.equal(updateRes.body.data.application.user, user.id);

    // Empty/owner-only update should fail validation
    const ownerOnlyUpdate = await agent.put(`/api/applications/${appId}`).send({
      user: anotherOwnerId,
    });
    assert.equal(ownerOnlyUpdate.status, 400);

    // Delete
    const deleteRes = await agent.delete(`/api/applications/${appId}`);
    assert.equal(deleteRes.status, 200);
    assert.equal(deleteRes.body.data.id, appId);

    // Confirm deleted returns 404
    const afterDeleteRes = await agent.get(`/api/applications/${appId}`);
    assert.equal(afterDeleteRes.status, 404);
  });

  it('returns 400 for malformed MongoDB ObjectIds and 404 for non-existent IDs', async () => {
    const { agent } = await registerAgent('Alice', 'alice@example.com');
    const missingId = new mongoose.Types.ObjectId().toString();

    for (const method of ['get', 'put', 'delete']) {
      const invalidRes = await agent[method]('/api/applications/not-a-valid-object-id').send({
        status: 'Interview',
      });
      assert.equal(invalidRes.status, 400);

      const notFoundRes = await agent[method](`/api/applications/${missingId}`).send({
        status: 'Interview',
      });
      assert.equal(notFoundRes.status, 404);
    }
  });

  it('enforces cross-user data isolation and returns 404 for another user’s record', async () => {
    const { agent: alice } = await registerAgent('Alice', 'alice@example.com');
    const { agent: bob } = await registerAgent('Bob', 'bob@example.com');

    const aliceCreate = await alice.post('/api/applications').send({
      companyName: 'Atlassian',
      jobRole: 'Software Engineer',
      status: 'Interview',
    });
    const aliceAppId = aliceCreate.body.data.application._id;

    await bob.post('/api/applications').send({
      companyName: 'Vercel',
      jobRole: 'Frontend Engineer',
      status: 'Applied',
    });

    // Bob's list & stats must exclude Alice's record
    const bobList = await bob.get('/api/applications');
    assert.equal(bobList.status, 200);
    assert.equal(bobList.body.count, 1);
    assert.equal(bobList.body.data.applications[0].companyName, 'Vercel');

    const bobStats = await bob.get('/api/applications/stats');
    assert.equal(bobStats.status, 200);
    assert.equal(bobStats.body.data.stats.total, 1);
    assert.equal(bobStats.body.data.stats.Applied, 1);
    assert.equal(bobStats.body.data.stats.Interview, 0);

    // Bob cannot view, edit, or delete Alice's application (all return 404)
    const bobGet = await bob.get(`/api/applications/${aliceAppId}`);
    assert.equal(bobGet.status, 404);

    const bobPut = await bob.put(`/api/applications/${aliceAppId}`).send({ status: 'Rejected' });
    assert.equal(bobPut.status, 404);

    const bobDelete = await bob.delete(`/api/applications/${aliceAppId}`);
    assert.equal(bobDelete.status, 404);

    // Alice's record remains intact
    const aliceCheck = await alice.get(`/api/applications/${aliceAppId}`);
    assert.equal(aliceCheck.status, 200);
    assert.equal(aliceCheck.body.data.application.status, 'Interview');
  });

  it('supports search, status filtering, jobType filtering, date sorting, and empty results', async () => {
    const { agent } = await registerAgent('Alice', 'alice@example.com');

    await agent.post('/api/applications').send({
      companyName: 'Google',
      jobRole: 'STEP Intern',
      jobType: 'Internship',
      status: 'Assessment',
      applicationDate: '2026-01-10',
    });
    await agent.post('/api/applications').send({
      companyName: 'Microsoft',
      jobRole: 'Software Engineer',
      jobType: 'Full-time',
      status: 'Interview',
      applicationDate: '2026-03-15',
    });
    await agent.post('/api/applications').send({
      companyName: 'Razorpay',
      jobRole: 'Backend Intern',
      jobType: 'Internship',
      status: 'Applied',
      applicationDate: '2026-02-20',
    });

    // Search by companyName or jobRole (case-insensitive)
    const searchRoleRes = await agent.get('/api/applications?search=intern');
    assert.equal(searchRoleRes.status, 200);
    assert.equal(searchRoleRes.body.count, 2);

    const searchCompanyRes = await agent.get('/api/applications?search=micro');
    assert.equal(searchCompanyRes.status, 200);
    assert.equal(searchCompanyRes.body.count, 1);
    assert.equal(searchCompanyRes.body.data.applications[0].companyName, 'Microsoft');

    // Empty search result returns 200 with empty array
    const emptySearchRes = await agent.get('/api/applications?search=NonExistentCorp');
    assert.equal(emptySearchRes.status, 200);
    assert.equal(emptySearchRes.body.count, 0);
    assert.deepEqual(emptySearchRes.body.data.applications, []);

    // Filter by status
    const statusRes = await agent.get('/api/applications?status=Assessment');
    assert.equal(statusRes.status, 200);
    assert.equal(statusRes.body.count, 1);
    assert.equal(statusRes.body.data.applications[0].companyName, 'Google');

    // Filter by jobType
    const typeRes = await agent.get('/api/applications?jobType=Internship');
    assert.equal(typeRes.status, 200);
    assert.equal(typeRes.body.count, 2);

    // Date sorting: newest (default) vs oldest
    const newestRes = await agent.get('/api/applications?sort=newest');
    assert.equal(newestRes.status, 200);
    assert.deepEqual(
      newestRes.body.data.applications.map((a) => a.companyName),
      ['Microsoft', 'Razorpay', 'Google']
    );

    const oldestRes = await agent.get('/api/applications?sort=oldest');
    assert.equal(oldestRes.status, 200);
    assert.deepEqual(
      oldestRes.body.data.applications.map((a) => a.companyName),
      ['Google', 'Razorpay', 'Microsoft']
    );

    // Reject invalid filter and sort query params with 400
    assert.equal((await agent.get('/api/applications?status=Unknown')).status, 400);
    assert.equal((await agent.get('/api/applications?jobType=Freelance')).status, 400);
    assert.equal((await agent.get('/api/applications?sort=randomField')).status, 400);
  });

  it('calculates dashboard statistics accurately via MongoDB aggregation', async () => {
    const { agent } = await registerAgent('Alice', 'alice@example.com');

    const records = [
      { companyName: 'C1', jobRole: 'R1', status: 'Applied', applicationDate: '2026-01-01' },
      { companyName: 'C2', jobRole: 'R2', status: 'Applied', applicationDate: '2026-01-02' },
      { companyName: 'C3', jobRole: 'R3', status: 'Assessment', applicationDate: '2026-01-03' },
      { companyName: 'C4', jobRole: 'R4', status: 'Interview', applicationDate: '2026-01-04' },
      { companyName: 'C5', jobRole: 'R5', status: 'Selected', applicationDate: '2026-01-05' },
      { companyName: 'C6', jobRole: 'R6', status: 'Rejected', applicationDate: '2026-01-06' },
    ];

    for (const record of records) {
      const res = await agent.post('/api/applications').send(record);
      assert.equal(res.status, 201);
    }

    const statsRes = await agent.get('/api/applications/stats');
    assert.equal(statsRes.status, 200);
    assert.deepEqual(statsRes.body.data.stats, {
      total: 6,
      Applied: 2,
      Assessment: 1,
      Interview: 1,
      Selected: 1,
      Rejected: 1,
    });
    assert.equal(statsRes.body.data.recentApplications.length, 5);
    assert.equal(statsRes.body.data.recentApplications[0].companyName, 'C6');
  });
});
