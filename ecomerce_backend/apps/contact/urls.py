from django.urls import path
from .views import ContactView, ContactMessageListView

urlpatterns = [
    path('', ContactView.as_view(), name='contact'),
    path('messages/', ContactMessageListView.as_view(), name='contact-messages'),
]