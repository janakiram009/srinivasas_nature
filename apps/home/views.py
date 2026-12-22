from django.shortcuts import render
from .models import HomePageAnnouncements


def home(request):
    announcements = (
        HomePageAnnouncements.objects.filter(current_image=True)
        .order_by("-upload_date")
        .first()
    )
    banner_image_url = (
        announcements.banner_image.url
        if announcements
        else "media/home/announcements/banners/banner.jpg"
    )

    context = {
        "banner_image_url": banner_image_url,
        "js_file": "home.js",
    }
    return render(request, "home/index.html", context=context)
