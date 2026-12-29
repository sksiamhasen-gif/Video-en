# Video BD Security Specification

## Data Invariants
1. User profiles (`/users/{userId}`) contain PII (`email`) and are strictly readable only by the owning UID or a verified admin.
2. Users can never create a profile with non-zero starting points, counters, or `status: 'blocked'`.
3. Users cannot modify immutable fields (`uid`, `email`, `referralCode`, `createdAt`) or `status`.
4. Admin privileges require either `request.auth.token.email == 'ionahed58@gmail.com'` with `request.auth.token.email_verified == true`, or a document in `/admins/{uid}`.
5. Video catalog (`/videos`), tasks (`/tasks`), and settings (`/settings`) are writable only by verified admins; regular signed-in users can list only `active == true` catalog documents.
6. Withdrawal requests (`/withdrawals`) must start with `status == 'pending'`, match the Bangladesh mobile regex `^01[3-9][0-9]{8}$`, and belong to `request.auth.uid`. Once finalized (`approved` or `rejected`), only admins may modify them.
7. Transactions (`/transactions`) and task completions (`/taskCompletions`) are immutable append-only records for non-admins and strictly scoped to `resource.data.userId == request.auth.uid` on read/list.
8. Every write validates `createdAt == request.time` (on create) and `updatedAt == request.time` (on update), plus strict `hasAll` / `hasOnly` and string size bounds.

## Dirty Dozen Adversarial Payloads
1. **Self-Granted Points on Registration**: `POST /users/{uid}` with `{ points: 99999 }` -> DENIED.
2. **Shadow Admin Flag**: `POST /users/{uid}` with `{ isAdmin: true, role: 'admin' }` -> DENIED.
3. **Unverified Admin Email Spoof**: Request with `email: 'ionahed58@gmail.com'`, `email_verified: false` reading `/users` -> DENIED.
4. **Cross-User PII Read**: Regular user A doing `GET /users/{userB}` -> DENIED.
5. **Unbounded List Scraping**: Regular user doing `LIST /withdrawals` without `where('userId', '==', uid)` -> DENIED.
6. **Self-Approved Withdrawal**: Regular user creating `/withdrawals/{id}` with `status: 'approved'` -> DENIED.
7. **Invalid Phone Injection**: Creating withdrawal with `accountNumber: '12345'` -> DENIED.
8. **Terminal State Tampering**: Regular user updating withdrawal from `rejected` back to `pending` -> DENIED.
9. **Unauthorized Video Injection**: Non-admin creating `/videos/{id}` -> DENIED.
10. **Forged Transaction for Another User**: Regular user creating `/transactions/{id}` with `userId: otherUid` -> DENIED.
11. **Oversized ID Poisoning**: Creating document with 200-char ID or invalid characters -> DENIED.
12. **Timestamp Forgery**: Creating a transaction with `createdAt: '2020-01-01T00:00:00Z'` instead of `request.time` -> DENIED.
