from django.db import migrations, models


def clear_invalid_academic_years(apps, schema_editor):
    User = apps.get_model('accounts', 'User')
    User.objects.exclude(academic_year__isnull=True).exclude(academic_year__range=(1, 4)).update(academic_year=None)


class Migration(migrations.Migration):
    dependencies = [('accounts', '0001_initial')]

    operations = [
        migrations.RunPython(clear_invalid_academic_years, migrations.RunPython.noop),
        migrations.AddConstraint(
            model_name='user',
            constraint=models.CheckConstraint(
                condition=models.Q(('academic_year__isnull', True), ('academic_year__range', (1, 4)), _connector='OR'),
                name='academic_year_between_1_and_4',
            ),
        ),
    ]
