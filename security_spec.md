# Security Specification — F TRAITEUR MAROCAIN

## 1. Data Invariants
1. Every reservation document in `/reservations/{reservationId}` must belong to a verified authenticated user (`userId == request.auth.uid` and `request.auth.token.email_verified == true`).
2. `referenceCode`, `userId`, and `createdAt` are immutable once created.
3. Clients can only create reservations with initial `status == 'En attente'` and cannot inject `adminReply`.
4. `createdAt` and `updatedAt` must strictly equal `request.time`.
5. Terminal statuses (`Confirmée`, `Annulée`) lock client-side modifications; only verified administrators can transition reservations across any status or set `adminReply`.
6. PII (`clientName`, `clientEmail`, `clientPhone`, `eventCity`) is strictly readable only by the owning `userId` or verified administrators (`isAdmin()`).
7. Document IDs must match `^[a-zA-Z0-9_\-]+$` and be `<= 128` characters.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Write**: `create` on `/reservations/res_001` with `auth: null` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: `create` with `email_verified: false` -> `PERMISSION_DENIED`.
3. **Identity Spoofing**: `create` with `userId: "victim_uid"` while `auth.uid == "attacker_uid"` -> `PERMISSION_DENIED`.
4. **Status Escalation on Create**: `create` with `status: "Confirmée"` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: `create` containing extra key `isVipDiscount: true` or `adminReply: "Gratuit"` -> `PERMISSION_DENIED`.
6. **Client Timestamp Tampering**: `create` with custom past `createdAt` instead of server `request.time` -> `PERMISSION_DENIED`.
7. **ID Poisoning**: `create` with 1.5KB document ID or invalid characters (`../admin`) -> `PERMISSION_DENIED`.
8. **Resource Exhaustion / Type Poisoning**: `create` with `notes` > 1000 chars or `selectedDishes` > 25 items or `guestCount: 99999` -> `PERMISSION_DENIED`.
9. **Cross-User PII Read / List**: `get` or `list` without `where('userId', '==', auth.uid)` by non-admin -> `PERMISSION_DENIED`.
10. **Client Admin Reply Injection on Update**: Non-admin updating `adminReply` -> `PERMISSION_DENIED`.
11. **Terminal State Bypass**: Non-admin attempting to re-open or edit a `Confirmée` or `Annulée` reservation -> `PERMISSION_DENIED`.
12. **Admin Email Spoof**: User with admin email string but `email_verified: false` -> `PERMISSION_DENIED`.
