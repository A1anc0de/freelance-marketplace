
from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied

from .models import Project
from .serializers import ProjectSerializer


class ProjectListCreateView(generics.ListCreateAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == 'client':
            return Project.objects.filter(
                owner=user
            ).order_by('-created_at')

        return Project.objects.all().order_by('-created_at')

    def perform_create(self, serializer):
        if self.request.user.role != 'client':
            raise PermissionDenied(
                'Only clients can create projects.'
            )

        serializer.save(owner=self.request.user)


class ProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == 'client':
            return Project.objects.filter(owner=user)

        return Project.objects.all()

    def perform_update(self, serializer):
        if serializer.instance.owner != self.request.user:
            raise PermissionDenied(
                'You can only update your own projects.'
            )

        serializer.save()

    def perform_destroy(self, instance):
        if instance.owner != self.request.user:
            raise PermissionDenied(
                'You can only delete your own projects.'
            )

        instance.delete()