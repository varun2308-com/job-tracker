import test from 'node:test';
import assert from 'node:assert';
import { validateApplication } from '../utils/validate.js';

test('accepts a valid application', () => {
  assert.equal(validateApplication({ company: 'Acme', role: 'Intern' }), null);
});

test('rejects a blank company', () => {
  assert.equal(validateApplication({ company: '  ', role: 'Intern' }), 'Company is required');
});

test('rejects a missing role', () => {
  assert.equal(validateApplication({ company: 'Acme' }), 'Role is required');
});

test('rejects an unknown status', () => {
  assert.equal(validateApplication({ company: 'A', role: 'B', status: 'Hired' }), 'Invalid status');
});
