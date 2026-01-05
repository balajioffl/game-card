from django.db import models
from django.utils import timezone
from datetime import timedelta
from django.contrib.auth.models import User


class Wallet(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    balance = models.IntegerField(default=100)

    def __str__(self):
        return self.user.username

class EmailOTP(models.Model):
    email = models.EmailField(unique=True)
    otp = models.CharField(max_length=6)
    created_at = models.DateTimeField(auto_now_add=True)
    is_verified = models.BooleanField(default=False)

    def is_expired(self):
        return timezone.now() > self.created_at + timedelta(minutes=5)

    def __str__(self):
        return f"{self.email} - {self.otp}"


class GameRound(models.Model):
    game_type = models.CharField(max_length=10)
    result_number = models.IntegerField(null=True, blank=True)
    result_color = models.CharField(max_length=10, null=True, blank=True)
    result_size = models.CharField(max_length=10, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class Bet(models.Model):
    STATUS = (
        ("PENDING", "PENDING"),
        ("WIN", "WIN"),
        ("LOSE", "LOSE"),
    )

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    round = models.ForeignKey(GameRound, on_delete=models.CASCADE)
    bet_type = models.CharField(max_length=10)
    bet_value = models.CharField(max_length=10)
    amount = models.IntegerField()
    multiplier = models.IntegerField()
    status = models.CharField(max_length=10, choices=STATUS, default="PENDING")
    win_amount = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
