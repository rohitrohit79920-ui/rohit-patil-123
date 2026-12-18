# HerbVision AI Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: Any unmatched path under `/databases/{database}/documents` is denied for both read and write.
2. **Owner Isolation & Verified Identity**: All user-owned documents (`/users/{userId}/private/{docId}`, `/users/{userId}/favorites/{favoriteId}`, `/users/{userId}/identifications/{identificationId}`) require `request.auth != null`, `request.auth.token.email_verified == true`, and `request.auth.uid == userId`.
3. **PII Isolation**: User email and display name reside strictly in `/users/{userId}/private/profile` and are readable/writable only by the owning user.
4. **Immortal & Server-Controlled Fields**: `userId`/`uid` and `createdAt` are immutable on update. `createdAt` must equal `request.time` on create, and `updatedAt` must equal `request.time` on update.
5. **Bounded Payloads & Anti-Shadow-Write**: Every write is gated by `isValid[Entity](incoming())`, requiring exact `keys().hasAll(...)` and `keys().hasOnly(...)` on create, and `affectedKeys().hasOnly(...)` on update, with strict `.size()` limits on all strings and lists.
6. **Public Botanical Catalog Integrity**: `/plants/{plantId}` allows public `get` and `list` only when `resource.data.isPublished == true`. Only verified admins can create, update, or delete catalog entries.
7. **Secure List Queries**: Every `allow list` block explicitly evaluates `resource.data` (e.g., `resource.data.userId == request.auth.uid` or `resource.data.isPublished == true`) rather than delegating filtering to client code.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Favorite Write**: Anonymous user attempting to `create` `/users/userA/favorites/tulsi`.
2. **Unverified Email Write**: Signed-in user with `email_verified: false` attempting to `create` `/users/userA/favorites/tulsi`.
3. **Cross-User Identity Spoofing**: User B (`uid: userB`) attempting to `create` `/users/userA/favorites/tulsi` with `userId: "userB"`.
4. **Payload Owner Spoofing**: User A (`uid: userA`) attempting to `create` `/users/userA/favorites/tulsi` with `userId: "userB"`.
5. **Shadow Ghost Field Injection**: User A creating a favorite with an extra field `isAdmin: true` or `verified: true`.
6. **Path ID Poisoning**: User A attempting to `create` `/users/userA/favorites/bad..id$with/slashes` or a 200-character ID.
7. **Resource Exhaustion (1MB String)**: User A attempting to `create` an identification record with a 50,000-char `description`.
8. **Unbounded Array Injection**: User A attempting to `create` an identification record with 50 items in `traditionalUses` (limit is 15).
9. **Client Timestamp Forgery**: User A attempting to `create` a favorite with a backdated client timestamp instead of `request.time`.
10. **Immutable Field Mutation**: User A attempting to `update` `createdAt` or `userId` on an existing favorite.
11. **PII Cross-Read**: User B attempting to `get` `/users/userA/private/profile`.
12. **Unpublished Catalog Scrape / Non-Admin Catalog Write**: Non-admin User A attempting to `create` or `update` `/plants/tulsi` or `list` unpublished plants.
