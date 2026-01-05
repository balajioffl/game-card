
from django.contrib import admin
from django.urls import path

from .views import (
    place_bet,
    latest_result,
    SendEmailOtpView,
    RegisterView,
    LoginView,
    run_game,
    wallet_balance,
    user_last_bet
)

urlpatterns = [
    path("bet/", place_bet),
    path("last-bet/", user_last_bet),
    path("result/", latest_result),
    path("send-email-otp/", SendEmailOtpView.as_view()),
    path("register/", RegisterView.as_view()),
    path("login/", LoginView.as_view()),
    path("run-game/", run_game),
    path("wallet/", wallet_balance),
]
