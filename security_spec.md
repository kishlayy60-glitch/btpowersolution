# Security Specification & Threat Model — Solar Project Management

## 1. Data Invariants & Boundary Contracts

1. **Company Isolation**: Every resource (`projects`, `tasks`, `workUpdates`, `notifications`, `activityLogs`) must belong to an authenticated company. Users can only read/write documents where `companyId` matches their verified organization.
2. **Role Enforcement**:
   - Only `role === 'boss'` can create, modify projects, create tasks, alter task weights, assign workers, reopen tasks, or manage worker profiles.
   - Workers (`role === 'worker'`) can only update task status (`pending`, `in_progress`, `completed`), submit `workUpdates`, and mark personal notifications as read.
3. **Task Weight Invariants**:
   - Task weights are positive numbers strictly within 0%–100%. Total project task weights sum to 100% on finalized projects. Workers can NEVER alter task weights.
4. **Identity & Audit Integrity**:
   - `createdBy`, `workerId`, or `actorId` must match the authenticated `request.auth.uid`. No identity spoofing.
   - `createdAt` is immutable after document creation.
   - Work logs and activity logs are append-only.
5. **PII and Admin Doc Protection**:
   - The `/admins/{userId}` collection contains privileged admin mappings and can only be modified by existing verified admins.

---

## 2. The "Dirty Dozen" Adversarial Attack Payloads

1. **Payload 1: Privilege Escalation on Profile Creation**
   - *Attack*: Worker attempts to register with `{ "role": "boss", "uid": "worker123" }`.
   - *Expected*: Denied unless caller is already in `/admins/`.
2. **Payload 2: Task Weight Alteration by Worker**
   - *Attack*: Worker sends `{ "weight": 90 }` to artificially manipulate project progress.
   - *Expected*: Denied. Only admins can alter task completion weight.
3. **Payload 3: Cross-Tenant Project Snooping**
   - *Attack*: User from company `comp-A` queries `/projects/` with `companyId == 'comp-B'`.
   - *Expected*: Denied by company boundary isolation.
4. **Payload 4: Identity Spoofing on Work Update**
   - *Attack*: Worker `worker-1` submits a work report with `"workerId": "worker-2"`.
   - *Expected*: Denied because `incoming().workerId != request.auth.uid`.
5. **Payload 5: Denial-of-Wallet Long String Injection**
   - *Attack*: Attacker sends a 500KB string in `title` or `instructions` to exhaust database quota.
   - *Expected*: Denied via `data.title.size() <= 150` and `isValidId()` guards.
6. **Payload 6: Ghost Field / Shadow Update**
   - *Attack*: Worker updates task with `{ "status": "completed", "isApprovedByBoss": true }`.
   - *Expected*: Denied via `.affectedKeys().hasOnly(['status', 'partialProgress', 'updatedAt'])`.
7. **Payload 7: Project Deletion by Worker**
   - *Attack*: Worker issues a `delete()` call on `/projects/{projectId}`.
   - *Expected*: Denied. Only company admin can archive/delete projects.
8. **Payload 8: Retroactive Timestamp Tampering**
   - *Attack*: Submitter backdates a late submission by sending `{ "createdAt": "2020-01-01" }`.
   - *Expected*: Denied. Server timestamp `request.time` or validated temporal format required.
9. **Payload 9: Orphan Task Creation**
   - *Attack*: Attacker inserts a task with non-existent `projectId: "fake-123"`.
   - *Expected*: Denied via relational check `exists(/databases/$(database)/documents/projects/$(incoming().projectId))`.
10. **Payload 10: Activity Log Modification/Tampering**
    - *Attack*: Worker attempts to delete or update an existing audit log entry to cover up mistakes.
    - *Expected*: Denied. Activity logs allow `create` only, no `update` or `delete`.
11. **Payload 11: Direct Project Percentage Manipulation**
    - *Attack*: Worker attempts to write `{ "weightedProgress": 100 }` directly on `/projects/{projectId}`.
    - *Expected*: Denied. Project progress can only be updated by admin or trusted server calculation.
12. **Payload 12: Notification Hijacking**
    - *Attack*: Attacker modifies notifications belonging to another worker.
    - *Expected*: Denied. Workers can only update their own notifications (`resource.data.userId == request.auth.uid`).
