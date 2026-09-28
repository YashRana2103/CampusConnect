from .models import Notification


def notify(user, notif_type, message):
    """
    Small helper so other apps (learning, ratings, etc.) can fire a
    notification with one line instead of importing the model directly
    everywhere. Deliberately just a thin wrapper -- no async/queue here,
    this is a college-project scale app, not something that needs a task
    queue for a single DB write.
    """
    return Notification.objects.create(user=user, type=notif_type, message=message)
