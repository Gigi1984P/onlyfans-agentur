import { Inngest } from 'inngest';

export const inngest = new Inngest({
  id: 'onlyfans-agentur',
  eventKey: process.env.INNGEST_EVENT_KEY,
});

// Define event types
export type Events = {
  'tenant/created': {
    data: { tenantId: number; clerkId: string; email: string };
  };
  'weekly-report/run': {
    data: { tenantId: number };
  };
  'contract/expire-warning': {
    data: { contractId: number; daysLeft: number };
  };
  'subscription/trial-ending': {
    data: { tenantId: number; daysLeft: number };
  };
  'revolut/webhook': {
    data: Record<string, unknown>;
  };
  'email.sequence.trigger': {
    data: {
      sequenceId: number;
      tenantId: number;
      email: string;
      name?: string;
      metadata?: Record<string, unknown>;
    };
  };
  'creator/onboarding': {
    data: {
      creatorId: number;
      tenantId: number;
      email: string;
      displayName: string;
    };
  };
};
