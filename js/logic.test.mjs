import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeRoute,
  getRouteMeta,
  normalizeTheme,
  isContactFormComplete,
  validateContactForm,
} from './logic.js';

test('normalizeRoute handles valid, trailing-slash, query, hash, and unknown paths', () => {
  assert.equal(normalizeRoute('/'), '/');
  assert.equal(normalizeRoute('/skills/'), '/skills');
  assert.equal(normalizeRoute('/projects?ref=hero#paynext'), '/projects');
  assert.equal(normalizeRoute('/unknown-page'), '/');
  assert.equal(normalizeRoute(''), '/');
});

test('getRouteMeta returns metadata for known and fallback routes', () => {
  assert.equal(getRouteMeta('/education').navLabel, 'Education');
  assert.equal(getRouteMeta('/nonexistent').navLabel, 'Home');
});

test('normalizeTheme defaults to dark unless explicitly light', () => {
  assert.equal(normalizeTheme('light'), 'light');
  assert.equal(normalizeTheme('dark'), 'dark');
  assert.equal(normalizeTheme(null), 'dark');
  assert.equal(normalizeTheme('sepia'), 'dark');
});

test('isContactFormComplete checks non-whitespace across all required fields', () => {
  assert.equal(
    isContactFormComplete({ name: 'Ada', email: 'ada@example.com', subject: 'Hi', message: 'Hello' }),
    true,
  );
  assert.equal(
    isContactFormComplete({ name: '   ', email: 'ada@example.com', subject: 'Hi', message: 'Hello' }),
    false,
  );
});

test('validateContactForm validates email, lengths, and honeypot', () => {
  const empty = validateContactForm({ name: '', email: '', subject: '', message: '', company: '' });
  assert.equal(empty.valid, false);
  assert.equal(empty.errors.name, 'Please enter your name.');
  assert.equal(empty.errors.email, 'Please enter your email address.');
  assert.equal(empty.errors.subject, 'Please enter a subject.');
  assert.equal(empty.errors.message, 'Please enter a message.');

  const badEmail = validateContactForm({
    name: 'Nur',
    email: 'invalid-email',
    subject: 'Role',
    message: 'Details',
    company: 'SpamCorp',
  });
  assert.equal(badEmail.valid, false);
  assert.equal(badEmail.errors.email, 'Please enter a valid email address.');
  assert.equal(badEmail.honeypotTriggered, true);

  const ok = validateContactForm({
    name: 'Alex',
    email: 'alex@company.com',
    subject: 'WordPress project',
    message: 'Would love to collaborate.',
    company: '',
  });
  assert.equal(ok.valid, true);
  assert.equal(ok.honeypotTriggered, false);
});
