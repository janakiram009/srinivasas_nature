import os

from PIL import Image
from django.db import models
from django.conf import settings


def upload_to(instance, filename):
    return f"home/announcements/uploads/{filename}"


class HomePageAnnouncements(models.Model):
    title = models.CharField(max_length=255)
    banner_image = models.ImageField(upload_to=upload_to)
    upload_date = models.DateTimeField(auto_now_add=True, null=True)
    current_image = models.BooleanField(default=True)

    def save(self, *args, **kwargs):

        super().save(*args, **kwargs)

        if self._state.adding or self.current_image:
            print("Saving HomePageAnnouncements instance and updating banner image...")
            HomePageAnnouncements.objects.exclude(pk=self.pk).update(
                current_image=False
            )

            source = self.banner_image.path

            destination_folder = os.path.join(
                settings.MEDIA_ROOT, "home/announcements/banners"
            )

            os.makedirs(destination_folder, exist_ok=True)

            destination = os.path.join(destination_folder, "banner.jpg")

            with Image.open(source) as img:
                img.convert("RGB").save(destination, "JPEG", quality=95)

    def __str__(self):
        return "CURRENT IMAGE | " + self.title if self.current_image else self.title
