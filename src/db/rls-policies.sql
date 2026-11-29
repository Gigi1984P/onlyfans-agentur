-- Enable RLS on all tables
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_calendar ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics ENABLE ROW LEVEL SECURITY;

-- Create helper function to get current tenant_id from JWT claims
CREATE OR REPLACE FUNCTION get_current_tenant_id()
RETURNS INTEGER AS $$
BEGIN
  RETURN (current_setting('request.jwt.claims', true)::json->>'tenant_id')::integer;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Users: can only see users in their tenant
CREATE POLICY users_tenant_isolation ON users
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Creators: can only see creators in their tenant
CREATE POLICY creators_tenant_isolation ON creators
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Content Calendar: can only see entries in their tenant
CREATE POLICY content_calendar_tenant_isolation ON content_calendar
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Tasks: can only see tasks in their tenant
CREATE POLICY tasks_tenant_isolation ON tasks
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Chat Templates: can only see templates in their tenant
CREATE POLICY chat_templates_tenant_isolation ON chat_templates
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Analytics: can only see analytics in their tenant
CREATE POLICY analytics_tenant_isolation ON analytics
  FOR ALL
  USING (tenant_id = get_current_tenant_id());

-- Tenants: users can only see their own tenant
CREATE POLICY tenants_self_access ON tenants
  FOR ALL
  USING (id = get_current_tenant_id());
