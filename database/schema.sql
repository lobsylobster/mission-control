-- Mission Control Database Schema
-- Tasks Tabelle
CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    task_id UUID DEFAULT gen_random_uuid() UNIQUE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    agent_id VARCHAR(50),
    agent_name VARCHAR(100),
    status VARCHAR(20) DEFAULT 'backlog' CHECK (status IN ('backlog', 'todo', 'in_progress', 'review', 'done')),
    priority VARCHAR(10) DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'critical')),
    created_at TIMESTAMP DEFAULT NOW(),
    started_at TIMESTAMP,
    completed_at TIMESTAMP,
    estimated_duration VARCHAR(50),
    actual_duration INTERVAL,
    parent_task_id UUID,
    tags JSONB DEFAULT '[]',
    metadata JSONB DEFAULT '{}',
    created_by VARCHAR(50)
);

-- Task History
CREATE TABLE IF NOT EXISTS task_history (
    id SERIAL PRIMARY KEY,
    task_id UUID REFERENCES tasks(task_id) ON DELETE CASCADE,
    from_status VARCHAR(20),
    to_status VARCHAR(20),
    changed_at TIMESTAMP DEFAULT NOW(),
    changed_by VARCHAR(50)
);

-- Agents Registry
CREATE TABLE IF NOT EXISTS agents (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(100),
    role VARCHAR(100),
    status VARCHAR(20) DEFAULT 'active',
    last_seen TIMESTAMP,
    total_tasks_completed INTEGER DEFAULT 0,
    avatar_emoji VARCHAR(10) DEFAULT '🤖'
);

-- Initial Data
INSERT INTO agents (id, name, role, avatar_emoji) VALUES
('linus', 'Linus', 'Senior Developer', '👨‍💻'),
('carl', 'Carl', 'Lead Researcher', '🔍'),
('otto', 'Otto', 'Automation Engineer', '⚙️'),
('lobsy', 'Lobsy', 'Chief of Staff', '🦞')
ON CONFLICT (id) DO NOTHING;

-- Indexes für Performance
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_tasks_agent ON tasks(agent_id);
CREATE INDEX IF NOT EXISTS idx_tasks_priority ON tasks(priority);
CREATE INDEX IF NOT EXISTS idx_task_history_task_id ON task_history(task_id);
