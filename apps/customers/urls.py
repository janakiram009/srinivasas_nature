from django.urls import path
from . import views

app_name = "customers"

urlpatterns = [
    path("account/", views.account, name="account"),
    # Dashboard tabs
    path("orders/", views.orders, name="orders"),
    path("wishlist/", views.wishlist, name="wishlist"),
    path("profile/", views.profile, name="profile"),
    path("addresses/", views.addresses, name="addresses"),
]
