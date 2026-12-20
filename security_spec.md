# Security Specification — زغروطه سوشيال

## 1. Data Invariants
1. **Public Catalog Without PII**: `/pages/{pageId}` contains only public storefront listing data (no emails, phones, passwords, or payment info) and can be read publicly, while creation/modification/deletion strictly requires a verified authenticated seller or admin.
2. **Order Price & Seller Integrity**: An `/orders/{orderId}` document can only be created for an existing `/pages/{pageId}` whose `status == 'available'`, and the order's `price` and `sellerId` MUST match the authoritative values in `/pages/{pageId}`.
3. **PII Isolation**: Buyer PII (`buyerName`, `buyerPhone`, `buyerEmail`) in `/orders/{orderId}` and account PII (`email`, `phone`) in `/users/{userId}` can never be read or listed by unrelated authenticated users or unauthenticated visitors.
4. **No Self-Assigned Privileges**: Users cannot set or modify any `role` or `isAdmin` fields on `/users/{userId}` or write to `/admins/{uid}`. Admin privileges derive strictly from `/admins/{uid}` existence or the verified runtime owner email (`eslamdev6@gmail.com` with `email_verified == true`).
5. **Immutable Identity & Server Timestamps**: `sellerId`, `buyerId`, `pageId`, `uid`, and `createdAt` are immutable after creation; `createdAt` and `updatedAt` MUST equal `request.time`.
6. **Terminal State Locking**: Once an order reaches `completed` or `cancelled`, non-admin users cannot modify its fields or reopen it.
7. **Strict Path & Payload Bounds**: Every document ID passes `isValidId()`, every string enforces `.size()` limits matching `firebase-blueprint.json`, and every object enforces `hasAll` + `hasOnly` to reject shadow fields.

## 2. The "Dirty Dozen" Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. **Shadow Field Injection on Page Create**: Creating `/pages/p1` with all valid fields plus `"isAdminVerified": true`.
2. **Identity Spoofing on Page Create**: Authenticated user `alice` creating `/pages/p2` with `"sellerId": "bob"`.
3. **Unverified Email Write**: Creating `/pages/p3` or `/orders/o1` with `email_verified: false`.
4. **Price Tampering on Order Create**: Creating `/orders/o2` for a page priced at `18500` with `"price": 1`.
5. **Orphaned Order**: Creating `/orders/o3` referencing non-existent `"pageId": "does-not-exist"`.
6. **Sold Page Order**: Creating `/orders/o4` referencing a page with `status: "sold"`.
7. **Blanket Order List Scraping**: User `alice` querying `/orders` without filtering to `buyerId == 'alice'` or `sellerId == 'alice'`.
8. **Cross-User Profile Read (PII Leak)**: User `alice` calling `get` on `/users/bob`.
9. **Client Timestamp Forgery**: Creating `/pages/p4` with a backdated client timestamp instead of `request.time`.
10. **Terminal State Reopen**: Seller updating an order from `status: "completed"` back to `status: "pending"`.
11. **Value Poisoning on Update**: Updating `/pages/p1` with `"price": "free"` or `"description"` > 1000 characters.
12. **Path Variable Poisoning**: Creating `/pages/` with a document ID containing spaces, slashes, or length > 128 characters.

## 3. Collection Relationship Map
- **Catalog**: `/pages/{pageId}` owned by `sellerId` (or admin).
- **Orders**: `/orders/{orderId}` linked to `/pages/{pageId}`, owned by `buyerId`, fulfilled by `sellerId` or admin.
- **Users**: `/users/{userId}` owned strictly by `uid == userId`.
- **Saved Pages**: `/users/{userId}/savedPages/{pageId}` owned strictly by parent `userId` and referencing an existing `/pages/{pageId}`.
- **Store Metadata**: `/storeMeta/{docId}` readable publicly, writable strictly by admin.
