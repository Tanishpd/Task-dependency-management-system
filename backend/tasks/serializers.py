"""
DRF Serializers for Task and TaskDependency models.
Handles JSON serialization/deserialization for API requests.
"""

from rest_framework import serializers
from .models import Task, TaskDependency


class TaskDependencySerializer(serializers.ModelSerializer):
    """
    Serializer for TaskDependency model.
    Includes task and depends_on details for API responses.
    """
    
    task_title = serializers.CharField(source='task.title', read_only=True)
    depends_on_title = serializers.CharField(source='depends_on.title', read_only=True)
    
    class Meta:
        model = TaskDependency
        fields = ['id', 'task', 'depends_on', 'task_title', 'depends_on_title', 'created_at']
        read_only_fields = ['id', 'created_at']


class TaskSerializer(serializers.ModelSerializer):
    """
    Serializer for Task model.
    Includes computed fields for dependencies and dependents.
    """
    
    # Read-only fields showing dependency relationships
    dependencies = serializers.SerializerMethodField()
    dependents = serializers.SerializerMethodField()
    
    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'status', 'priority',
            'created_at', 'updated_at', 'dependencies', 'dependents'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_dependencies(self, obj):
        """
        Get list of task IDs that this task depends on.
        """
        return list(obj.task_dependencies.values_list('depends_on_id', flat=True))
    
    def get_dependents(self, obj):
        """
        Get list of task IDs that depend on this task.
        """
        return list(TaskDependency.objects.filter(depends_on=obj).values_list('task_id', flat=True))


class TaskListSerializer(serializers.ModelSerializer):
    """
    Lightweight serializer for task lists (without dependency details).
    Used for performance optimization in list views.
    """
    
    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'status', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']


class AddDependencySerializer(serializers.Serializer):
    """
    Serializer for adding a dependency to a task.
    Used in POST /api/tasks/{task_id}/dependencies/
    
    Request body: {"depends_on_id": 5}
    """
    
    depends_on_id = serializers.IntegerField(min_value=1, required=True)
    
    def validate_depends_on_id(self, value):
        """
        Validate that the depends_on task exists.
        """
        if not Task.objects.filter(id=value).exists():
            raise serializers.ValidationError("Task with this ID does not exist.")
        return value
