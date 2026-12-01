const { test } = require('node:test');
const assert = require('node:assert/strict');
const yup = require('yup');
const { jwtDecode } = require('jwt-decode');

test('login rejects invalid email and empty password', async () => {
  const schema = yup.object({ email: yup.string().email().required(), password: yup.string().required() });
  await assert.rejects(schema.validate({ email: 'invalid', password: '' }));
  await schema.validate({ email: 'client@example.test', password: 'example-password' });
});

test('JWT payload can be decoded for UI identity (not signature verification)', () => {
  const encode = x => Buffer.from(JSON.stringify(x)).toString('base64url');
  const token = [encode({ alg: 'HS256', typ: 'JWT' }), encode({ id: 'test-id', role: 'CLIENTE' }), 'fixture'].join('.');
  assert.equal(jwtDecode(token).role, 'CLIENTE');
});
