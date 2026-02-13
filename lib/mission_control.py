"""
Mission-Control Task Management Library
Python integration for agents to interact with the Kanban board
"""

import requests
from typing import List, Optional, Dict, Any
from datetime import datetime
import json


class MissionControlClient:
    """Client for interacting with Mission-Control API"""
    
    def __init__(self, api_base: str = "http://localhost:3000/api"):
        self.api_base = api_base
        self.session = requests.Session()
        
    def _request(self, method: str, endpoint: str, **kwargs) -> Any:
        """Make HTTP request to API"""
        url = f"{self.api_base}/{endpoint}"
        try:
            response = self.session.request(method, url, **kwargs)
            response.raise_for_status()
            return response.json() if response.content else None
        except requests.RequestException as e:
            print(f"API Error: {e}")
            raise
    
    # ============== AGENTS ==============
    
    def get_agents(self) -> List[Dict[str, Any]]:
        """Get all agents"""
        return self._request("GET", "agents")
    
    def get_agent(self, agent_id: int) -> Dict[str, Any]:
        """Get single agent by ID"""
        return self._request("GET", f"agents/{agent_id}")
    
    def get_agent_by_key(self, agent_key: str) -> Optional[Dict[str, Any]]:
        """Get agent by key (linus, carl, otto, lobsy)"""
        agents = self.get_agents()
        for agent in agents:
            if agent.get("agent_key") == agent_key:
                return agent
        return None
    
    def update_agent_status(self, agent_id: int, status: str) -> Dict[str, Any]:
        """Update agent status (active, idle, offline)"""
        return self._request("PATCH", f"agents/{agent_id}/status", json={"status": status})
    
    # ============== TASKS ==============
    
    def get_tasks(self, 
                  status: Optional[str] = None,
                  agent_id: Optional[int] = None,
                  priority: Optional[int] = None) -> List[Dict[str, Any]]:
        """
        Get tasks with optional filters
        
        Args:
            status: Filter by status (backlog, todo, in_progress, review, done)
            agent_id: Filter by assigned agent
            priority: Filter by priority (1-5)
        """
        params = {}
        if status:
            params["status"] = status
        if agent_id:
            params["agent_id"] = agent_id
        if priority:
            params["priority"] = priority
            
        return self._request("GET", "tasks", params=params)
    
    def get_task(self, task_id: int) -> Dict[str, Any]:
        """Get single task by ID"""
        return self._request("GET", f"tasks/{task_id}")
    
    def create_task(self,
                    title: str,
                    description: Optional[str] = None,
                    agent_id: Optional[int] = None,
                    created_by: Optional[int] = None,
                    status: str = "backlog",
                    priority: int = 2,
                    tags: Optional[List[str]] = None,
                    due_date: Optional[str] = None,
                    estimated_hours: Optional[float] = None,
                    metadata: Optional[Dict] = None) -> Dict[str, Any]:
        """
        Create a new task
        
        Args:
            title: Task title (required)
            description: Detailed description
            agent_id: Assign to agent (optional)
            created_by: ID of agent creating task
            status: Initial status (default: backlog)
            priority: Priority 1-5 (1=critical, 5=trivial, default: 2)
            tags: List of tags
            due_date: ISO format datetime string
            estimated_hours: Estimated time to complete
            metadata: Additional metadata dict
        """
        data = {
            "title": title,
            "description": description,
            "agent_id": agent_id,
            "created_by": created_by,
            "status": status,
            "priority": priority,
            "tags": tags or [],
            "due_date": due_date,
            "estimated_hours": estimated_hours,
            "metadata": metadata or {}
        }
        
        return self._request("POST", "tasks", json=data)
    
    def update_task(self, task_id: int, **kwargs) -> Dict[str, Any]:
        """
        Update task fields
        
        Accepts any task field: title, description, agent_id, status, 
        priority, tags, due_date, estimated_hours, actual_hours, 
        blocked_reason, metadata
        """
        return self._request("PUT", f"tasks/{task_id}", json=kwargs)
    
    def update_task_status(self, task_id: int, status: str, position: Optional[int] = None) -> Dict[str, Any]:
        """
        Update task status (optimized for drag & drop)
        
        Args:
            task_id: Task ID
            status: New status (backlog, todo, in_progress, review, done)
            position: Position within column (optional)
        """
        data = {"status": status}
        if position is not None:
            data["position"] = position
            
        return self._request("PATCH", f"tasks/{task_id}/status", json=data)
    
    def claim_task(self, task_id: int, agent_id: int, move_to_progress: bool = True) -> Dict[str, Any]:
        """
        Claim a task (assign to agent and optionally move to in_progress)
        
        Args:
            task_id: Task to claim
            agent_id: Agent claiming the task
            move_to_progress: Move task to in_progress status (default: True)
        """
        data = {"agent_id": agent_id}
        if move_to_progress:
            data["status"] = "in_progress"
            
        return self.update_task(task_id, **data)
    
    def complete_task(self, task_id: int, actual_hours: Optional[float] = None) -> Dict[str, Any]:
        """
        Mark task as complete
        
        Args:
            task_id: Task to complete
            actual_hours: Actual time spent (optional)
        """
        data = {"status": "done"}
        if actual_hours:
            data["actual_hours"] = actual_hours
            
        return self.update_task(task_id, **data)
    
    def delete_task(self, task_id: int) -> Dict[str, Any]:
        """Delete a task"""
        return self._request("DELETE", f"tasks/{task_id}")
    
    # ============== TASK HISTORY ==============
    
    def get_task_history(self, task_id: int) -> List[Dict[str, Any]]:
        """Get task history/audit trail"""
        return self._request("GET", f"tasks/{task_id}/history")
    
    # ============== COMMENTS ==============
    
    def get_task_comments(self, task_id: int) -> List[Dict[str, Any]]:
        """Get comments for a task"""
        return self._request("GET", f"tasks/{task_id}/comments")
    
    def add_task_comment(self, task_id: int, agent_id: int, comment: str) -> Dict[str, Any]:
        """Add comment to task"""
        return self._request("POST", f"tasks/{task_id}/comments", 
                           json={"agent_id": agent_id, "comment": comment})
    
    # ============== STATS ==============
    
    def get_stats(self) -> Dict[str, Any]:
        """Get overall statistics"""
        return self._request("GET", "stats")
    
    def get_my_tasks(self, agent_id: int) -> List[Dict[str, Any]]:
        """Get all tasks for a specific agent"""
        return self.get_tasks(agent_id=agent_id)
    
    def get_active_tasks(self, agent_id: Optional[int] = None) -> List[Dict[str, Any]]:
        """Get in-progress tasks, optionally filtered by agent"""
        return self.get_tasks(status="in_progress", agent_id=agent_id)
    
    def get_backlog(self) -> List[Dict[str, Any]]:
        """Get all backlog tasks"""
        return self.get_tasks(status="backlog")
    
    def get_critical_tasks(self) -> List[Dict[str, Any]]:
        """Get all critical priority tasks"""
        return self.get_tasks(priority=1)
    
    # ============== TIME TRACKING ==============
    
    def start_time_entry(self, task_id: int, agent_id: int) -> Dict[str, Any]:
        """Start time tracking for a task"""
        return self._request("POST", f"tasks/{task_id}/time/start", 
                           json={"agent_id": agent_id})
    
    def stop_time_entry(self, entry_id: int) -> Dict[str, Any]:
        """Stop time tracking"""
        return self._request("PATCH", f"time/{entry_id}/stop")


# ============== CONVENIENCE FUNCTIONS ==============

def create_task(title: str, **kwargs) -> Dict[str, Any]:
    """Quick task creation"""
    client = MissionControlClient()
    return client.create_task(title, **kwargs)


def update_task_status(task_id: int, status: str) -> Dict[str, Any]:
    """Quick status update"""
    client = MissionControlClient()
    return client.update_task_status(task_id, status)


def claim_task(task_id: int, agent_key: str) -> Dict[str, Any]:
    """Claim task by agent key (linus, carl, otto, lobsy)"""
    client = MissionControlClient()
    agent = client.get_agent_by_key(agent_key)
    if not agent:
        raise ValueError(f"Agent not found: {agent_key}")
    return client.claim_task(task_id, agent["id"])


def get_my_tasks(agent_key: str) -> List[Dict[str, Any]]:
    """Get tasks for agent by key"""
    client = MissionControlClient()
    agent = client.get_agent_by_key(agent_key)
    if not agent:
        raise ValueError(f"Agent not found: {agent_key}")
    return client.get_my_tasks(agent["id"])


def complete_task(task_id: int, **kwargs) -> Dict[str, Any]:
    """Quick task completion"""
    client = MissionControlClient()
    return client.complete_task(task_id, **kwargs)


# ============== EXAMPLE USAGE ==============

if __name__ == "__main__":
    # Example: Create a client
    mc = MissionControlClient()
    
    # Create a task
    task = mc.create_task(
        title="Test task from Python",
        description="This task was created using the Python library",
        priority=2,
        tags=["test", "python"],
        created_by=1  # Linus
    )
    print(f"✅ Created task #{task['id']}: {task['title']}")
    
    # Claim the task
    mc.claim_task(task['id'], agent_id=1)
    print(f"🎯 Task claimed by agent")
    
    # Add a comment
    mc.add_task_comment(task['id'], agent_id=1, comment="Working on this now!")
    print(f"💬 Comment added")
    
    # Get stats
    stats = mc.get_stats()
    print(f"\n📊 Mission-Control Stats:")
    print(f"   Total tasks: {stats['overall']['total_tasks']}")
    print(f"   In progress: {stats['overall']['in_progress_count']}")
    print(f"   Completed: {stats['overall']['done_count']}")
    
    # Complete the task
    mc.complete_task(task['id'], actual_hours=0.5)
    print(f"\n✅ Task completed!")
