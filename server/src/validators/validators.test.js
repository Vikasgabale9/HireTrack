import test from 'node:test';
import assert from 'node:assert/strict';
import { registerSchema, loginSchema } from './auth.validator.js';
import { applicationSchema } from './application.validator.js';
import { interviewSchema, interviewUpdateSchema } from './interview.validator.js';
import { profileSchema, passwordSchema } from './user.validator.js';

test('registration schema accepts valid registration details', () => {
  const result = registerSchema.safeParse({
    name: 'Test User',
    email: 'test@example.com',
    password: 'strong-password-123'
  });
  assert.equal(result.success, true);
});

test('registration schema rejects short passwords and invalid email', () => {
  assert.equal(registerSchema.safeParse({
    name: 'Test User', email: 'not-an-email', password: 'short'
  }).success, false);
});

test('login schema requires a valid email and password', () => {
  assert.equal(loginSchema.safeParse({ email: 'test@example.com', password: 'secret' }).success, true);
  assert.equal(loginSchema.safeParse({ email: 'bad', password: '' }).success, false);
});

test('application schema requires company and role', () => {
  assert.equal(applicationSchema.safeParse({ company: 'Example Inc', role: 'Engineer' }).success, true);
  assert.equal(applicationSchema.safeParse({ company: '', role: 'Engineer' }).success, false);
});

test('application schema accepts Withdrawn status', () => {
  assert.equal(applicationSchema.safeParse({
    company: 'Example Inc', role: 'Engineer', status: 'Withdrawn'
  }).success, true);
});

test('interview schema requires parent application and scheduled date', () => {
  assert.equal(interviewSchema.safeParse({
    applicationId: '507f1f77bcf86cd799439011',
    scheduledAt: '2026-12-20T10:00:00.000Z'
  }).success, true);
  assert.equal(interviewSchema.safeParse({ applicationId: 'abc' }).success, false);
});

test('interview update schema permits partial updates', () => {
  assert.equal(interviewUpdateSchema.safeParse({ status: 'Completed' }).success, true);
  assert.equal(interviewUpdateSchema.safeParse({ status: 'Unknown' }).success, false);
});

test('profile schema rejects empty updates', () => {
  assert.equal(profileSchema.safeParse({ name: 'Updated Name' }).success, true);
  assert.equal(profileSchema.safeParse({}).success, false);
});

test('password schema enforces a minimum new password length', () => {
  assert.equal(passwordSchema.safeParse({
    currentPassword: 'old-password', newPassword: 'new-password-123'
  }).success, true);
  assert.equal(passwordSchema.safeParse({
    currentPassword: 'old-password', newPassword: 'short'
  }).success, false);
});

import { forgotPasswordSchema, verifyOtpSchema, resetPasswordSchema } from './password-reset.validator.js';

test('forgot password requires a valid email', () => {
  assert.equal(forgotPasswordSchema.safeParse({ email: 'person@example.com' }).success, true);
  assert.equal(forgotPasswordSchema.safeParse({ email: 'invalid' }).success, false);
});

test('OTP verification requires a six to eight digit code', () => {
  assert.equal(verifyOtpSchema.safeParse({ email: 'person@example.com', otp: '123456' }).success, true);
  assert.equal(verifyOtpSchema.safeParse({ email: 'person@example.com', otp: '12ab56' }).success, false);
});

test('password reset requires a reset token and strong-enough password', () => {
  assert.equal(resetPasswordSchema.safeParse({ email: 'person@example.com', resetToken: 'x'.repeat(32), newPassword: 'newpassword1' }).success, true);
  assert.equal(resetPasswordSchema.safeParse({ email: 'person@example.com', resetToken: 'x', newPassword: 'short' }).success, false);
});
