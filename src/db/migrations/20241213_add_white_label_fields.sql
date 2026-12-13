ALTER TABLE tenants
ADD COLUMN IF NOT EXISTS brand_color varchar(7) DEFAULT '#ec4899',
ADD COLUMN IF NOT EXISTS brand_logo text,
ADD COLUMN IF NOT EXISTS brand_name varchar(255),
ADD COLUMN IF NOT EXISTS favicon text;
