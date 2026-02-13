#!/usr/bin/env python3
"""
Mission-Control CLI Tool
Quick command-line interface for task management
"""

import sys
import argparse
from mission_control import MissionControlClient
from datetime import datetime


def format_task(task):
    """Format task for display"""
    priority_emoji = ['🔴', '🟠', '🟡', '🟢', '⚪'][task['priority'] - 1]
    agent = f"{task['agent_emoji']} {task['agent_name']}" if task.get('agent_name') else '👤 Unassigned'
    tags = ', '.join(task.get('tags', [])) if task.get('tags') else 'no tags'
    
    return f"{priority_emoji} #{task['id']:3d} | {agent:15} | {task['title'][:50]:50} | {tags}"


def list_tasks(args):
    """List tasks"""
    mc = MissionControlClient()
    
    filters = {}
    if args.status:
        filters['status'] = args.status
    if args.agent:
        agent = mc.get_agent_by_key(args.agent)
        if agent:
            filters['agent_id'] = agent['id']
    if args.priority:
        filters['priority'] = args.priority
    
    tasks = mc.get_tasks(**filters)
    
    if not tasks:
        print("No tasks found.")
        return
    
    print(f"\n📋 {len(tasks)} tasks:\n")
    for task in tasks:
        print(format_task(task))


def show_task(args):
    """Show task details"""
    mc = MissionControlClient()
    task = mc.get_task(args.id)
    
    priority_labels = ['Critical', 'High', 'Medium', 'Low', 'Trivial']
    status_labels = {
        'backlog': '📋 Backlog',
        'todo': '📌 To Do',
        'in_progress': '⚡ In Progress',
        'review': '👁️ Review',
        'done': '✅ Done'
    }
    
    print(f"\n{'='*70}")
    print(f"Task #{task['id']}: {task['title']}")
    print(f"{'='*70}\n")
    print(f"Status:      {status_labels.get(task['status'], task['status'])}")
    print(f"Priority:    {priority_labels[task['priority']-1]}")
    print(f"Assigned to: {task['agent_emoji']} {task['agent_name']}" if task.get('agent_name') else "Unassigned")
    print(f"Created:     {task['created_at']}")
    
    if task.get('description'):
        print(f"\nDescription:\n{task['description']}")
    
    if task.get('tags'):
        print(f"\nTags: {', '.join(task['tags'])}")
    
    # Get history
    history = mc.get_task_history(args.id)
    if history:
        print(f"\n📜 History ({len(history)} events):")
        for h in history[-5:]:  # Last 5 events
            print(f"   {h['created_at'][:19]} - {h['action']} by {h.get('agent_name', 'system')}")


def create_task_cmd(args):
    """Create new task"""
    mc = MissionControlClient()
    
    agent_id = None
    if args.agent:
        agent = mc.get_agent_by_key(args.agent)
        if agent:
            agent_id = agent['id']
    
    tags = args.tags.split(',') if args.tags else []
    
    task = mc.create_task(
        title=args.title,
        description=args.description,
        agent_id=agent_id,
        priority=args.priority,
        status=args.status,
        tags=tags,
        created_by=agent_id or 4  # Default to Lobsy
    )
    
    print(f"✅ Created task #{task['id']}: {task['title']}")


def claim_task_cmd(args):
    """Claim a task"""
    mc = MissionControlClient()
    
    agent = mc.get_agent_by_key(args.agent)
    if not agent:
        print(f"❌ Agent not found: {args.agent}")
        return
    
    mc.claim_task(args.id, agent['id'], move_to_progress=True)
    print(f"✅ Task #{args.id} claimed by {agent['emoji']} {agent['name']}")


def complete_task_cmd(args):
    """Complete a task"""
    mc = MissionControlClient()
    mc.complete_task(args.id)
    print(f"✅ Task #{args.id} marked as complete!")


def stats_cmd(args):
    """Show statistics"""
    mc = MissionControlClient()
    stats = mc.get_stats()
    
    print(f"\n{'='*70}")
    print(f"📊 Mission-Control Stats - {datetime.now().strftime('%Y-%m-%d %H:%M')}")
    print(f"{'='*70}\n")
    
    print(f"Total Tasks:    {stats['overall']['total_tasks']}")
    print(f"📋 Backlog:     {stats['overall']['backlog_count']}")
    print(f"📌 Todo:        {stats['overall']['todo_count']}")
    print(f"⚡ In Progress: {stats['overall']['in_progress_count']}")
    print(f"👁️  Review:      {stats['overall']['review_count']}")
    print(f"✅ Done:        {stats['overall']['done_count']}")
    print(f"🔴 Critical:    {stats['overall']['critical_count']}")
    
    print(f"\n{'='*70}")
    print("👥 Agent Performance")
    print(f"{'='*70}\n")
    
    for agent in stats['by_agent']:
        print(f"{agent['emoji']} {agent['name']:10} - {agent['active_count']} active | {agent['completed_count']} done | {agent['task_count']} total")
    
    if stats.get('currently_working_on'):
        print(f"\n{'='*70}")
        print("⚡ Currently Working On")
        print(f"{'='*70}\n")
        for task in stats['currently_working_on']:
            print(f"{task['agent_emoji']} {task['agent_name']:10} - {task['title']}")


def main():
    parser = argparse.ArgumentParser(
        description='Mission-Control CLI - Quick task management',
        formatter_class=argparse.RawDescriptionHelpFormatter,
        epilog='''
Examples:
  mc-cli list                           # List all tasks
  mc-cli list --status in_progress      # List tasks in progress
  mc-cli list --agent linus             # List Linus' tasks
  mc-cli show 42                        # Show task #42
  mc-cli create "Fix bug" --priority 1  # Create critical task
  mc-cli claim 42 --agent linus         # Linus claims task #42
  mc-cli complete 42                    # Mark task #42 as done
  mc-cli stats                          # Show statistics
        '''
    )
    
    subparsers = parser.add_subparsers(dest='command', help='Commands')
    
    # List tasks
    list_parser = subparsers.add_parser('list', help='List tasks')
    list_parser.add_argument('--status', choices=['backlog', 'todo', 'in_progress', 'review', 'done'])
    list_parser.add_argument('--agent', choices=['linus', 'carl', 'otto', 'lobsy'])
    list_parser.add_argument('--priority', type=int, choices=[1, 2, 3, 4, 5])
    
    # Show task
    show_parser = subparsers.add_parser('show', help='Show task details')
    show_parser.add_argument('id', type=int, help='Task ID')
    
    # Create task
    create_parser = subparsers.add_parser('create', help='Create new task')
    create_parser.add_argument('title', help='Task title')
    create_parser.add_argument('--description', '-d', default='', help='Task description')
    create_parser.add_argument('--agent', '-a', choices=['linus', 'carl', 'otto', 'lobsy'], help='Assign to agent')
    create_parser.add_argument('--priority', '-p', type=int, default=2, choices=[1, 2, 3, 4, 5], help='Priority (1-5)')
    create_parser.add_argument('--status', '-s', default='backlog', choices=['backlog', 'todo', 'in_progress'])
    create_parser.add_argument('--tags', '-t', default='', help='Tags (comma-separated)')
    
    # Claim task
    claim_parser = subparsers.add_parser('claim', help='Claim a task')
    claim_parser.add_argument('id', type=int, help='Task ID')
    claim_parser.add_argument('--agent', '-a', required=True, choices=['linus', 'carl', 'otto', 'lobsy'])
    
    # Complete task
    complete_parser = subparsers.add_parser('complete', help='Complete a task')
    complete_parser.add_argument('id', type=int, help='Task ID')
    
    # Stats
    stats_parser = subparsers.add_parser('stats', help='Show statistics')
    
    args = parser.parse_args()
    
    if not args.command:
        parser.print_help()
        return
    
    try:
        if args.command == 'list':
            list_tasks(args)
        elif args.command == 'show':
            show_task(args)
        elif args.command == 'create':
            create_task_cmd(args)
        elif args.command == 'claim':
            claim_task_cmd(args)
        elif args.command == 'complete':
            complete_task_cmd(args)
        elif args.command == 'stats':
            stats_cmd(args)
    except Exception as e:
        print(f"❌ Error: {e}")
        print("Make sure the API is running at http://localhost:3000")
        sys.exit(1)


if __name__ == '__main__':
    main()
