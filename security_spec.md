# Security Specification — Hamro Design Studio Firestore Rules

## Data Invariants
1. **Owner Integrity**: Every `designs`, `folders`, `brandKits`, `userTemplates`, and `users/{uid}` document must have `ownerId == request.auth.uid` (or `uid == request.auth.uid`) on creation.
2. **PII Isolation**: User emails and private settings live strictly in `/users/{userId}/private/{docId}` and are readable/writable ONLY by the verified owner (`request.auth.uid == userId && request.auth.token.email_verified == true`).
3. **Private Design Confidentiality**: A design with `shareMode == 'private'` cannot be read or listed by non-owners unless their UID is explicitly in `collaboratorUids`.
4. **Master Gate for Subcollections**: `versions`, `comments`, and `presence` under `/designs/{designId}` verify parent design existence and permissions via `get(/databases/$(database)/documents/designs/$(designId))`.
5. **Immutable Audit Fields**: `ownerId`, `createdAt`, `id`, and `designId` cannot be mutated after creation.
6. **Temporal Integrity**: `createdAt == request.time` on creation; `updatedAt == request.time` on update.
7. **ID & Size Hardening**: All path IDs match `^[a-zA-Z0-9_\-]+$` (`<= 128` chars), and all strings/arrays have strict `.size()` bounds.

## The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)
1. **Unauthenticated Design Create**: Unauthenticated client attempts `POST /designs/d1` -> denied by `isVerifiedUser()`.
2. **Owner Spoofing**: User A creates `/designs/d2` with `ownerId: "userB"` -> denied by `incoming().ownerId == request.auth.uid`.
3. **Shadow Field Injection on Create**: User A creates `/designs/d3` with extra `"isAdmin": true` -> denied by `keys().hasOnly(...)`.
4. **Shadow Field Injection on Update**: Collaborator with edit access tries to update `ownerId` or `shareMode` alongside `pages` -> denied by `affectedKeys().hasOnly(['pages', 'name', 'thumbnail', 'updatedAt'])`.
5. **Unverified Email Spoofing**: Authenticated user with `email_verified: false` attempts write -> denied by `request.auth.token.email_verified == true`.
6. **Blanket List Query Scraping**: User B runs `getDocs(collection(db, 'designs'))` without owner/collaborator constraint -> denied by `allow list` evaluating `resource.data.ownerId == request.auth.uid || request.auth.uid in resource.data.collaboratorUids`.
7. **PII Leak Attempt**: User B reads `/users/userA/private/profile` -> denied by `request.auth.uid == userId`.
8. **Path ID Poisoning**: User A creates `/designs/` with 500-char ID or `/` characters -> denied by `isValidId(designId)`.
9. **Viewer Escalation**: User B on a `shareMode == 'view'` design attempts `updateDoc` on `pages` -> denied by `canEditDesign(existing())`.
10. **Orphaned Version Creation**: User A creates `/designs/nonexistent/versions/v1` -> denied by `exists(/databases/$(database)/documents/designs/$(designId))`.
11. **Comment Impersonation**: User B creates a comment with `authorId: "userA"` -> denied by `incoming().authorId == request.auth.uid`.
12. **Timestamp Backdating**: User A creates `/folders/f1` with `createdAt` set to a past client timestamp instead of `request.time` -> denied by `incoming().createdAt == request.time`.
