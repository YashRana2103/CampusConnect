from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [('notifications', '0002_alter_notification_type')]

    operations = [
        migrations.AlterField(
            model_name='notification',
            name='type',
            field=models.CharField(
                choices=[
                    ('REQUEST_RECEIVED', 'Request Received'),
                    ('REQUEST_ACCEPTED', 'Request Accepted'),
                    ('REQUEST_REJECTED', 'Request Rejected'),
                    ('SESSION_RESCHEDULED', 'Session Rescheduled'),
                    ('SESSION_CANCELLED', 'Session Cancelled'),
                    ('SESSION_COMPLETED', 'Session Completed'),
                    ('MESSAGE_RECEIVED', 'Message Received'),
                ],
                max_length=30,
            ),
        ),
    ]
