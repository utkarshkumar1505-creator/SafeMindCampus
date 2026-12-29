import assert from 'node:assert/strict';

const BASE = process.env.TEST_BASE_URL || 'http://localhost:3001';

function getCookieHeader(res) {
  const raw = res.headers.getSetCookie?.() || [];
  return raw.map((c) => c.split(';')[0]).join('; ');
}

async function run() {
  // 1. Healthcheck & Security Headers
  const health = await fetch(`${BASE}/api/health`);
  assert.equal(health.status, 200);
  assert.equal(health.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(health.headers.get('x-frame-options'), 'DENY');
  const csp = health.headers.get('content-security-policy');
  assert.ok(csp, 'CSP header must be present');
  const scriptSrc = csp.match(/script-src\s+([^;]+)/i)?.[1] || '';
  assert.ok(scriptSrc.includes("'self'"), 'script-src must allow self');
  assert.ok(!scriptSrc.includes("'unsafe-inline'"), "script-src must not contain 'unsafe-inline'");

  // 2. Unauthenticated access to private endpoints must return 401
  for (const route of ['/api/journal', '/api/mood', '/api/conversations', '/api/account/export']) {
    const res = await fetch(`${BASE}${route}`);
    assert.equal(res.status, 401, `${route} must require auth`);
  }

  // 2b. Reject weak passwords and invalid input types
  const weakPw = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `weak_${Date.now()}@test.ac.in`, password: 'short', name: 'Test' }),
  });
  assert.equal(weakPw.status, 400, 'Weak password must be rejected');

  const lettersOnlyPw = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `weak2_${Date.now()}@test.ac.in`, password: 'onlyletters', name: 'Test' }),
  });
  assert.equal(lettersOnlyPw.status, 400, 'Password without numbers must be rejected');

  const nonStringEmail = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: ['not-a-string'], password: 'password123', name: 'Test' }),
  });
  assert.equal(nonStringEmail.status, 400, 'Non-string email must be rejected');

  // 3. Register User A and User B
  const ts = Date.now();
  const regA = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `usera_${ts}@test.ac.in`, password: 'password123', name: 'Aarav' }),
  });
  assert.equal(regA.status, 201);
  const regAJson = await regA.json();
  assert.equal(regAJson.user.emailVerified, false, 'New email account must start unverified');
  const cookieA = getCookieHeader(regA);

  // Google sign-in endpoint must not accept mock email-only payloads
  const configRes = await fetch(`${BASE}/api/config`);
  assert.equal(configRes.status, 200);
  const blockedGoogle = await fetch(`${BASE}/api/auth/google`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `usera_${ts}@test.ac.in`, name: 'Aarav' }),
  });
  assert.ok(
    blockedGoogle.status === 400 || blockedGoogle.status === 403 || blockedGoogle.status === 409,
    'Google login must reject mock payloads without a verified ID token'
  );

  // Verify email token succeeds and marks account verified
  if (regAJson.devVerificationToken) {
    const verifyRes = await fetch(`${BASE}/api/auth/verify-email`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: regAJson.devVerificationToken }),
    });
    assert.equal(verifyRes.status, 200);
    const verifyJson = await verifyRes.json();
    assert.equal(verifyJson.user.emailVerified, true, 'Email verification must set emailVerified to true');
  }

  const regB = await fetch(`${BASE}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `userb_${ts}@test.ac.in`, password: 'password123', name: 'Diya' }),
  });
  assert.equal(regB.status, 201);
  const cookieB = getCookieHeader(regB);

  // Verify login still works via email blind index
  const loginA = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `usera_${ts}@test.ac.in`, password: 'password123' }),
  });
  assert.equal(loginA.status, 200, 'Login must still work with hashed email lookup');
  const loginAJson = await loginA.json();
  assert.equal(loginAJson.user.email, `usera_${ts}@test.ac.in`, 'Decrypted email must match');
  assert.equal(loginAJson.user.name, 'Aarav', 'Decrypted name must match');

  // 4. User A creates a private journal entry & mood; User B cannot see or delete it
  const jRes = await fetch(`${BASE}/api/journal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookieA },
    body: JSON.stringify({ title: 'Secret note', content: 'Only Aarav should read this' }),
  });
  assert.equal(jRes.status, 201);
  const jData = await jRes.json();

  const moodRes = await fetch(`${BASE}/api/mood`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookieA },
    body: JSON.stringify({ moodScore: 3, moodLabel: 'Steady', note: 'Private mood reflection' }),
  });
  assert.equal(moodRes.status, 201);
  const moodList = await fetch(`${BASE}/api/mood`, { headers: { Cookie: cookieA } });
  const moodJson = await moodList.json();
  assert.equal(moodJson.entries[0].note, 'Private mood reflection', 'Mood note must decrypt cleanly on read');

  const bList = await fetch(`${BASE}/api/journal`, { headers: { Cookie: cookieB } });
  const bData = await bList.json();
  assert.equal(bData.entries.length, 0, 'User B must not see User A journal entries');

  const bDel = await fetch(`${BASE}/api/journal/${jData.entry.id}`, {
    method: 'DELETE',
    headers: { Cookie: cookieB },
  });
  assert.equal(bDel.status, 404, 'User B must not delete User A journal entry');

  // 5. Forum anonymity check (no author_id or email exposed)
  const postRes = await fetch(`${BASE}/api/forum`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookieA },
    body: JSON.stringify({ title: 'Exam stress test topic', category: 'Exams', body: 'Testing anonymous forum privacy.' }),
  });
  assert.equal(postRes.status, 201);
  const { post } = await postRes.json();

  const forumList = await fetch(`${BASE}/api/forum`, { headers: { Cookie: cookieB } });
  const forumJson = await forumList.json();
  const seenByB = forumJson.posts.find((p) => p.id === post.id);
  assert.ok(seenByB);
  assert.equal(seenByB.isExample, false, 'User-created post must not be marked as an example');
  assert.equal(forumJson.posts.some((p) => p.isExample === true), true, 'Built-in starter posts must be labeled as examples');
  assert.equal(seenByB.isMine, false);
  assert.equal('author_id' in seenByB, false, 'author_id must never be exposed');
  assert.equal('email' in seenByB, false, 'email must never be exposed');

  // Clean up test post as User A
  const delPost = await fetch(`${BASE}/api/forum/${post.id}`, { method: 'DELETE', headers: { Cookie: cookieA } });
  assert.equal(delPost.status, 200);

  // 5b. Create a therapy request, forum post, and reply to verify export & account deletion coverage
  const tiRes = await fetch(`${BASE}/api/therapy-intake`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookieA },
    body: JSON.stringify({
      name: 'Aarav',
      email: `usera_${ts}@test.ac.in`,
      concerns: 'Dealing with semester stress and looking for future support options.',
      preferredSpecialisation: 'Academic stress & anxiety',
      availability: 'Weekday evenings (6–9 PM IST)',
      urgency: 'Within this week',
    }),
  });
  assert.equal(tiRes.status, 201);

  const fpRes = await fetch(`${BASE}/api/forum`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookieA },
    body: JSON.stringify({ title: 'Export delete test topic', category: 'Exams', body: 'Checking export and erasure.' }),
  });
  assert.equal(fpRes.status, 201);
  const { post: fpPost } = await fpRes.json();

  const frRes = await fetch(`${BASE}/api/forum/${fpPost.id}/replies`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookieA },
    body: JSON.stringify({ body: 'Self reply for deletion check.' }),
  });
  assert.equal(frRes.status, 201);

  // 6. Export & Delete Account for both test users
  const expA = await fetch(`${BASE}/api/account/export`, { headers: { Cookie: cookieA } });
  assert.equal(expA.status, 200);
  const expJson = await expA.json();
  assert.equal(expJson.journalEntries.length, 1);
  assert.equal(expJson.therapyRequests.length, 1, 'Export must include therapy requests');
  assert.equal(expJson.forumPosts.length, 1, 'Export must include forum posts');
  assert.equal(expJson.forumReplies.length, 1, 'Export must include forum replies');

  const delA = await fetch(`${BASE}/api/account`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Cookie: cookieA },
    body: JSON.stringify({ password: 'password123' }),
  });
  assert.equal(delA.status, 200);

  const afterDelForum = await fetch(`${BASE}/api/forum`, { headers: { Cookie: cookieB } });
  const afterDelJson = await afterDelForum.json();
  assert.equal(
    afterDelJson.posts.some((p) => p.id === fpPost.id),
    false,
    'Deleting account must remove user forum posts and replies'
  );

  // 6b. Admin dashboard authorization (401 unauthenticated, 403 non-admin)
  const adminGuest = await fetch(`${BASE}/api/admin/overview`);
  assert.equal(adminGuest.status, 401, 'Admin overview must require authentication');
  const adminStudent = await fetch(`${BASE}/api/admin/overview`, { headers: { Cookie: cookieB } });
  assert.equal(adminStudent.status, 403, 'Admin overview must deny non-admin students');

  // 6c. Password reset flow (generic response + password policy + invalidates old session)
  const forgotMissing = await fetch(`${BASE}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `nonexistent_${ts}@test.ac.in` }),
  });
  assert.equal(forgotMissing.status, 200, 'Forgot password must not enumerate non-existent accounts');

  const forgotB = await fetch(`${BASE}/api/auth/forgot-password`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `userb_${ts}@test.ac.in` }),
  });
  assert.equal(forgotB.status, 200);
  const forgotBJson = await forgotB.json();

  let passwordB = 'password123';
  if (forgotBJson.devResetToken) {
    const weakReset = await fetch(`${BASE}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: forgotBJson.devResetToken, newPassword: 'short' }),
    });
    assert.equal(weakReset.status, 400, 'Reset password must enforce password strength');

    const okReset = await fetch(`${BASE}/api/auth/reset-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: forgotBJson.devResetToken, newPassword: 'NewPassword456' }),
    });
    assert.equal(okReset.status, 200);
    passwordB = 'NewPassword456';

    const oldSessionRes = await fetch(`${BASE}/api/journal`, { headers: { Cookie: cookieB } });
    assert.equal(oldSessionRes.status, 401, 'Old sessions must be invalidated after password reset');
  }

  const loginBNew = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `userb_${ts}@test.ac.in`, password: passwordB }),
  });
  assert.equal(loginBNew.status, 200);
  const cookieBFinal = getCookieHeader(loginBNew);

  // 6d. Feedback & support form validation, honeypot, crisis detection, and admin-only access
  const badFbCat = await fetch(`${BASE}/api/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category: 'invalid', message: 'Valid message length here.' }),
  });
  assert.equal(badFbCat.status, 400, 'Invalid feedback category must be rejected');

  const shortFb = await fetch(`${BASE}/api/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category: 'feedback', message: 'Too short' }),
  });
  assert.equal(shortFb.status, 400, 'Too-short feedback message must be rejected');

  const spamFb = await fetch(`${BASE}/api/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ category: 'feedback', message: 'Spam message from bot', website: 'http://spam.example' }),
  });
  assert.equal(spamFb.status, 201);
  const spamFbJson = await spamFb.json();
  assert.equal(spamFbJson.id, null, 'Honeypot-flagged submission must not be stored');

  const crisisFb = await fetch(`${BASE}/api/feedback`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Anon',
      email: `fb_${ts}@test.ac.in`,
      college: 'Test University',
      category: 'support',
      message: 'I feel hopeless and i wanna die tonight',
    }),
  });
  assert.equal(crisisFb.status, 201);
  const crisisFbJson = await crisisFb.json();
  assert.equal(crisisFbJson.crisisDetected, true, 'Feedback crisis detection must flag distressing message');
  assert.ok(
    crisisFbJson.helplines?.some((h) => h.number.includes('14416')) &&
      crisisFbJson.helplines?.some((h) => h.number.includes('112')),
    'Crisis feedback response must include Tele-MANAS (14416) and 112'
  );

  const nonAdminPatchFb = await fetch(`${BASE}/api/admin/feedback/${crisisFbJson.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Cookie: cookieBFinal },
    body: JSON.stringify({ status: 'read' }),
  });
  assert.equal(nonAdminPatchFb.status, 403, 'Non-admin must not modify feedback status');

  const delB = await fetch(`${BASE}/api/account`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Cookie: cookieBFinal },
    body: JSON.stringify({ password: passwordB }),
  });
  assert.equal(delB.status, 200);

  // 7. Rate limit enforcement for forum replies and uppercase URL bypass prevention
  let hitReplyLimit = false;
  for (let i = 0; i < 22; i += 1) {
    const pathVariant = i % 2 === 0 ? '/api/forum/missing-id/replies' : '/API/FORUM/missing-id/REPLIES';
    const r = await fetch(`${BASE}${pathVariant}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: 'Rate limit probe' }),
    });
    if (r.status === 429) {
      hitReplyLimit = true;
      break;
    }
  }
  assert.equal(hitReplyLimit, true, 'Forum replies must be rate limited even with uppercase URL variants');

  console.log('All production API security & isolation tests passed!');
}

run();
