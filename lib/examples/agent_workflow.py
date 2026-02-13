#!/usr/bin/env python3
"""
Example: Agent Daily Workflow
Demonstrates how agents can use Mission-Control in their daily routines
"""

import sys
sys.path.insert(0, '..')

from mission_control import MissionControlClient, create_task, claim_task, get_my_tasks
from datetime import datetime


def linus_morning_routine():
    """Linus checks his tasks and picks up new work"""
    print("👨‍💻 Linus' Morning Routine")
    print("=" * 50)
    
    mc = MissionControlClient()
    
    # Get Linus' agent info
    linus = mc.get_agent_by_key("linus")
    if not linus:
        print("❌ Linus agent not found!")
        return
    
    print(f"\n📋 Checking tasks for {linus['name']}...")
    
    # Get my active tasks
    my_tasks = mc.get_my_tasks(linus['id'])
    active = [t for t in my_tasks if t['status'] == 'in_progress']
    
    print(f"\n⚡ Active tasks: {len(active)}")
    for task in active:
        print(f"   • #{task['id']}: {task['title']}")
    
    # Check backlog for coding tasks
    backlog = mc.get_backlog()
    coding_tasks = [t for t in backlog if 'coding' in t.get('tags', []) or 'feature' in t.get('tags', [])]
    
    print(f"\n📦 Available coding tasks in backlog: {len(coding_tasks)}")
    if coding_tasks:
        # Pick the highest priority one
        next_task = sorted(coding_tasks, key=lambda x: x['priority'])[0]
        print(f"\n🎯 Claiming task: {next_task['title']}")
        mc.claim_task(next_task['id'], linus['id'], move_to_progress=True)
        mc.add_task_comment(next_task['id'], linus['id'], "Starting work on this! ☕")
        print("✅ Task claimed and moved to In Progress")


def carl_research_task():
    """Carl conducts research and creates a task"""
    print("\n🔍 Carl's Research Workflow")
    print("=" * 50)
    
    mc = MissionControlClient()
    carl = mc.get_agent_by_key("carl")
    
    # Create a research task
    task = mc.create_task(
        title="Research: Best practices for agent coordination",
        description="""
        Investigate current state-of-the-art in multi-agent systems:
        - Communication protocols
        - Task distribution algorithms
        - Conflict resolution strategies
        - Performance metrics
        """,
        agent_id=carl['id'],
        created_by=carl['id'],
        status='in_progress',
        priority=2,
        tags=['research', 'ai', 'agents'],
        estimated_hours=4.0
    )
    
    print(f"\n📝 Created task #{task['id']}: {task['title']}")
    
    # Start time tracking
    entry = mc.start_time_entry(task['id'], carl['id'])
    print(f"⏱️  Started time tracking (entry #{entry['id']})")
    
    # Simulate work...
    print("\n🔬 Conducting research...")
    print("   • Reviewing papers...")
    print("   • Analyzing frameworks...")
    print("   • Documenting findings...")
    
    # Add progress comments
    mc.add_task_comment(task['id'], carl['id'], 
                       "Found interesting paper on hierarchical agent systems")
    mc.add_task_comment(task['id'], carl['id'], 
                       "Documented 5 key patterns for agent coordination")
    
    # Complete the task
    mc.stop_time_entry(entry['id'])
    mc.complete_task(task['id'], actual_hours=3.5)
    
    print("\n✅ Research complete! Task marked as done.")


def otto_automation():
    """Otto automates task assignment based on tags"""
    print("\n⚙️  Otto's Automation Script")
    print("=" * 50)
    
    mc = MissionControlClient()
    
    # Get all unassigned backlog tasks
    backlog = mc.get_backlog()
    unassigned = [t for t in backlog if not t['agent_id']]
    
    print(f"\n🔍 Found {len(unassigned)} unassigned tasks")
    
    # Auto-assign based on tags
    assignments = {
        'research': 'carl',
        'infrastructure': 'otto',
        'coding': 'linus',
        'feature': 'linus',
        'deployment': 'otto'
    }
    
    assigned_count = 0
    for task in unassigned:
        tags = task.get('tags', [])
        for tag in tags:
            if tag in assignments:
                agent_key = assignments[tag]
                agent = mc.get_agent_by_key(agent_key)
                if agent:
                    mc.update_task(task['id'], agent_id=agent['id'])
                    print(f"   ✓ Assigned #{task['id']} to {agent['emoji']} {agent['name']}")
                    assigned_count += 1
                    break
    
    print(f"\n✅ Auto-assigned {assigned_count} tasks!")


def lobsy_standup():
    """Lobsy's daily standup report"""
    print("\n🦞 Lobsy's Daily Standup")
    print("=" * 50)
    
    mc = MissionControlClient()
    stats = mc.get_stats()
    
    print(f"\n📊 Mission-Control Status ({datetime.now().strftime('%Y-%m-%d %H:%M')})")
    print(f"   Total tasks: {stats['overall']['total_tasks']}")
    print(f"   📋 Backlog: {stats['overall']['backlog_count']}")
    print(f"   📌 Todo: {stats['overall']['todo_count']}")
    print(f"   ⚡ In Progress: {stats['overall']['in_progress_count']}")
    print(f"   👁️  Review: {stats['overall']['review_count']}")
    print(f"   ✅ Done: {stats['overall']['done_count']}")
    print(f"   🔴 Critical: {stats['overall']['critical_count']}")
    
    print(f"\n👥 Agent Status:")
    for agent in stats['by_agent']:
        print(f"   {agent['emoji']} {agent['name']:10} - {agent['active_count']} active, {agent['completed_count']} done")
    
    # Currently working on
    working = stats.get('currently_working_on', [])
    if working:
        print(f"\n⚡ Currently Working On:")
        for task in working:
            print(f"   • {task['agent_emoji']} {task['title']}")
    
    # Check for critical tasks
    critical = mc.get_critical_tasks()
    if critical:
        print(f"\n🔴 CRITICAL TASKS NEED ATTENTION:")
        for task in critical:
            status_emoji = {'backlog': '📋', 'todo': '📌', 'in_progress': '⚡', 'review': '👁️'}
            emoji = status_emoji.get(task['status'], '📋')
            assigned = f"({task['agent_emoji']} {task['agent_name']})" if task.get('agent_name') else "(unassigned)"
            print(f"   {emoji} #{task['id']}: {task['title']} {assigned}")


def main():
    """Run example workflows"""
    print("\n🚀 Mission-Control Agent Workflows")
    print("=" * 60)
    print("\nThis script demonstrates how agents interact with Mission-Control")
    print("Choose a workflow to run:\n")
    print("1. Linus' Morning Routine (check tasks, claim new work)")
    print("2. Carl's Research Workflow (create and complete research)")
    print("3. Otto's Automation (auto-assign tasks by tags)")
    print("4. Lobsy's Daily Standup (team status report)")
    print("5. Run all workflows")
    print("0. Exit\n")
    
    choice = input("Enter choice (1-5): ").strip()
    
    try:
        if choice == '1':
            linus_morning_routine()
        elif choice == '2':
            carl_research_task()
        elif choice == '3':
            otto_automation()
        elif choice == '4':
            lobsy_standup()
        elif choice == '5':
            linus_morning_routine()
            carl_research_task()
            otto_automation()
            lobsy_standup()
        elif choice == '0':
            print("👋 Goodbye!")
            return
        else:
            print("Invalid choice!")
            return
        
        print("\n" + "=" * 60)
        print("✅ Workflow complete!")
        
    except Exception as e:
        print(f"\n❌ Error: {e}")
        print("Make sure the API is running at http://localhost:3000")


if __name__ == "__main__":
    main()
