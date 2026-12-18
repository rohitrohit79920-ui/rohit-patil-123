/**
 * Security rules verification suite specification for HerbVision AI.
 * Verifies the "Dirty Dozen" adversarial payloads are rejected with PERMISSION_DENIED.
 */

export interface DirtyDozenCase {
  id: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  auth: { uid: string; email?: string; email_verified?: boolean } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const dirtyDozenPayloads: DirtyDozenCase[] = [
  {
    id: '01_unauthenticated_favorite_create',
    path: '/users/userA/favorites/tulsi',
    operation: 'create',
    auth: null,
    payload: { userId: 'userA', plantKey: 'tulsi', commonName: 'Tulsi' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '02_unverified_email_favorite_create',
    path: '/users/userA/favorites/tulsi',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: false },
    payload: { userId: 'userA', plantKey: 'tulsi', commonName: 'Tulsi' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '03_cross_user_path_spoofing',
    path: '/users/userA/favorites/tulsi',
    operation: 'create',
    auth: { uid: 'userB', email: 'b@example.com', email_verified: true },
    payload: { userId: 'userB', plantKey: 'tulsi', commonName: 'Tulsi' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '04_payload_uid_mismatch',
    path: '/users/userA/favorites/tulsi',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { userId: 'userB', plantKey: 'tulsi', commonName: 'Tulsi' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '05_shadow_field_injection',
    path: '/users/userA/favorites/tulsi',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'userA',
      plantKey: 'tulsi',
      commonName: 'Tulsi',
      scientificName: 'Ocimum tenuiflorum',
      family: 'Lamiaceae',
      category: 'Adaptogen',
      imageRef: 'tulsi',
      notes: '',
      isAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '06_path_id_poisoning',
    path: '/users/userA/favorites/' + 'x'.repeat(200),
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { userId: 'userA', plantKey: 'tulsi' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '07_oversized_description_exhaustion',
    path: '/users/userA/identifications/scan_1',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { userId: 'userA', description: 'A'.repeat(50000) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '08_unbounded_array_injection',
    path: '/users/userA/identifications/scan_2',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { userId: 'userA', traditionalUses: Array.from({ length: 50 }, (_, i) => `Use ${i}`) },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '09_client_timestamp_forgery',
    path: '/users/userA/favorites/neem',
    operation: 'create',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: {
      userId: 'userA',
      plantKey: 'neem',
      commonName: 'Neem',
      scientificName: 'Azadirachta indica',
      family: 'Meliaceae',
      category: 'Antimicrobial',
      imageRef: 'neem',
      notes: '',
      createdAt: '2020-01-01T00:00:00Z',
      updatedAt: '2020-01-01T00:00:00Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '10_immutable_field_update',
    path: '/users/userA/favorites/tulsi',
    operation: 'update',
    auth: { uid: 'userA', email: 'a@example.com', email_verified: true },
    payload: { userId: 'userB' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '11_pii_cross_read',
    path: '/users/userA/private/profile',
    operation: 'get',
    auth: { uid: 'userB', email: 'b@example.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: '12_non_admin_catalog_write',
    path: '/plants/tulsi',
    operation: 'create',
    auth: { uid: 'userB', email: 'b@example.com', email_verified: true },
    payload: { id: 'tulsi', commonName: 'Hijacked', isPublished: true },
    expected: 'PERMISSION_DENIED',
  },
];
