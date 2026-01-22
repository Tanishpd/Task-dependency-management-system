"""
TASK 1: DATABASE MODELS
Design and implement Task and TaskDependency models

Requirements fulfilled:
- Task model with id, title, description, status, created_at, updated_at
- TaskDependency model with id, task (FK), depends_on (FK), created_at
- Status choices: pending, in_progress, completed, blocked
- Keep it simple - only required fields for core functionality
"""

from django.db import models
from django.core.exceptions import ValidationError


class Task(models.Model):
    """
    Task model representing a single task in the system.
    
    Fields:
    - id: Auto-generated primary key
    - title: Task title (max 255 characters)
    - description: Optional detailed description
    - status: Current task status (pending/in_progress/completed/blocked)
    - created_at: Timestamp when task was created
    - updated_at: Timestamp when task was last modified
    """
    
    # Status choices as per requirement
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('blocked', 'Blocked'),
    ]
    
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )
    priority = models.IntegerField(
        default=3,
        choices=[(i, str(i)) for i in range(1, 6)],
        help_text='Priority from 1 (highest) to 5 (lowest)'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'tasks'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['status']),
            models.Index(fields=['-created_at']),
        ]
    
    def __str__(self):
        return f"{self.id}: {self.title} ({self.status})"
    
    def get_dependencies(self):
        """
        Get all tasks that this task depends on.
        Returns queryset of Task objects.
        """
        dependency_ids = self.task_dependencies.values_list('depends_on_id', flat=True)
        return Task.objects.filter(id__in=dependency_ids)
    
    def get_dependents(self):
        """
        Get all tasks that depend on this task.
        Returns queryset of Task objects.
        """
        dependent_ids = TaskDependency.objects.filter(
            depends_on=self
        ).values_list('task_id', flat=True)
        return Task.objects.filter(id__in=dependent_ids)


class TaskDependency(models.Model):
    """
    TaskDependency model representing dependency relationships between tasks.
    
    A dependency means: task_id depends on depends_on_id to be completed first.
    Example: If Task 3 depends on Task 1, then Task 1 must complete before Task 3.
    
    Fields:
    - id: Auto-generated primary key
    - task: Foreign key to the task that has the dependency
    - depends_on: Foreign key to the task that must be completed first
    - created_at: Timestamp when dependency was created
    """
    
    task = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='task_dependencies'
    )
    depends_on = models.ForeignKey(
        Task,
        on_delete=models.CASCADE,
        related_name='dependent_tasks'
    )
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'task_dependencies'
        # Ensure unique constraint: a task can only depend on another task once
        unique_together = ('task', 'depends_on')
        indexes = [
            models.Index(fields=['task']),
            models.Index(fields=['depends_on']),
        ]
    
    def __str__(self):
        return f"Task {self.task_id} depends on Task {self.depends_on_id}"
    
    def clean(self):
        """
        Validation: Prevent a task from depending on itself.
        This fulfills the requirement: "Cannot add a task as a dependency to itself"
        """
        if self.task_id == self.depends_on_id:
            raise ValidationError("A task cannot depend on itself.")
    
    def save(self, *args, **kwargs):
        """Override save to call full_clean for validation"""
        self.full_clean()
        super().save(*args, **kwargs)
