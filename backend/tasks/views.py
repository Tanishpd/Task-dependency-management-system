"""
API Views for Task Dependency Management System.
Implements all required API endpoints with proper error handling and validation.
"""

from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db import transaction
from django.shortcuts import get_object_or_404

from .models import Task, TaskDependency
from .serializers import (
    TaskSerializer, TaskListSerializer, 
    TaskDependencySerializer, AddDependencySerializer
)
from .services import DependencyService, StatusUpdateService


class TaskViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Task CRUD operations and dependency management.
    
    Endpoints:
    - GET /api/tasks/ - List all tasks
    - POST /api/tasks/ - Create a new task
    - GET /api/tasks/{id}/ - Get task details
    - PATCH /api/tasks/{id}/ - Update task (status, title, description)
    - DELETE /api/tasks/{id}/ - Delete task (with dependency check)
    - POST /api/tasks/{id}/dependencies/ - Add dependency
    - GET /api/tasks/{id}/dependencies/ - Get task dependencies
    - DELETE /api/tasks/{id}/dependencies/{dep_id}/ - Remove dependency
    - GET /api/tasks/{id}/dependents/ - Get tasks that depend on this task
    """
    
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    
    def create(self, request, *args, **kwargs):
        """
        Create a new task.
        Initial status is always 'pending' as per requirement.
        
        Request body: {"title": "Task name", "description": "Optional description"}
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Ensure initial status is pending
        task = serializer.save(status='pending')
        
        return Response(
            TaskSerializer(task).data,
            status=status.HTTP_201_CREATED
        )
    
    def update(self, request, *args, **kwargs):
        """
        Update task fields.
        If status is changed to 'completed', cascade update to dependent tasks.
        
        Fulfills requirement: "When a task is marked 'completed', update all tasks that depend on it"
        """
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        old_status = instance.status
        
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        
        with transaction.atomic():
            task = serializer.save()
            
            # If status changed to 'completed', cascade update dependent tasks
            if old_status != 'completed' and task.status == 'completed':
                StatusUpdateService.cascade_status_update(task)
            
            # If dependencies changed or status changed, re-evaluate this task's status
            elif task.status != 'completed':
                StatusUpdateService.update_task_status(task)
        
        return Response(TaskSerializer(task).data)
    
    def destroy(self, request, *args, **kwargs):
        """
        Delete a task.
        
        EDGE CASE: Prevent deletion if other tasks depend on this task.
        Show which tasks will be affected.
        
        Fulfills requirement: "Warn user that other tasks depend on this. Show which tasks will be affected."
        """
        instance = self.get_object()
        
        # Check if other tasks depend on this task
        dependents = instance.get_dependents()
        
        if dependents.exists():
            dependent_list = [
                {'id': task.id, 'title': task.title} 
                for task in dependents
            ]
            return Response(
                {
                    'error': 'Cannot delete task with dependencies',
                    'message': f'Task "{instance.title}" cannot be deleted because {dependents.count()} other task(s) depend on it.',
                    'dependent_tasks': dependent_list
                },
                status=status.HTTP_400_BAD_REQUEST
            )
        
        instance.delete()
        return Response(
            {'message': 'Task deleted successfully'},
            status=status.HTTP_204_NO_CONTENT
        )
    
    @action(detail=True, methods=['post'], url_path='dependencies')
    def add_dependency(self, request, pk=None):
        """
        Add a dependency to a task.
        
        API Endpoint: POST /api/tasks/{task_id}/dependencies/
        Request Body: {"depends_on_id": 5}
        
        TASK 2: Circular Dependency Detection
        - Uses DFS algorithm to detect cycles
        - Returns error with cycle path if circular dependency detected
        - Prevents saving the dependency if circular
        
        Error Response (if circular):
        {
            "error": "Circular dependency detected",
            "path": [1, 3, 5, 1]
        }
        """
        task = self.get_object()
        serializer = AddDependencySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        depends_on_id = serializer.validated_data['depends_on_id']
        
        # Use DependencyService to check for circular dependencies
        success, error_message, cycle_path, dependency = DependencyService.add_dependency(
            task.id, 
            depends_on_id
        )
        
        if not success:
            # Circular dependency detected or other error
            response_data = {'error': error_message}
            
            if cycle_path:
                response_data['path'] = cycle_path
            
            return Response(
                response_data,
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Dependency added successfully
        # Now update the task's status based on new dependencies
        with transaction.atomic():
            StatusUpdateService.update_task_status(task)
        
        return Response(
            {
                'message': 'Dependency added successfully',
                'dependency': TaskDependencySerializer(dependency).data,
                'task': TaskSerializer(Task.objects.get(id=task.id)).data
            },
            status=status.HTTP_201_CREATED
        )
    
    @action(detail=True, methods=['get'], url_path='dependencies')
    def list_dependencies(self, request, pk=None):
        """
        Get all dependencies for a task.
        
        API Endpoint: GET /api/tasks/{task_id}/dependencies/
        """
        task = self.get_object()
        dependencies = TaskDependency.objects.filter(task=task).select_related('depends_on')
        serializer = TaskDependencySerializer(dependencies, many=True)
        
        return Response(serializer.data)
    
    @action(detail=True, methods=['delete'], url_path='dependencies/remove/(?P<dep_id>[^/.]+)')
    def remove_dependency(self, request, pk=None, dep_id=None):
        """
        Remove a specific dependency from a task.
        
        API Endpoint: DELETE /api/tasks/{task_id}/dependencies/remove/{depends_on_id}/
        dep_id is the ID of the task that this task depends on (not the TaskDependency ID)
        """
        task = self.get_object()
        
        try:
            # Find the dependency by the depends_on task ID
            dependency = TaskDependency.objects.get(task=task, depends_on_id=dep_id)
        except TaskDependency.DoesNotExist:
            return Response(
                {'error': 'Dependency not found'},
                status=status.HTTP_404_NOT_FOUND
            )
        
        with transaction.atomic():
            dependency.delete()
            
            # Re-evaluate task status after removing dependency
            StatusUpdateService.update_task_status(task)
        
        return Response(
            {
                'message': 'Dependency removed successfully',
                'task': TaskSerializer(Task.objects.get(id=task.id)).data
            },
            status=status.HTTP_200_OK
        )
    
    @action(detail=True, methods=['get'], url_path='dependents')
    def list_dependents(self, request, pk=None):
        """
        Get all tasks that depend on this task.
        
        API Endpoint: GET /api/tasks/{task_id}/dependents/
        Useful for showing "which tasks are blocking which" in the UI.
        """
        task = self.get_object()
        dependents = task.get_dependents()
        serializer = TaskListSerializer(dependents, many=True)
        
        return Response({
            'count': dependents.count(),
            'dependents': serializer.data
        })
