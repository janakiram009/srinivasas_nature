import secrets

from django.conf import settings
from django.core.cache import cache
from django.contrib.auth.hashers import make_password, check_password


def _otp_key(phone):
    return f"otp:{phone}"


def _attempt_key(phone):
    return f"otp_attempts:{phone}"


def _resend_key(phone):
    return f"otp_resend:{phone}"


def _send_limit_key(phone):
    return f"otp_sends:{phone}"


def generate_otp():
    length = settings.OTP_LENGTH
    return "".join(str(secrets.randbelow(10)) for _ in range(length))


def create_otp(phone):
    print(f"Creating OTP for phone: {phone}")  # Debugging line
    if cache.get(_resend_key(phone)):
        print(f"Resend limit reached for phone: {phone}")  # Debugging line
        raise ValueError("Please wait before requesting another OTP.")

    sends = cache.get(_send_limit_key(phone), 0)

    if sends >= settings.OTP_MAX_SENDS_PER_HOUR:
        print(f"Send limit reached for phone: {phone}")  # Debugging line
        raise ValueError("OTP request limit reached. Try again later.")

    otp = generate_otp()

    cache.set(
        _otp_key(phone),
        make_password(otp),
        timeout=settings.OTP_EXPIRY_SECONDS,
    )

    cache.delete(_attempt_key(phone))

    cache.set(
        _resend_key(phone),
        True,
        timeout=settings.OTP_RESEND_SECONDS,
    )

    cache.set(
        _send_limit_key(phone),
        sends + 1,
        timeout=3600,
    )

    return otp


def verify_otp(phone, submitted_otp):
    hashed_otp = cache.get(_otp_key(phone))

    if not hashed_otp:
        return False

    attempts = cache.get(_attempt_key(phone), 0)

    if attempts >= settings.OTP_MAX_ATTEMPTS:
        cache.delete(_otp_key(phone))
        return False

    cache.set(
        _attempt_key(phone),
        attempts + 1,
        timeout=settings.OTP_EXPIRY_SECONDS,
    )

    if not check_password(submitted_otp, hashed_otp):
        if attempts + 1 >= settings.OTP_MAX_ATTEMPTS:
            cache.delete(_otp_key(phone))
        return False

    cache.delete(_otp_key(phone))
    cache.delete(_attempt_key(phone))
    cache.delete(_resend_key(phone))

    return True
