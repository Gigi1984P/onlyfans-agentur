import { pgTable, serial, varchar, text, timestamp, integer, boolean, jsonb, pgEnum } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const roleEnum = pgEnum('role', ['saas_admin', 'agency_admin', 'agency_manager', 'agency_operator']);
export const taskStatusEnum = pgEnum('task_status', ['todo', 'in_progress', 'done', 'cancelled']);
export const taskPriorityEnum = pgEnum('task_priority', ['low', 'medium', 'high']);
export const subscriptionStatusEnum = pgEnum('subscription_status', ['active', 'trial', 'past_due', 'cancelled']);

// Tenants = Agenturen
export const tenants = pgTable('tenants', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  planId: integer('plan_id').references(() => plans.id),
  revolutCustomerId: varchar('revolut_customer_id', { length: 255 }),
  revolutSubscriptionId: varchar('revolut_subscription_id', { length: 255 }),
  stripeCustomerId: varchar('stripe_customer_id', { length: 255 }),
  stripeSubscriptionId: varchar('stripe_subscription_id', { length: 255 }),
  subscriptionStatus: subscriptionStatusEnum('subscription_status').default('trial'),
  trialEndsAt: timestamp('trial_ends_at'),
  // CRM fields
  contactEmail: varchar('contact_email', { length: 255 }),
  contactPhone: varchar('contact_phone', { length: 50 }),
  address: text('address'),
  tags: jsonb('tags').default([]),
  crmStatus: varchar('crm_status', { length: 50 }).default('prospect'), // prospect, active, churned, paused
  mrr: integer('mrr').default(0), // Monthly Recurring Revenue in cents
  lifetimeValue: integer('lifetime_value').default(0), // in cents
  churnedAt: timestamp('churned_at'),
  nextBillingAt: timestamp('next_billing_at'),
  notes: text('notes'),
  customDomain: varchar('custom_domain', { length: 255 }).unique(),
  // White-Label Branding
  brandColor: varchar('brand_color', { length: 7 }).default('#ec4899'),
  brandLogo: text('brand_logo'),
  brandName: varchar('brand_name', { length: 255 }),
  favicon: text('favicon'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const tenantsRelations = relations(tenants, ({ one, many }) => ({
  plan: one(plans, { fields: [tenants.planId], references: [plans.id] }),
  users: many(users),
  creators: many(creators),
  tasks: many(tasks),
  contentCalendar: many(contentCalendar),
  chatTemplates: many(chatTemplates),
  analytics: many(analytics),
}));

// Users = Mitglieder einer Agentur
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  clerkId: varchar('clerk_id', { length: 255 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }),
  role: roleEnum('role').default('agency_operator').notNull(),
  isActive: boolean('is_active').default(true),
  twoFactorEnabled: boolean('two_factor_enabled').default(true),
  twoFactorCode: varchar('two_factor_code', { length: 6 }),
  twoFactorCodeExpiresAt: timestamp('two_factor_code_expires_at'),
  twoFactorBackupCodes: jsonb('two_factor_backup_codes').default([]),
  createdAt: timestamp('created_at').defaultNow(),
});

export const usersRelations = relations(users, ({ one, many }) => ({
  tenant: one(tenants, { fields: [users.tenantId], references: [tenants.id] }),
  assignedTasks: many(tasks, { relationName: 'assignedTasks' }),
  createdTasks: many(tasks, { relationName: 'createdTasks' }),
  createdCalendar: many(contentCalendar),
  createdTemplates: many(chatTemplates),
  chatSessions: many(chatSessions),
}));

// Creators = Influencer-Creator, die die Agentur betreut
export const creators = pgTable('creators', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  displayName: varchar('display_name', { length: 255 }).notNull(),
  onlyfansUsername: varchar('onlyfans_username', { length: 255 }),
  email: varchar('email', { length: 255 }),
  notes: text('notes'),
  revenueShare: integer('revenue_share').default(50), // Prozent
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const creatorsRelations = relations(creators, ({ one, many }) => ({
  tenant: one(tenants, { fields: [creators.tenantId], references: [tenants.id] }),
  tasks: many(tasks),
  contentCalendar: many(contentCalendar),
  chatTemplates: many(chatTemplates),
  analytics: many(analytics),
  chatSessions: many(chatSessions),
  accessTokens: many(creatorAccessTokens),
}));

// Content Calendar
export const contentCalendar = pgTable('content_calendar', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  scheduledFor: timestamp('scheduled_for').notNull(),
  platform: varchar('platform', { length: 50 }).default('onlyfans'),
  status: varchar('status', { length: 50 }).default('planned'),
  mediaUrls: jsonb('media_urls').default([]),
  createdBy: integer('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
});

export const contentCalendarRelations = relations(contentCalendar, ({ one }) => ({
  tenant: one(tenants, { fields: [contentCalendar.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [contentCalendar.creatorId], references: [creators.id] }),
  createdByUser: one(users, { fields: [contentCalendar.createdBy], references: [users.id] }),
}));

// Tasks / To-Dos
export const tasks = pgTable('tasks', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  status: taskStatusEnum('status').default('todo'),
  priority: taskPriorityEnum('priority').default('medium'),
  assignedTo: integer('assigned_to').references(() => users.id),
  dueDate: timestamp('due_date'),
  completedAt: timestamp('completed_at'),
  createdBy: integer('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
});

export const tasksRelations = relations(tasks, ({ one }) => ({
  tenant: one(tenants, { fields: [tasks.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [tasks.creatorId], references: [creators.id] }),
  assignedUser: one(users, { fields: [tasks.assignedTo], references: [users.id] }),
  createdByUser: one(users, { fields: [tasks.createdBy], references: [users.id] }),
}));

// Chat Templates
export const chatTemplates = pgTable('chat_templates', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id),
  name: varchar('name', { length: 255 }).notNull(),
  content: text('content').notNull(),
  category: varchar('category', { length: 100 }),
  isActive: boolean('is_active').default(true),
  usageCount: integer('usage_count').default(0),
  createdBy: integer('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
});

export const chatTemplatesRelations = relations(chatTemplates, ({ one }) => ({
  tenant: one(tenants, { fields: [chatTemplates.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [chatTemplates.creatorId], references: [creators.id] }),
  createdByUser: one(users, { fields: [chatTemplates.createdBy], references: [users.id] }),
}));

// Analytics (manuell eingepflegt)
export const analytics = pgTable('analytics', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  date: timestamp('date').notNull(),
  subscribers: integer('subscribers'),
  earnings: integer('earnings'), // in Cent
  messagesSent: integer('messages_sent'),
  newFans: integer('new_fans'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Plans / Tarife
export const plans = pgTable('plans', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  description: text('description'),
  priceMonthly: integer('price_monthly').notNull(), // in Cent
  priceYearly: integer('price_yearly'), // in Cent, optional
  currency: varchar('currency', { length: 3 }).default('EUR'),
  maxCreators: integer('max_creators').default(999),
  maxUsers: integer('max_users').default(999),
  maxStorage: integer('max_storage').default(100), // in GB
  features: jsonb('features').default([]), // Array von Feature-Strings
  stripePriceId: varchar('stripe_price_id', { length: 255 }),
  revolutPlanId: varchar('revolut_plan_id', { length: 255 }),
  isActive: boolean('is_active').default(true),
  sortOrder: integer('sort_order').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const plansRelations = relations(plans, ({ many }) => ({
  tenants: many(tenants),
}));

// Invites / Einladungen für Team-Mitglieder
export const invites = pgTable('invites', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  role: roleEnum('role').default('agency_operator').notNull(),
  token: varchar('token', { length: 255 }).notNull().unique(),
  invitedBy: integer('invited_by').references(() => users.id),
  expiresAt: timestamp('expires_at').notNull(),
  usedAt: timestamp('used_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const invitesRelations = relations(invites, ({ one }) => ({
  tenant: one(tenants, { fields: [invites.tenantId], references: [tenants.id] }),
  invitedByUser: one(users, { fields: [invites.invitedBy], references: [users.id] }),
}));

// Chat Sessions (für Operator Performance Tracking)
export const chatSessions = pgTable('chat_sessions', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  operatorId: integer('operator_id').references(() => users.id).notNull(),
  fanIdentifier: varchar('fan_identifier', { length: 255 }).notNull(), // z.B. Fan-Username oder ID
  status: varchar('status', { length: 50 }).default('active').notNull(), // active, closed, converted
  messagesCount: integer('messages_count').default(0),
  revenueGenerated: integer('revenue_generated').default(0), // in Cent
  firstResponseTime: integer('first_response_time'), // Sekunden bis zur ersten Antwort
  avgResponseTime: integer('avg_response_time'), // Durchschnittliche Response-Zeit in Sekunden
  startedAt: timestamp('started_at').defaultNow(),
  endedAt: timestamp('ended_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const chatSessionsRelations = relations(chatSessions, ({ one }) => ({
  tenant: one(tenants, { fields: [chatSessions.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [chatSessions.creatorId], references: [creators.id] }),
  operator: one(users, { fields: [chatSessions.operatorId], references: [users.id] }),
}));

// API Keys (für Drittanbieter-Integration)
export const apiKeys = pgTable('api_keys', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  key: varchar('key', { length: 255 }).notNull().unique(),
  permissions: jsonb('permissions').default([]), // ['creators:read', 'analytics:read', etc.]
  lastUsedAt: timestamp('last_used_at'),
  expiresAt: timestamp('expires_at'),
  isActive: boolean('is_active').default(true),
  createdBy: integer('created_by').references(() => users.id),
  createdAt: timestamp('created_at').defaultNow(),
});

// Affiliate Tracking
export const affiliates = pgTable('affiliates', {
  id: serial('id').primaryKey(),
  referrerTenantId: integer('referrer_tenant_id').references(() => tenants.id), // Wer wirbt
  referredTenantId: integer('referred_tenant_id').references(() => tenants.id).unique(), // Geworbene Agentur
  code: varchar('code', { length: 50 }).notNull().unique(),
  commissionPercent: integer('commission_percent').default(10), // z.B. 10%
  earnings: integer('earnings').default(0), // in Cent
  status: varchar('status', { length: 50 }).default('pending'), // pending, active, paid, cancelled
  createdAt: timestamp('created_at').defaultNow(),
});

// Creator Portal Access Tokens (Magic Links)
export const creatorAccessTokens = pgTable('creator_access_tokens', {
  id: serial('id').primaryKey(),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  token: varchar('token', { length: 255 }).notNull().unique(),
  expiresAt: timestamp('expires_at').defaultNow(),
  usedAt: timestamp('used_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const creatorAccessTokensRelations = relations(creatorAccessTokens, ({ one }) => ({
  creator: one(creators, { fields: [creatorAccessTokens.creatorId], references: [creators.id] }),
}));

// Reports Log
export const reports = pgTable('reports', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  type: varchar('type', { length: 50 }).notNull(), // weekly, monthly
  status: varchar('status', { length: 50 }).default('pending'), // pending, generated, sent, failed
  data: jsonb('data'), // Report-Daten
  pdfUrl: varchar('pdf_url', { length: 500 }),
  sentAt: timestamp('sent_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Email Log (für Automatisierung)
export const emailLogs = pgTable('email_logs', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  userId: integer('user_id').references(() => users.id),
  type: varchar('type', { length: 100 }).notNull(), // trial_reminder, payout, welcome, etc.
  subject: varchar('subject', { length: 255 }),
  status: varchar('status', { length: 50 }).default('pending'), // pending, sent, failed, bounced
  error: text('error'),
  sentAt: timestamp('sent_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

// Fan Sentiment Scores
export const fanScores = pgTable('fan_scores', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  fanIdentifier: varchar('fan_identifier', { length: 255 }).notNull(),
  sentimentScore: integer('sentiment_score'), // -100 bis +100
  spendScore: integer('spend_score'), // 0-100
  engagementScore: integer('engagement_score'), // 0-100
  riskLevel: varchar('risk_level', { length: 50 }), // high_value, medium, low, at_risk
  tags: jsonb('tags').default([]), // ['big_spender', 'regular', 'new']
  lastAnalyzedAt: timestamp('last_analyzed_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const apiKeysRelations = relations(apiKeys, ({ one }) => ({
  tenant: one(tenants, { fields: [apiKeys.tenantId], references: [tenants.id] }),
  createdByUser: one(users, { fields: [apiKeys.createdBy], references: [users.id] }),
}));

export const affiliatesRelations = relations(affiliates, ({ one }) => ({
  referrerTenant: one(tenants, { fields: [affiliates.referrerTenantId], references: [tenants.id] }),
  referredTenant: one(tenants, { fields: [affiliates.referredTenantId], references: [tenants.id] }),
}));

export const reportsRelations = relations(reports, ({ one }) => ({
  tenant: one(tenants, { fields: [reports.tenantId], references: [tenants.id] }),
}));

export const emailLogsRelations = relations(emailLogs, ({ one }) => ({
  tenant: one(tenants, { fields: [emailLogs.tenantId], references: [tenants.id] }),
  user: one(users, { fields: [emailLogs.userId], references: [users.id] }),
}));

export const fanScoresRelations = relations(fanScores, ({ one }) => ({
  tenant: one(tenants, { fields: [fanScores.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [fanScores.creatorId], references: [creators.id] }),
}));

// ============================================================
// FEATURE BATCH 5: Fan CRM, DM Sequences, Livestreams, Compliance
// ============================================================

// 13. Fan CRM — Profil pro Fan pro Creator
export const fanProfiles = pgTable('fan_profiles', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  fanIdentifier: varchar('fan_identifier', { length: 255 }).notNull(), // z.B. OF Username
  displayName: varchar('display_name', { length: 255 }),
  avatarUrl: varchar('avatar_url', { length: 500 }),
  notes: text('notes'), // Freitext-Notizen
  tags: jsonb('tags').default([]), // ['vip', 'complainer', 'tipper', 'custom_request']
  totalSpent: integer('total_spent').default(0), // in Cent
  totalTips: integer('total_tips').default(0),
  messagesCount: integer('messages_count').default(0),
  lastMessageAt: timestamp('last_message_at'),
  lastPurchaseAt: timestamp('last_purchase_at'),
  lifetimeValue: integer('lifetime_value').default(0), // LTV in Cent
  preferences: jsonb('preferences').default({}), // { topics: ['cosplay'], responseTime: 'fast' }
  isBlocked: boolean('is_blocked').default(false),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 17. DM Automation Sequences
export const sequenceStatusEnum = pgEnum('sequence_status', ['draft', 'active', 'paused', 'archived']);

export const dmSequences = pgTable('dm_sequences', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id),
  name: varchar('name', { length: 255 }).notNull(),
  triggerType: varchar('trigger_type', { length: 50 }).notNull(), // 'new_subscriber', 'first_message', 'inactivity', 'custom'
  triggerConfig: jsonb('trigger_config').default({}),
  status: sequenceStatusEnum('status').default('draft'),
  totalSent: integer('total_sent').default(0),
  totalConverted: integer('total_converted').default(0),
  conversionRate: integer('conversion_rate').default(0), // in Prozent * 100
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const dmSequenceSteps = pgTable('dm_sequence_steps', {
  id: serial('id').primaryKey(),
  sequenceId: integer('sequence_id').references(() => dmSequences.id).notNull(),
  stepOrder: integer('step_order').notNull(),
  delayHours: integer('delay_hours').default(0), // Verzögerung nach Trigger
  condition: varchar('condition', { length: 255 }), // 'opened', 'replied', 'tip_received', 'purchased'
  messageTemplate: text('message_template').notNull(),
  mediaUrl: varchar('media_url', { length: 500 }), // Optional Bild/Video
  isAiGenerated: boolean('is_ai_generated').default(false),
  conversionGoal: varchar('conversion_goal', { length: 100 }), // 'tip', 'purchase', 'retention'
  sentCount: integer('sent_count').default(0),
  openCount: integer('open_count').default(0),
  replyCount: integer('reply_count').default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

// 20. Livestream Planung
export const streamStatusEnum = pgEnum('stream_status', ['scheduled', 'live', 'ended', 'cancelled']);

export const livestreams = pgTable('livestreams', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  platform: varchar('platform', { length: 50 }).notNull(), // 'onlyfans', 'instagram', 'tiktok', 'youtube', 'twitch'
  scheduledAt: timestamp('scheduled_at').notNull(),
  durationMinutes: integer('duration_minutes'),
  status: streamStatusEnum('status').default('scheduled'),
  reminderSentAt: timestamp('reminder_sent_at'),
  actualStartAt: timestamp('actual_start_at'),
  actualEndAt: timestamp('actual_end_at'),
  viewersPeak: integer('viewers_peak'),
  revenueGenerated: integer('revenue_generated').default(0), // in Cent
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 21. Compliance Checker
export const complianceStatusEnum = pgEnum('compliance_status', ['pending', 'passed', 'flagged', 'blocked']);

export const complianceChecks = pgTable('compliance_checks', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id),
  contentType: varchar('content_type', { length: 50 }).notNull(), // 'post', 'message', 'bio', 'media'
  contentUrl: varchar('content_url', { length: 500 }),
  contentText: text('content_text'),
  aiAnalysis: jsonb('ai_analysis').default({}), // { risk_score, categories, explanation }
  status: complianceStatusEnum('status').default('pending'),
  flaggedReasons: jsonb('flagged_reasons').default([]), // ['copyright', 'underage_hint', 'violence']
  manualReviewedBy: integer('manual_reviewed_by').references(() => users.id),
  manualReviewedAt: timestamp('manual_reviewed_at'),
  manualDecision: varchar('manual_decision', { length: 50 }), // 'approved', 'rejected'
  createdAt: timestamp('created_at').defaultNow(),
});

// Relations
export const fanProfilesRelations = relations(fanProfiles, ({ one }) => ({
  tenant: one(tenants, { fields: [fanProfiles.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [fanProfiles.creatorId], references: [creators.id] }),
}));

export const dmSequencesRelations = relations(dmSequences, ({ one, many }) => ({
  tenant: one(tenants, { fields: [dmSequences.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [dmSequences.creatorId], references: [creators.id] }),
  steps: many(dmSequenceSteps),
}));

export const dmSequenceStepsRelations = relations(dmSequenceSteps, ({ one }) => ({
  sequence: one(dmSequences, { fields: [dmSequenceSteps.sequenceId], references: [dmSequences.id] }),
}));

export const livestreamsRelations = relations(livestreams, ({ one }) => ({
  tenant: one(tenants, { fields: [livestreams.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [livestreams.creatorId], references: [creators.id] }),
}));

export const complianceChecksRelations = relations(complianceChecks, ({ one }) => ({
  tenant: one(tenants, { fields: [complianceChecks.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [complianceChecks.creatorId], references: [creators.id] }),
  reviewer: one(users, { fields: [complianceChecks.manualReviewedBy], references: [users.id] }),
}));

// ============================================================
// FEATURE BATCH 6: Creator Onboarding + Contract Management
// ============================================================

// 27. Creator Onboarding Flow
export const onboardingStatusEnum = pgEnum('onboarding_status', ['pending', 'in_progress', 'completed', 'cancelled']);

export const creatorOnboarding = pgTable('creator_onboarding', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  status: onboardingStatusEnum('status').default('pending'),
  currentStep: integer('current_step').default(1),
  stepsCompleted: jsonb('steps_completed').default({}), // { "1": true, "2": false, ... }
  stepData: jsonb('step_data').default({}), // { "vertrag": { signedAt: "..." }, "fotos": { count: 5 }, ... }
  startedAt: timestamp('started_at').defaultNow(),
  completedAt: timestamp('completed_at'),
  notes: text('notes'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// 30. Contract Management
export const contractStatusEnum = pgEnum('contract_status', ['draft', 'signed', 'active', 'expired', 'terminated']);
export const contractTypeEnum = pgEnum('contract_type', ['creator_agency', 'management', 'exclusive', 'non_exclusive', 'trial']);

export const contracts = pgTable('contracts', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  type: contractTypeEnum('type').default('creator_agency'),
  fileUrl: varchar('file_url', { length: 500 }),
  status: contractStatusEnum('status').default('draft'),
  startDate: timestamp('start_date'),
  endDate: timestamp('end_date'),
  terminationNoticeDays: integer('termination_notice_days').default(30),
  revenueSharePercent: integer('revenue_share_percent').default(20), // z.B. 20 = 20%
  monthlyGuarantee: integer('monthly_guarantee').default(0), // in Cent
  signedAt: timestamp('signed_at'),
  signedByCreator: boolean('signed_by_creator').default(false),
  signedByAgency: boolean('signed_by_agency').default(false),
  renewalReminderSentAt: timestamp('renewal_reminder_sent_at'),
  docusignEnvelopeId: varchar('docusign_envelope_id', { length: 255 }),
  signedPdfUrl: varchar('signed_pdf_url', { length: 500 }),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const creatorOnboardingRelations = relations(creatorOnboarding, ({ one }) => ({
  tenant: one(tenants, { fields: [creatorOnboarding.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [creatorOnboarding.creatorId], references: [creators.id] }),
}));

export const contractsRelations = relations(contracts, ({ one }) => ({
  tenant: one(tenants, { fields: [contracts.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [contracts.creatorId], references: [creators.id] }),
}));

// 31. Customer Notes (SaaS CRM)
export const customerNotes = pgTable('customer_notes', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  content: text('content').notNull(),
  createdBy: varchar('created_by', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow(),
});

export const customerNotesRelations = relations(customerNotes, ({ one }) => ({
  tenant: one(tenants, { fields: [customerNotes.tenantId], references: [tenants.id] }),
}));

// 32. Customer Activities (Timeline / Audit Trail)
export const customerActivities = pgTable('customer_activities', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  type: varchar('type', { length: 50 }).notNull(), // 'status_change', 'note_added', 'mrr_updated', 'task_completed', 'email_sent', 'call_made'
  description: text('description').notNull(),
  metadata: jsonb('metadata').default({}),
  createdAt: timestamp('created_at').defaultNow(),
});

export const customerActivitiesRelations = relations(customerActivities, ({ one }) => ({
  tenant: one(tenants, { fields: [customerActivities.tenantId], references: [tenants.id] }),
}));

// 33. Customer Tasks (Erinnerungen / Follow-ups)
export const customerTasks = pgTable('customer_tasks', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  dueDate: timestamp('due_date'),
  status: varchar('status', { length: 50 }).default('open'), // 'open', 'completed', 'cancelled'
  priority: varchar('priority', { length: 50 }).default('medium'), // 'low', 'medium', 'high'
  createdBy: varchar('created_by', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow(),
  completedAt: timestamp('completed_at'),
});

export const customerTasksRelations = relations(customerTasks, ({ one }) => ({
  tenant: one(tenants, { fields: [customerTasks.tenantId], references: [tenants.id] }),
}));

// 34. Email Accounts (SMTP/IMAP pro Tenant)
export const emailAccounts = pgTable('email_accounts', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(), // z.B. "Support Gmail"
  fromName: varchar('from_name', { length: 255 }),
  fromEmail: varchar('from_email', { length: 255 }).notNull(),
  smtpHost: varchar('smtp_host', { length: 255 }),
  smtpPort: integer('smtp_port').default(587),
  smtpUser: varchar('smtp_user', { length: 255 }),
  smtpPassword: text('smtp_password'), // verschlüsselt in Produktion!
  smtpSecure: boolean('smtp_secure').default(false), // true für 465, false für 587/starttls
  // IMAP fields for receiving emails
  imapHost: varchar('imap_host', { length: 255 }),
  imapPort: integer('imap_port').default(993),
  imapUser: varchar('imap_user', { length: 255 }),
  imapPassword: text('imap_password'),
  imapSecure: boolean('imap_secure').default(true),
  lastImapSync: timestamp('last_imap_sync'),
  isDefault: boolean('is_default').default(false),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const emailAccountsRelations = relations(emailAccounts, ({ one, many }) => ({
  tenant: one(tenants, { fields: [emailAccounts.tenantId], references: [tenants.id] }),
  emails: many(emails),
}));

// 35. Emails (Inbox / Sent / Drafts)
export const emails = pgTable('emails', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  accountId: integer('account_id').references(() => emailAccounts.id),
  threadId: varchar('thread_id', { length: 255 }), // für Konversationen
  direction: varchar('direction', { length: 10 }).notNull(), // 'inbound', 'outbound'
  status: varchar('status', { length: 50 }).default('sent'), // 'sent', 'delivered', 'failed', 'draft', 'received', 'read'
  fromAddress: varchar('from_address', { length: 255 }).notNull(),
  fromName: varchar('from_name', { length: 255 }),
  toAddresses: jsonb('to_addresses').default([]).notNull(),
  ccAddresses: jsonb('cc_addresses').default([]),
  bccAddresses: jsonb('bcc_addresses').default([]),
  subject: varchar('subject', { length: 500 }),
  bodyText: text('body_text'),
  bodyHtml: text('body_html'),
  labels: jsonb('labels').default([]), // z.B. ['inbox', 'important']
  attachments: jsonb('attachments').default([]), // [{name, size, url}]
  sentAt: timestamp('sent_at'),
  receivedAt: timestamp('received_at'),
  readAt: timestamp('read_at'),
  replyTo: varchar('reply_to', { length: 255 }),
  messageId: varchar('message_id', { length: 255 }), // Externe Message-ID
  inReplyTo: varchar('in_reply_to', { length: 255 }), // Für Threads
  createdAt: timestamp('created_at').defaultNow(),
});

export const emailsRelations = relations(emails, ({ one }) => ({
  tenant: one(tenants, { fields: [emails.tenantId], references: [tenants.id] }),
  account: one(emailAccounts, { fields: [emails.accountId], references: [emailAccounts.id] }),
}));

// 36. Email Templates
export const emailTemplates = pgTable('email_templates', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  subject: varchar('subject', { length: 500 }).notNull(),
  bodyText: text('body_text'),
  bodyHtml: text('body_html'),
  category: varchar('category', { length: 100 }).default('general'), // 'onboarding', 'sales', 'support'
  variables: jsonb('variables').default([]), // ['firstName', 'companyName']
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const emailTemplatesRelations = relations(emailTemplates, ({ one }) => ({
  tenant: one(tenants, { fields: [emailTemplates.tenantId], references: [tenants.id] }),
}));

// 37. Email Sequences (Follow-up Automation)
export const emailSequences = pgTable('email_sequences', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  trigger: varchar('trigger', { length: 100 }).default('manual'), // 'manual', 'onboarding', 'trial_ending', 'no_reply'
  status: varchar('status', { length: 50 }).default('draft'), // 'draft', 'active', 'paused'
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const emailSequencesRelations = relations(emailSequences, ({ one, many }) => ({
  tenant: one(tenants, { fields: [emailSequences.tenantId], references: [tenants.id] }),
  steps: many(emailSequenceSteps),
}));

// 38. Email Sequence Steps
export const emailSequenceSteps = pgTable('email_sequence_steps', {
  id: serial('id').primaryKey(),
  sequenceId: integer('sequence_id').references(() => emailSequences.id).notNull(),
  stepNumber: integer('step_number').notNull(),
  delayHours: integer('delay_hours').default(24), // z.B. 24 = 1 Tag nach vorheriger Mail
  subject: varchar('subject', { length: 500 }).notNull(),
  bodyText: text('body_text'),
  bodyHtml: text('body_html'),
  templateId: integer('template_id').references(() => emailTemplates.id),
  condition: varchar('condition', { length: 255 }), // 'if_no_reply', 'if_not_opened', 'always'
  createdAt: timestamp('created_at').defaultNow(),
});

export const emailSequenceStepsRelations = relations(emailSequenceSteps, ({ one }) => ({
  sequence: one(emailSequences, { fields: [emailSequenceSteps.sequenceId], references: [emailSequences.id] }),
  template: one(emailTemplates, { fields: [emailSequenceSteps.templateId], references: [emailTemplates.id] }),
}));

// 39. Sequence Recipients (Follow-up automation targets)
export const sequenceRecipients = pgTable('sequence_recipients', {
  id: serial('id').primaryKey(),
  sequenceId: integer('sequence_id').references(() => emailSequences.id).notNull(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }),
  status: varchar('status', { length: 50 }).default('pending'), // 'pending', 'active', 'completed', 'replied', 'bounced', 'unsubscribed'
  currentStep: integer('current_step').default(0),
  startedAt: timestamp('started_at'),
  completedAt: timestamp('completed_at'),
  lastEmailSentAt: timestamp('last_email_sent_at'),
  nextEmailDueAt: timestamp('next_email_due_at'),
  repliedAt: timestamp('replied_at'),
  metadata: jsonb('metadata').default({}),
  createdAt: timestamp('created_at').defaultNow(),
});

export const sequenceRecipientsRelations = relations(sequenceRecipients, ({ one }) => ({
  sequence: one(emailSequences, { fields: [sequenceRecipients.sequenceId], references: [emailSequences.id] }),
  tenant: one(tenants, { fields: [sequenceRecipients.tenantId], references: [tenants.id] }),
}));

// 40. Email Tracking (opens & clicks)
export const emailTracking = pgTable('email_tracking', {
  id: serial('id').primaryKey(),
  emailId: integer('email_id').references(() => emails.id).notNull(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  event: varchar('event', { length: 20 }).notNull(), // 'open', 'click'
  ip: varchar('ip', { length: 50 }),
  userAgent: text('user_agent'),
  clickedLink: text('clicked_link'), // URL for click events
  createdAt: timestamp('created_at').defaultNow(),
});

export const emailTrackingRelations = relations(emailTracking, ({ one }) => ({
  email: one(emails, { fields: [emailTracking.emailId], references: [emails.id] }),
  tenant: one(tenants, { fields: [emailTracking.tenantId], references: [tenants.id] }),
}));

// 41. Email Attachments
export const emailAttachments = pgTable('email_attachments', {
  id: serial('id').primaryKey(),
  emailId: integer('email_id').references(() => emails.id).notNull(),
  name: varchar('name', { length: 255 }).notNull(),
  size: integer('size'), // bytes
  url: text('url').notNull(),
  contentType: varchar('content_type', { length: 255 }),
  createdAt: timestamp('created_at').defaultNow(),
});

export const emailAttachmentsRelations = relations(emailAttachments, ({ one }) => ({
  email: one(emails, { fields: [emailAttachments.emailId], references: [emails.id] }),
}));

// 42. Demo Requests
export const demoRequests = pgTable('demo_requests', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 50 }),
  agencyName: varchar('agency_name', { length: 255 }),
  creators: varchar('creators', { length: 50 }),
  message: text('message'),
  scheduledAt: timestamp('scheduled_at'),
  status: varchar('status', { length: 50 }).default('pending'), // pending, contacted, scheduled, completed
  createdAt: timestamp('created_at').defaultNow(),
});

// 43. Notifications (In-App)
export const notifications = pgTable('notifications', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  userId: varchar('user_id', { length: 255 }), // Clerk user ID, optional (null = all users)
  type: varchar('type', { length: 50 }).notNull(), // 'task', 'calendar', 'creator', 'payout', 'review', 'system'
  title: varchar('title', { length: 255 }).notNull(),
  message: text('message').notNull(),
  link: varchar('link', { length: 500 }), // optional redirect URL
  read: boolean('read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const notificationsRelations = relations(notifications, ({ one }) => ({
  tenant: one(tenants, { fields: [notifications.tenantId], references: [tenants.id] }),
}));

// 44. Revenue Entries (Einnahmen pro Creator)
export const revenueEntries = pgTable('revenue_entries', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  amount: integer('amount').notNull(), // in cents
  source: varchar('source', { length: 50 }).notNull(), // 'subscription', 'tip', 'ppv', 'other'
  description: text('description'),
  periodStart: timestamp('period_start'),
  periodEnd: timestamp('period_end'),
  sevdeskVoucherId: varchar('sevdesk_voucher_id', { length: 255 }),
  sevdeskSyncedAt: timestamp('sevdesk_synced_at'),
  lexofficeVoucherId: varchar('lexoffice_voucher_id', { length: 255 }),
  lexofficeSyncedAt: timestamp('lexoffice_synced_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const revenueEntriesRelations = relations(revenueEntries, ({ one }) => ({
  tenant: one(tenants, { fields: [revenueEntries.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [revenueEntries.creatorId], references: [creators.id] }),
}));

// 45. Payouts (Auszahlungen an Creator)
export const payouts = pgTable('payouts', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  amount: integer('amount').notNull(), // in cents
  splitPercent: integer('split_percent').default(70), // Creator-Anteil in %
  status: varchar('status', { length: 50 }).default('pending'), // pending, processing, paid, failed
  paidAt: timestamp('paid_at'),
  paymentMethod: varchar('payment_method', { length: 50 }), // 'bank', 'paypal', 'crypto', etc.
  transactionId: varchar('transaction_id', { length: 255 }),
  notes: text('notes'),
  sevdeskVoucherId: varchar('sevdesk_voucher_id', { length: 255 }),
  sevdeskSyncedAt: timestamp('sevdesk_synced_at'),
  lexofficeVoucherId: varchar('lexoffice_voucher_id', { length: 255 }),
  lexofficeSyncedAt: timestamp('lexoffice_synced_at'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const payoutsRelations = relations(payouts, ({ one }) => ({
  tenant: one(tenants, { fields: [payouts.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [payouts.creatorId], references: [creators.id] }),
}));

// 46. Media Files (Media Vault)
export const mediaFiles = pgTable('media_files', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  creatorId: integer('creator_id').references(() => creators.id),
  name: varchar('name', { length: 255 }).notNull(),
  url: text('url').notNull(),
  thumbnailUrl: text('thumbnail_url'),
  type: varchar('type', { length: 50 }).notNull(), // 'image', 'video', 'gif', 'document'
  size: integer('size'), // bytes
  tags: jsonb('tags').default([]),
  usageCount: integer('usage_count').default(0),
  uploadedBy: varchar('uploaded_by', { length: 255 }), // Clerk user ID
  createdAt: timestamp('created_at').defaultNow(),
});

export const mediaFilesRelations = relations(mediaFiles, ({ one }) => ({
  tenant: one(tenants, { fields: [mediaFiles.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [mediaFiles.creatorId], references: [creators.id] }),
}));

// 47. Content Reviews (Review Workflow)
export const contentReviews = pgTable('content_reviews', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  calendarEventId: integer('calendar_event_id').references(() => contentCalendar.id),
  creatorId: integer('creator_id').references(() => creators.id).notNull(),
  title: varchar('title', { length: 255 }).notNull(),
  description: text('description'),
  mediaUrls: jsonb('media_urls').default([]),
  status: varchar('status', { length: 50 }).default('pending'), // pending, approved, rejected, published
  requestedBy: varchar('requested_by', { length: 255 }).notNull(), // Clerk user ID
  reviewedBy: varchar('reviewed_by', { length: 255 }), // Clerk user ID
  reviewedAt: timestamp('reviewed_at'),
  feedback: text('feedback'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const contentReviewsRelations = relations(contentReviews, ({ one }) => ({
  tenant: one(tenants, { fields: [contentReviews.tenantId], references: [tenants.id] }),
  creator: one(creators, { fields: [contentReviews.creatorId], references: [creators.id] }),
  calendarEvent: one(contentCalendar, { fields: [contentReviews.calendarEventId], references: [contentCalendar.id] }),
}));

// 48. Audit Logs (Compliance / Nachvollziehbarkeit)
export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  userId: varchar('user_id', { length: 255 }).notNull(), // Clerk user ID
  userEmail: varchar('user_email', { length: 255 }),
  action: varchar('action', { length: 50 }).notNull(), // 'create', 'update', 'delete', 'login', 'export', 'approve'
  entityType: varchar('entity_type', { length: 50 }).notNull(), // 'creator', 'task', 'calendar', 'template', 'settings'
  entityId: integer('entity_id'),
  details: jsonb('details').default({}),
  ipAddress: varchar('ip_address', { length: 50 }),
  createdAt: timestamp('created_at').defaultNow(),
});

export const auditLogsRelations = relations(auditLogs, ({ one }) => ({
  tenant: one(tenants, { fields: [auditLogs.tenantId], references: [tenants.id] }),
}));

// 49. Activity Logs (Team Activity Feed)
export const activityLogs = pgTable('activity_logs', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  userId: varchar('user_id', { length: 255 }).notNull(),
  userName: varchar('user_name', { length: 255 }),
  userAvatar: varchar('user_avatar', { length: 500 }),
  action: varchar('action', { length: 50 }).notNull(), // 'created_task', 'published_post', 'added_creator', etc.
  targetType: varchar('target_type', { length: 50 }).notNull(), // 'task', 'creator', 'calendar', 'template'
  targetId: integer('target_id'),
  targetName: varchar('target_name', { length: 255 }), // e.g. creator name or task title
  metadata: jsonb('metadata').default({}),
  createdAt: timestamp('created_at').defaultNow(),
});

export const activityLogsRelations = relations(activityLogs, ({ one }) => ({
  tenant: one(tenants, { fields: [activityLogs.tenantId], references: [tenants.id] }),
}));

// 50. System Settings (Wartungsmodus, globale Config)
export const systemSettings = pgTable('system_settings', {
  id: serial('id').primaryKey(),
  key: varchar('key', { length: 255 }).notNull().unique(),
  value: text('value').notNull().default(''),
  updatedAt: timestamp('updated_at').defaultNow(),
});
