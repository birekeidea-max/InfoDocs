# Security Specification

## Data Invariants
1. A comment must have a valid `userId`, `userName`, and `text`.
2. `totalDownloads` can only be incremented, never decremented or set to a negative value.
3. `active_sessions` must have a valid `lastSeen` timestamp.
4. Users can only delete or update their own comments (if we allowed updates, but let's stick to create/read for now).

## The Dirty Dozen Payloads
1. Attempt to create a comment with `userName` = "Admin" to spoof identity.
2. Attempt to increment `totalDownloads` by 1,000,000.
3. Attempt to delete a comment created by another user.
4. Attempt to write a comment with a 5MB text string (Denial of Wallet).
5. Attempt to set `totalDownloads` to -50.
6. Attempt to write to `stats/global` with a field `isHacker: true`.
7. Attempt to create a session with a `sessionId` that is 500 characters long.
8. Attempt to read all `active_sessions` without being signed in.
9. Attempt to create a comment without a `procedureId` in the path (Relational sync).
10. Attempt to update a comment's `createdAt` timestamp after it's been created.
11. Attempt to list comments for a procedure using a malicious path injection.
12. Attempt to write a session without a `lastSeen` server timestamp.

## Test Runner (firestore.rules.test.ts)
(Logic for these tests will be implemented in the rules)
