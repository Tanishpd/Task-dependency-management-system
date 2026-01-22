"""
TASK 2: CIRCULAR DEPENDENCY DETECTION
Implement DFS-based algorithm to detect circular dependencies

Requirements fulfilled:
- Use Depth-First Search (DFS) or similar graph algorithm
- Return True/False if circular dependency exists
- If circular dependency found, return the exact path (e.g., [1, 3, 5, 1])
- Prevent saving the dependency if circular

Algorithm Explanation (for DECISIONS.md):
1. Use DFS with recursion stack to track the current path
2. Start from the task that wants to add a new dependency
3. Traverse all dependencies recursively
4. If we encounter a task already in the current recursion stack, we found a cycle
5. Return the cycle path by tracking the visited nodes in order

Time Complexity: O(V + E) where V = tasks, E = dependencies
Space Complexity: O(V) for recursion stack
"""

from typing import List, Tuple, Optional
from .models import Task, TaskDependency


class CircularDependencyDetector:
    """
    Detects circular dependencies in task dependency graph using DFS.
    """
    
    def __init__(self):
        self.visited = set()  # All visited nodes (for optimization)
        self.rec_stack = []   # Current path being explored (for cycle detection)
    
    def detect_cycle(self, task_id: int, new_dependency_id: int) -> Tuple[bool, Optional[List[int]]]:
        """
        Check if adding new_dependency_id as a dependency of task_id would create a cycle.
        
        Args:
            task_id: ID of the task that wants to add a dependency
            new_dependency_id: ID of the task to be added as dependency
        
        Returns:
            Tuple of (has_cycle: bool, cycle_path: List[int] or None)
            - If no cycle: (False, None)
            - If cycle detected: (True, [task_ids forming the cycle])
        
        Logic:
        - Temporarily assume the new dependency exists
        - Start DFS from new_dependency_id
        - If we reach task_id during traversal, we have a cycle
        """
        
        # Edge case: Self-dependency (task depends on itself)
        if task_id == new_dependency_id:
            return True, [task_id, task_id]
        
        # Check if adding this dependency would create a cycle
        # Start DFS from the new dependency and see if we can reach the original task
        self.visited = set()
        self.rec_stack = []
        
        has_cycle = self._dfs(new_dependency_id, task_id)
        
        if has_cycle:
            # Cycle detected: extract the cycle path from rec_stack
            # The cycle is from task_id back to task_id
            cycle_path = self.rec_stack + [task_id]
            return True, cycle_path
        
        return False, None
    
    def _dfs(self, current_task_id: int, target_task_id: int) -> bool:
        """
        Recursive DFS to check if we can reach target_task_id from current_task_id.
        
        Args:
            current_task_id: Current node in DFS traversal
            target_task_id: Target node we're looking for (would create cycle)
        
        Returns:
            True if target is reachable (cycle detected), False otherwise
        """
        
        # If we reached the target task, we found a cycle
        if current_task_id == target_task_id:
            return True
        
        # If already visited in this path, skip (optimization)
        if current_task_id in self.visited:
            return False
        
        # Mark as visited and add to current path
        self.visited.add(current_task_id)
        self.rec_stack.append(current_task_id)
        
        # Get all dependencies of current task
        dependencies = TaskDependency.objects.filter(
            task_id=current_task_id
        ).values_list('depends_on_id', flat=True)
        
        # Recursively check all dependencies
        for dep_id in dependencies:
            if self._dfs(dep_id, target_task_id):
                return True  # Cycle found in recursive call
        
        # Backtrack: remove from current path
        self.rec_stack.pop()
        
        return False  # No cycle found in this path


class DependencyService:
    """
    Service layer for managing task dependencies.
    Handles circular dependency detection and validation.
    """
    
    @staticmethod
    def can_add_dependency(task_id: int, depends_on_id: int) -> Tuple[bool, Optional[str], Optional[List[int]]]:
        """
        Check if a dependency can be added without creating a circular dependency.
        
        Args:
            task_id: ID of the task that wants to add a dependency
            depends_on_id: ID of the task to be added as dependency
        
        Returns:
            Tuple of (can_add: bool, error_message: str or None, cycle_path: List[int] or None)
        
        Requirements fulfilled:
        - Prevent saving the dependency if circular
        - Return the exact cycle path if detected
        """
        
        # Validate that both tasks exist
        try:
            task = Task.objects.get(id=task_id)
            depends_on = Task.objects.get(id=depends_on_id)
        except Task.DoesNotExist:
            return False, "One or both tasks do not exist.", None
        
        # Check for self-dependency
        if task_id == depends_on_id:
            return False, "A task cannot depend on itself.", [task_id, task_id]
        
        # Check if dependency already exists
        if TaskDependency.objects.filter(task_id=task_id, depends_on_id=depends_on_id).exists():
            return False, "This dependency already exists.", None
        
        # Check for circular dependency using DFS
        detector = CircularDependencyDetector()
        has_cycle, cycle_path = detector.detect_cycle(task_id, depends_on_id)
        
        if has_cycle:
            return False, "Circular dependency detected", cycle_path
        
        return True, None, None
    
    @staticmethod
    def add_dependency(task_id: int, depends_on_id: int) -> Tuple[bool, Optional[str], Optional[List[int]], Optional[TaskDependency]]:
        """
        Add a dependency after validation.
        
        Returns:
            Tuple of (success: bool, error_message: str or None, cycle_path: List[int] or None, dependency: TaskDependency or None)
        """
        can_add, error_message, cycle_path = DependencyService.can_add_dependency(task_id, depends_on_id)
        
        if not can_add:
            return False, error_message, cycle_path, None
        
        # Create the dependency
        dependency = TaskDependency.objects.create(
            task_id=task_id,
            depends_on_id=depends_on_id
        )
        
        return True, None, None, dependency


class StatusUpdateService:
    """
    TASK 3: AUTO STATUS UPDATE
    Service for automatically updating task statuses based on dependencies.
    
    Status Update Rules (as per requirements):
    1. If ALL dependencies are 'completed' → set status to 'in_progress' (ready to work)
    2. If ANY dependency is 'blocked' → set status to 'blocked'
    3. If dependencies exist but not all completed → status remains 'pending'
    4. When a task is marked 'completed', update all tasks that depend on it
    """
    
    @staticmethod
    def update_task_status(task: Task) -> str:
        """
        Automatically update a task's status based on its dependencies.
        
        Args:
            task: Task object to update
        
        Returns:
            New status of the task
        
        Logic:
        - Get all dependencies for this task
        - Check their statuses
        - Apply status update rules
        - Save the task if status changed
        """
        
        # Get all dependencies for this task
        dependencies = task.get_dependencies()
        
        # If no dependencies, task can be worked on (but don't auto-change user's manual status)
        if not dependencies.exists():
            return task.status
        
        # Get status of all dependencies
        dependency_statuses = list(dependencies.values_list('status', flat=True))
        
        # Rule 2: If ANY dependency is 'blocked' → set status to 'blocked'
        if 'blocked' in dependency_statuses:
            if task.status != 'blocked':
                task.status = 'blocked'
                task.save()
            return 'blocked'
        
        # Rule 1: If ALL dependencies are 'completed' → set status to 'in_progress'
        if all(status == 'completed' for status in dependency_statuses):
            # Only auto-update if currently pending or blocked
            # Don't override if user manually set to completed or in_progress
            if task.status in ['pending', 'blocked']:
                task.status = 'in_progress'
                task.save()
            return task.status
        
        # Rule 3: If dependencies exist but not all completed → status remains 'pending'
        # (unless it's already blocked or user manually changed it)
        if task.status not in ['blocked', 'completed', 'in_progress']:
            task.status = 'pending'
            task.save()
        
        return task.status
    
    @staticmethod
    def cascade_status_update(task: Task):
        """
        Rule 4: When a task is marked 'completed', update all tasks that depend on it.
        
        This is called after a task status is changed (especially to 'completed').
        Updates all dependent tasks' statuses based on their dependency rules.
        
        Args:
            task: Task that was just updated
        """
        
        # Get all tasks that depend on this task
        dependent_tasks = task.get_dependents()
        
        # Update status for each dependent task
        for dependent_task in dependent_tasks:
            StatusUpdateService.update_task_status(dependent_task)
            
            # Recursively cascade if this dependent task was just completed
            # (This handles chains of dependencies)
            if dependent_task.status == 'completed':
                StatusUpdateService.cascade_status_update(dependent_task)
