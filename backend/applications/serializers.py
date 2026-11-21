
from rest_framework import serializers

from .models import Application


class ApplicationSerializer(serializers.ModelSerializer):
    freelancer = serializers.ReadOnlyField(
        source='freelancer.username'
    )

    project_title = serializers.ReadOnlyField(
        source='project.title'
    )

    class Meta:
        model = Application
        fields = [
            'id',
            'project',
            'project_title',
            'freelancer',
            'cover_letter',
            'status',
            'created_at',
        ]

        read_only_fields = [
            'id',
            'freelancer',
            'status',
            'created_at',
        ]
