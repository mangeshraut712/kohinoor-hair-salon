import assert from 'node:assert/strict';
import test from 'node:test';

import { buildTelLink, buildWhatsAppLink } from '../src/lib/whatsapp.ts';

// E.164 allows at most 15 digits, country code included. Two numbers typed
// into one config field used to be joined into a 20-digit "number" and
// rendered as a tel:/wa.me link that dials nobody.
const TWO_NUMBERS = '+91 97640 48382 / +91 98765 43210';

test('a field holding two phone numbers yields no link', () => {
  assert.equal(buildTelLink(TWO_NUMBERS), null);
  assert.equal(buildWhatsAppLink(TWO_NUMBERS, 'hi'), null);
});

test('15 digits is the longest accepted number, 16 is rejected', () => {
  assert.equal(buildTelLink('+123456789012345'), 'tel:+123456789012345');
  assert.equal(buildWhatsAppLink('+123456789012345', 'hi'), 'https://wa.me/123456789012345?text=hi');
  assert.equal(buildTelLink('+1234567890123456'), null);
  assert.equal(buildWhatsAppLink('+1234567890123456', 'hi'), null);
});

test('a normal Indian number with country code still builds links', () => {
  assert.equal(buildTelLink('+91 97640 48382'), 'tel:+919764048382');
});
