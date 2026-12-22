import logging

from django.conf import settings
from django.core.exceptions import ImproperlyConfigured

logger = logging.getLogger(__name__)


def send_otp_sms(phone, otp):
    if settings.DEBUG:
        # Development only. Never expose OTPs in production logs.
        logger.info("Development OTP for %s: %s", phone, otp)
        return

    raise ImproperlyConfigured(
        "Configure your production SMS provider before enabling OTP login."
    )
