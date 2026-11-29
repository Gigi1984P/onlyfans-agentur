import { pgTable, serial, varchar, text, timestamp, integer, boolean, jsonb, pgEnum } from 'drizzle-orm/pg-core';

export const roleEnum = pgEnum('role', ['admin', 'manager', 'operator']);
export const taskStatusEnum = pgEnum('task_status', ['todo', 'in_progress', 'done', 'cancelled']);
export const taskPriorityEnum = pgEnum('task_priority', ['low', 'medium', 'high']);
export const subscriptionStatusEnum = pgEnum('subscription_status', ['active', 'trial', 'past_due', 'cancelled']);

// Tenants = Agenturen
export const tenants = pgTable('tenants', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  revolutCustomerId: varchar('revolut_customer_id', { length: 255 }),
  revolutSubscriptionId: varchar('revolut_subscription_id', { length: 255 }),
  subscriptionStatus: subscriptionStatusEnum('subscription_status').default('trial'),
  trialEndsAt: timestamp('trial_ends_at'),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

// Users = Mitglieder einer Agentur
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  tenantId: integer('tenant_id').references(() => tenants.id).notNull(),
  clerkId: varchar('clerk_id', { length: 255 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull(),
  name: varchar('name', { length: 255 }),
  role: roleEnum('role').default('operator').notNull(),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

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
