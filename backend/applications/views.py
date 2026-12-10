
from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied, ValidationError

from projects.models import Project
from .models import Application
from .serializers import ApplicationSerializer


class ApplicationListCreateView(generics.ListCreateAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == 'freelancer':
            return Application.objects.filter(
                freelancer=user
            ).order_by('-created_at')

        return Application.objects.filter(
            project__owner=user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        user = self.request.user

        if user.role != 'freelancer':
            raise PermissionDenied(
                'Only freelancers can apply for projects.'
            )

        project = serializer.validated_data['project']

        if project.owner == user:
            raise PermissionDenied(
                'You cannot apply to your own project.'
            )
        if project.status == Project.Status.COMPLETED:
            raise PermissionDenied(
                'You cannot apply to a completed project.'
            )

        if Application.objects.filter(
            project=project,
            freelancer=user
        ).exists():
            raise ValidationError(
                'You have already applied to this project.'
            )

        serializer.save(freelancer=user)


class ApplicationDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        if user.role == 'client':
            return Application.objects.filter(
                project__owner=user
            )

        return Application.objects.filter(
            freelancer=user
        )

    def perform_update(self, serializer):
        application = serializer.instance
        user = self.request.user

        if user.role != 'client':
            raise PermissionDenied(
                'Only clients can update application status.'
            )

        if application.project.owner != user:
            raise PermissionDenied(
                'You can only manage applications for your own projects.'
            )

        if set(self.request.data.keys()) != {'status'}:
            raise ValidationError(
                'You can only update application status.'
            )

        status = self.request.data.get('status')

        if status not in [
            Application.Status.ACCEPTED,
            Application.Status.REJECTED
        ]:
            raise ValidationError(
                'Status must be accepted or rejected.'
            )

        serializer.save(status=status)
