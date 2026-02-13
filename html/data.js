// Sample data for agent activities
const agentTasks = [
    // Today's tasks - 2026-02-13
    {
        id: 1,
        title: "Integrate Mission Control dashboard with Gateway API",
        description: "Connect the Mission Control UI to real-time Gateway API endpoints for live agent status and task updates",
        agent: "linus",
        status: "in-progress",
        priority: "high",
        tags: ["dashboard", "api", "integration"],
        timestamp: "2026-02-13T14:30:00Z"
    },
    {
        id: 2,
        title: "Coordinate morning routine cron job setup",
        description: "Set up automated cron jobs for coordinating agent morning routines including weather briefings and calendar checks",
        agent: "lobsy",
        status: "pending",
        priority: "high",
        tags: ["automation", "cron", "coordination"],
        timestamp: "2026-02-13T09:15:00Z"
    },
    {
        id: 3,
        title: "Research weather API alternatives",
        description: "Evaluate and compare weather API providers (OpenWeather, WeatherAPI, Tomorrow.io) for reliability and features",
        agent: "carl",
        status: "pending",
        priority: "medium",
        tags: ["research", "weather", "api"],
        timestamp: "2026-02-13T11:00:00Z"
    },
    {
        id: 4,
        title: "Debug morning briefing cron scheduler",
        description: "Fixed timing issues with morning briefing cron job - now triggers reliably at 8:00 AM daily",
        agent: "otto",
        status: "done",
        priority: "high",
        tags: ["bug-fix", "cron", "scheduler"],
        timestamp: "2026-02-13T10:45:00Z"
    },
    
    // Recent ongoing work
    {
        id: 5,
        title: "Update agent heartbeat monitoring",
        description: "Improve heartbeat logic to batch periodic checks more efficiently and reduce API calls",
        agent: "linus",
        status: "in-progress",
        priority: "medium",
        tags: ["optimization", "heartbeat"],
        timestamp: "2026-02-13T08:20:00Z"
    },
    {
        id: 6,
        title: "Review and merge skill updates",
        description: "Code review for new TTS voice improvements and camera snapshot enhancements",
        agent: "lobsy",
        status: "in-progress",
        priority: "medium",
        tags: ["code-review", "skills"],
        timestamp: "2026-02-13T13:00:00Z"
    },
    {
        id: 7,
        title: "Morning email triage",
        description: "Checked inbox, flagged 3 urgent messages, archived newsletters",
        agent: "carl",
        status: "done",
        priority: "low",
        tags: ["email", "routine"],
        timestamp: "2026-02-13T08:30:00Z"
    },
    {
        id: 8,
        title: "Update MEMORY.md from daily logs",
        description: "Consolidate insights from the past week's daily memory files into long-term memory",
        agent: "otto",
        status: "pending",
        priority: "low",
        tags: ["memory", "maintenance"],
        timestamp: "2026-02-13T16:00:00Z"
    },
    
    // Yesterday's completed work
    {
        id: 9,
        title: "Deploy Mission Control dashboard prototype",
        description: "Built and deployed Kanban-style dashboard for agent activity tracking",
        agent: "linus",
        status: "done",
        priority: "high",
        tags: ["dashboard", "deployment"],
        timestamp: "2026-02-12T18:45:00Z"
    },
    {
        id: 10,
        title: "Configure Discord notification webhooks",
        description: "Set up webhook endpoints for agent status updates and alerts",
        agent: "lobsy",
        status: "done",
        priority: "medium",
        tags: ["discord", "webhooks"],
        timestamp: "2026-02-12T15:20:00Z"
    },
    {
        id: 11,
        title: "Security audit - workspace permissions",
        description: "Waiting on admin approval for elevated access to complete security review",
        agent: "otto",
        status: "blocked",
        priority: "high",
        tags: ["security", "audit"],
        timestamp: "2026-02-12T16:00:00Z"
    },
    {
        id: 12,
        title: "Calendar sync test",
        description: "Verified calendar integration pulls events correctly from Google Calendar API",
        agent: "carl",
        status: "done",
        priority: "medium",
        tags: ["calendar", "testing"],
        timestamp: "2026-02-12T13:45:00Z"
    },
    
    // Backlog items
    {
        id: 13,
        title: "Implement task priority auto-adjustment",
        description: "Add logic to automatically increase priority for tasks approaching deadlines",
        agent: "linus",
        status: "pending",
        priority: "low",
        tags: ["feature", "automation"],
        timestamp: "2026-02-13T17:30:00Z"
    },
    {
        id: 14,
        title: "Database backup verification",
        description: "Currently running backup process - stuck at 67% for unknown reason",
        agent: "carl",
        status: "blocked",
        priority: "high",
        tags: ["backup", "database"],
        timestamp: "2026-02-13T12:00:00Z"
    },
    {
        id: 15,
        title: "Documentation: HEARTBEAT.md best practices",
        description: "Write guide for effective heartbeat configuration and proactive agent behavior",
        agent: "otto",
        status: "pending",
        priority: "medium",
        tags: ["documentation", "heartbeat"],
        timestamp: "2026-02-13T15:45:00Z"
    },
    {
        id: 16,
        title: "Test browser automation skill",
        description: "Verify screenshot capture and web navigation work correctly across different sites",
        agent: "lobsy",
        status: "pending",
        priority: "low",
        tags: ["testing", "browser"],
        timestamp: "2026-02-13T14:00:00Z"
    }
];

// Column configuration
const columns = [
    { id: "pending", title: "📋 Pending", icon: "📋" },
    { id: "in-progress", title: "⚙️ In Progress", icon: "⚙️" },
    { id: "done", title: "✅ Done", icon: "✅" },
    { id: "blocked", title: "🚫 Blocked", icon: "🚫" }
];
