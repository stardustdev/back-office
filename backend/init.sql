-- Initialize database schema for back-office application
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create UserRole enum
CREATE TYPE "UserRole" AS ENUM ('ADMIN', 'MANAGER', 'SUPERVISOR', 'USER');

-- Create users table
CREATE TABLE IF NOT EXISTS "users" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    role "UserRole" NOT NULL,
    group_id UUID,
    team_id UUID,
    created_at TIMESTAMP(6) WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(6) WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create groups table
CREATE TABLE IF NOT EXISTS "groups" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) UNIQUE NOT NULL,
    manager_id UUID UNIQUE NOT NULL,
    created_at TIMESTAMP(6) WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(6) WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create teams table
CREATE TABLE IF NOT EXISTS "teams" (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    group_id UUID NOT NULL,
    supervisor_id UUID UNIQUE NOT NULL,
    created_at TIMESTAMP(6) WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP(6) WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(name, group_id)
);

-- Add foreign key constraints (using DO blocks to handle IF NOT EXISTS)
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_group_id_fkey') THEN
        ALTER TABLE "users" ADD CONSTRAINT "users_group_id_fkey" 
            FOREIGN KEY (group_id) REFERENCES "groups"(id) ON DELETE SET NULL;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'users_team_id_fkey') THEN
        ALTER TABLE "users" ADD CONSTRAINT "users_team_id_fkey" 
            FOREIGN KEY (team_id) REFERENCES "teams"(id) ON DELETE SET NULL;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'groups_manager_id_fkey') THEN
        ALTER TABLE "groups" ADD CONSTRAINT "groups_manager_id_fkey" 
            FOREIGN KEY (manager_id) REFERENCES "users"(id) ON DELETE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'teams_group_id_fkey') THEN
        ALTER TABLE "teams" ADD CONSTRAINT "teams_group_id_fkey" 
            FOREIGN KEY (group_id) REFERENCES "groups"(id) ON DELETE CASCADE;
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'teams_supervisor_id_fkey') THEN
        ALTER TABLE "teams" ADD CONSTRAINT "teams_supervisor_id_fkey" 
            FOREIGN KEY (supervisor_id) REFERENCES "users"(id) ON DELETE CASCADE;
    END IF;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS "users_email_idx" ON "users"(email);
CREATE INDEX IF NOT EXISTS "users_role_idx" ON "users"(role);
CREATE INDEX IF NOT EXISTS "users_group_id_idx" ON "users"(group_id);
CREATE INDEX IF NOT EXISTS "users_team_id_idx" ON "users"(team_id);
CREATE INDEX IF NOT EXISTS "groups_manager_id_idx" ON "groups"(manager_id);
CREATE INDEX IF NOT EXISTS "teams_group_id_idx" ON "teams"(group_id);
CREATE INDEX IF NOT EXISTS "teams_supervisor_id_idx" ON "teams"(supervisor_id);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_users_updated_at') THEN
        CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON "users"
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_groups_updated_at') THEN
        CREATE TRIGGER update_groups_updated_at BEFORE UPDATE ON "groups"
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_teams_updated_at') THEN
        CREATE TRIGGER update_teams_updated_at BEFORE UPDATE ON "teams"
            FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    END IF;
END $$;

-- Insert initial admin user (password is hashed version of 'Admin123!')
-- Note: This is a bcrypt hash of 'Admin123!' with salt rounds of 10
INSERT INTO "users" (email, name, password, role) VALUES 
    ('admin@backoffice.com', 'System Administrator', '$2b$10$8K4xqcRJ0QQqz5B3f5fA7OzKpxqGFp9N4aEH9K4XsQB7S8L2n3Z6i', 'ADMIN')
ON CONFLICT (email) DO NOTHING;

-- Note: The password hash above is for 'Admin123!'
-- In production, you should generate a proper hash using your application's hash function