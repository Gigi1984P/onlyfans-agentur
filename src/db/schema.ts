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
  subscriptionStatus: subscriptionStatusEnum('subscription_status').default('trial'),
  trialEndsAt: timestamp('trial_ends_at'),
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

// Creators = OnlyFans-Creator, die die Agentur betreut
export const creators = pgTable('creators', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  displayName: varchar('display_name', { length: 255 }).notNull(),
  onlyfansUsername: varchar('onlyfans_username', { length: 255 }),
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
