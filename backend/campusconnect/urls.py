from django.contrib import admin
from django.urls import include, path
from django.conf import settings
from django.conf.urls.static import static
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from skills.views import UserSkillViewSet

router = DefaultRouter()
router.register(r'skills/mine', UserSkillViewSet, basename='my-skills')

urlpatterns = [
    path('admin/', admin.site.urls),

    # Auth
    path('api/auth/login/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/login/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    path('api/', include('accounts.urls')),
    path('api/', include('skills.urls')),
    path('api/', include('learning.urls')),
    path('api/', include('notifications.urls')),
    path('api/', include('messaging.urls')),
    path('api/', include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
