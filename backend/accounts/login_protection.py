"""Authentification avec compteur d'échecs et blocage temporaire."""
import math
from datetime import timedelta

from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils import timezone
from django.utils.crypto import salted_hmac
from rest_framework.exceptions import APIException

from .models import LoginThrottle

User = get_user_model()

_COUNTER_FIELDS = ["failed_login_attempts", "locked_until"]

#refuse le login
class LoginRefused(APIException):

    status_code = 401

    def __init__(self, detail: str, code: str, **extra: object) -> None:
        super().__init__(detail, code)
        self.detail = {"detail": detail, "code": code, **extra}

#blocker l'acceé de tantative de connexion
class AccountLocked(LoginRefused):
    status_code = 429

    def __init__(self, retry_after: int) -> None:
        super().__init__(
            "Trop de tentatives incorrectes. Connexion temporairement bloquée.",
            "account_locked",
            locked=True,
            retry_after=retry_after,
            attempts_remaining=0,
        )
        self.wait = retry_after


def authenticate_with_lockout(username: str, password: str):
    user, error = _check_credentials(username, password)

    if error is not None:
        raise error
    return user


@transaction.atomic
def _check_credentials(username: str, password: str):
    max_attempts = settings.LOGIN_MAX_ATTEMPTS
    lock_seconds = settings.LOGIN_LOCK_SECONDS

    # select_for_update : les requêtes simultanées passent une par une.
    user = User.objects.select_for_update().filter(username=username).first()
    record = user or _throttle_for(username)
    now = timezone.now()

    if record.locked_until and record.locked_until > now:
        remaining = math.ceil((record.locked_until - now).total_seconds())
        return None, AccountLocked(max(1, remaining))

    if record.locked_until:  # blocage expiré : on repart de zéro
        record.failed_login_attempts = 0
        record.locked_until = None

    if user is None:
        User().set_password(password)  # temps de réponse comparable
        password_ok = False
    else:
        password_ok = user.check_password(password)

    if not password_ok:
        record.failed_login_attempts += 1
        if record.failed_login_attempts >= max_attempts:
            record.locked_until = now + timedelta(seconds=lock_seconds)
        _save_counter(record)
        if record.locked_until:
            return None, AccountLocked(lock_seconds)
        return None, LoginRefused(
            "Identifiants incorrects.",
            "authentication_failed",
            locked=False,
            attempts_remaining=max_attempts - record.failed_login_attempts,
        )

    if not user.is_active:
        return None, LoginRefused("Ce compte est désactivé.", "account_disabled")

    user.failed_login_attempts = 0
    user.locked_until = None
    _save_counter(user)
    return user, None


def _throttle_for(username: str) -> LoginThrottle:
    digest = salted_hmac(
        "accounts.login_throttle", username, algorithm="sha256"
    ).hexdigest()
    throttle, _ = LoginThrottle.objects.select_for_update().get_or_create(
        identifier=digest
    )
    return throttle


def _save_counter(record) -> None:
    extra = ["updated_at"] if isinstance(record, LoginThrottle) else []
    record.save(update_fields=_COUNTER_FIELDS + extra)
