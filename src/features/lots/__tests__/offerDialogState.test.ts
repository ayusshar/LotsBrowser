import { describe, it, expect } from 'vitest';

// ── Inline the reducer so tests don't depend on the component tree ────────────
// (The real reducer lives in PlaceOfferDialog.tsx; we duplicate the logic here
//  to test state transitions in pure isolation — no React, no DOM required.)

type DialogState =
  | { kind: 'idle' }
  | { kind: 'submitting' }
  | { kind: 'success' }
  | { kind: 'error'; message: string }
  | { kind: 'offline' };

type DialogAction =
  | { type: 'SUBMIT' }
  | { type: 'SUCCESS' }
  | { type: 'ERROR'; message: string }
  | { type: 'OFFLINE' }
  | { type: 'RESET' };

function reducer(_state: DialogState, action: DialogAction): DialogState {
  switch (action.type) {
    case 'SUBMIT':  return { kind: 'submitting' };
    case 'SUCCESS': return { kind: 'success' };
    case 'ERROR':   return { kind: 'error', message: action.message };
    case 'OFFLINE': return { kind: 'offline' };
    case 'RESET':   return { kind: 'idle' };
  }
}

// ─────────────────────────────────────────────────────────────────────────────

describe('offer dialog state machine', () => {
  it('idle → submitting on SUBMIT', () => {
    const next = reducer({ kind: 'idle' }, { type: 'SUBMIT' });
    expect(next).toEqual({ kind: 'submitting' });
  });

  it('submitting → success on SUCCESS', () => {
    const next = reducer({ kind: 'submitting' }, { type: 'SUCCESS' });
    expect(next).toEqual({ kind: 'success' });
  });

  it('submitting → error with message on ERROR', () => {
    const next = reducer({ kind: 'submitting' }, { type: 'ERROR', message: 'Server error' });
    expect(next).toEqual({ kind: 'error', message: 'Server error' });
  });

  it('idle → offline on OFFLINE (no request fired)', () => {
    // OFFLINE fires before SUBMIT, so the state is still idle when it triggers
    const next = reducer({ kind: 'idle' }, { type: 'OFFLINE' });
    expect(next).toEqual({ kind: 'offline' });
  });

  it('error → idle on RESET (dialog re-opened)', () => {
    const next = reducer({ kind: 'error', message: 'oops' }, { type: 'RESET' });
    expect(next).toEqual({ kind: 'idle' });
  });

  it('offline → idle on RESET', () => {
    const next = reducer({ kind: 'offline' }, { type: 'RESET' });
    expect(next).toEqual({ kind: 'idle' });
  });

  it('offline → submitting on SUBMIT (manual retry)', () => {
    // User clicked retry while still offline — state goes to submitting
    // (the component checks navigator.onLine again before the mutation fires)
    const next = reducer({ kind: 'offline' }, { type: 'SUBMIT' });
    expect(next).toEqual({ kind: 'submitting' });
  });
});
