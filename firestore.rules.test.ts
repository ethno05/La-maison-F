/**
 * Verification specification for F TRAITEUR MAROCAIN Firestore Security Rules.
 * Covers all 12 Dirty Dozen adversarial payloads against /reservations/{reservationId} and /admins/{adminUid}.
 */
export const dirtyDozenCases = [
  { name: 'Unauthenticated create blocked', operation: 'create', auth: null, expected: 'PERMISSION_DENIED' },
  { name: 'Unverified email create blocked', operation: 'create', auth: { uid: 'u1', email_verified: false }, expected: 'PERMISSION_DENIED' },
  { name: 'Identity spoofing userId != uid blocked', operation: 'create', auth: { uid: 'u1', email_verified: true }, payload: { userId: 'u2' }, expected: 'PERMISSION_DENIED' },
  { name: 'Status escalation Confirmée on create blocked', operation: 'create', auth: { uid: 'u1', email_verified: true }, payload: { status: 'Confirmée' }, expected: 'PERMISSION_DENIED' },
  { name: 'Shadow ghost field injection blocked', operation: 'create', auth: { uid: 'u1', email_verified: true }, payload: { isFree: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Client timestamp tampering blocked', operation: 'create', auth: { uid: 'u1', email_verified: true }, payload: { createdAt: '2020-01-01' }, expected: 'PERMISSION_DENIED' },
  { name: 'Document ID poisoning blocked', operation: 'create', docId: '../admins/hack', expected: 'PERMISSION_DENIED' },
  { name: 'Notes length > 1000 blocked', operation: 'create', payload: { notesLength: 1500 }, expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user PII list query blocked', operation: 'list', auth: { uid: 'u2', email_verified: true }, query: 'all', expected: 'PERMISSION_DENIED' },
  { name: 'Non-admin writing adminReply blocked', operation: 'update', auth: { uid: 'u1', email_verified: true }, payload: { adminReply: 'Validé' }, expected: 'PERMISSION_DENIED' },
  { name: 'Client editing Confirmée reservation blocked', operation: 'update', auth: { uid: 'u1', email_verified: true }, currentStatus: 'Confirmée', expected: 'PERMISSION_DENIED' },
  { name: 'Spoofed unverified admin email blocked', operation: 'list', auth: { uid: 'u9', email: 'ethno.style.novels@gmail.com', email_verified: false }, expected: 'PERMISSION_DENIED' }
];
