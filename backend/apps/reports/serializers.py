from rest_framework import serializers
from .models import AssetLiability

class AssetLiabilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = AssetLiability
        fields = ['id', 'name', 'type', 'value', 'description', 'created_at', 'updated_at']
        read_only_fields = ['id', 'created_at', 'updated_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        return super().create(validated_data)
