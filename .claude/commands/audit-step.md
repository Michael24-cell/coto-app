Audit the just-completed Coto trainer app step before moving on.

Do not edit files yet.

Be skeptical but practical.

Do not nitpick harmless implementation details unless they create:
- runtime risk
- security risk
- scope drift
- future maintenance confusion
- docs/06 mismatch
- acceptance criteria failure

Classify findings as:
- blocker: must fix before next step
- recommended fix: should fix now if small
- acceptable deferral: safe to document/leave
- no action

Workflow:
1. Read CLAUDE.md.
2. Read docs/06-implementation-notes.md.
3. Read the active step in the referenced build brief.
4. Inspect only the files changed in the completed step.
5. Check:
   - Did the step build only what the brief specified?
   - Any overbuild or future-step leakage?
   - Any auth, trainer scoping, RLS, or data security risk?
   - Any generated type or JSONB cast issue?
   - Any API route behavior that trusts user-submitted trainer_id/client_id?
   - Any unsafe use of service role/admin client?
   - Any migration/seed idempotency issue?
   - Any new lint warnings?
   - Does docs/06 accurately document real deviations?
   - Is the step safe to carry forward?
   If the step created SQL, migration, or seed data:
- Is it idempotent?
- Has it been applied to staging, or is application still pending?
- Is there a verification query?
- Does database.types.ts need regeneration?
- Does docs/06 accurately document any migration/seed decision?

Answer with:
- Safe / needs fix
- Exact issues
- Exact files needing edits
- Whether docs/06 needs an update
- Whether to handoff + /clear
- Recommended next action

Do not fix anything unless I explicitly ask.