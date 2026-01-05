from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.models import User
from django.core.mail import send_mail
from django.utils import timezone
from datetime import timedelta

from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import api_view, permission_classes

from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from rest_framework_simplejwt.tokens import RefreshToken

from .utils import generate_otp
from .models import GameRound, Bet, Wallet ,EmailOTP
import random

from rest_framework.pagination import LimitOffsetPagination

from rest_framework.permissions import AllowAny
from rest_framework.decorators import api_view, permission_classes


@api_view(["POST"])
def run_game(request):
    generate_result()
    return Response({"message": "Result generated"})

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def wallet_balance(request):
    wallet, _ = Wallet.objects.get_or_create(user=request.user)
    return Response({"balance": wallet.balance})


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def user_last_bet(request):
    bet = Bet.objects.filter(user=request.user).order_by("-id").first()
    if not bet:
        return Response(None)

    return Response({
        "status": bet.status,
        "win_amount": bet.win_amount,
        "bet_type": bet.bet_type,
        "bet_value": bet.bet_value
    })


@api_view(["GET"])
@permission_classes([AllowAny])
def latest_result(request):
    paginator = LimitOffsetPagination()
    paginator.default_limit = 10
    paginator.max_limit = 50

    queryset = GameRound.objects.order_by("-id")
    page = paginator.paginate_queryset(queryset, request)

    data = []
    for r in page:
        colors = ["red", "violet"] if r.result_number == 0 else [r.result_color]

        data.append({
            "period": r.id,
            "number": r.result_number,
            "size": r.result_size,
            "colors": colors
        })

    return paginator.get_paginated_response(data)

    rounds = GameRound.objects.order_by("-id")[:10]  

    data = []
    for r in rounds:
        colors = ["red", "violet"] if r.result_number == 0 else [r.result_color]

        data.append({
            "period": r.id,
            "number": r.result_number,
            "size": r.result_size,
            "colors": colors
        })

    return Response(data)

@api_view(["POST"])
@permission_classes([IsAuthenticated])
def place_bet(request):
    user = request.user
    data = request.data

    bet_type = data.get("bet_type")
    bet_value = data.get("bet_value")
    amount = int(data.get("amount", 0))
    multiplier = int(data.get("multiplier", 1))

    if not all([bet_type, bet_value, amount, multiplier]):
        return Response({"error": "Invalid data"}, status=400)

    wallet = Wallet.objects.get(user=user)

    if wallet.balance < amount:
        return Response({"error": "Insufficient balance"}, status=400)

    round_obj = GameRound.objects.last()
    if not round_obj:
        return Response({"error": "No active round"}, status=400)

    # Deduct wallet
    wallet.balance -= amount
    wallet.save()

    Bet.objects.create(
        user=user,
        round=round_obj,
        bet_type=bet_type,   # "Number" / "Color" / "Size"
        bet_value=str(bet_value),
        amount=amount,
        multiplier=multiplier,
        status="PENDING"
    )

    return Response({
        "message": "Bet placed successfully",
        "balance": wallet.balance
    })

    user = request.user
    data = request.data

    bet_type = data.get("bet_type")
    bet_value = data.get("bet_value")
    amount = int(data.get("amount"))
    multiplier = int(data.get("multiplier"))

    if not all([bet_type, bet_value, amount, multiplier]):
        return Response({"error": "Invalid data"}, status=400)

    wallet = Wallet.objects.get(user=user)

    if wallet.balance < amount:
        return Response({"error": "Insufficient balance"}, status=400)

    round = GameRound.objects.last()
    if not round:
        return Response({"error": "No active round"}, status=400)

    # Deduct wallet
    wallet.balance -= amount
    wallet.save()

    Bet.objects.create(
        user=user,
        round=round,
        bet_type=bet_type,
        bet_value=str(bet_value),
        amount=amount,
        multiplier=multiplier,
        status="PENDING"
    )

    return Response({
        "message": "Bet placed successfully",
        "balance": wallet.balance
    })


def generate_result():
    number = random.randint(0, 9)

    if number in [1, 3, 7, 9]:
        color = "green"
    elif number in [2, 4, 6, 8]:
        color = "red"
    else:
        color = "violet"

    size = "big" if number >= 5 else "small"

    round_obj = GameRound.objects.create(
        game_type="30s",
        result_number=number,
        result_color=color,
        result_size=size
    )

    # 🔁 SETTLE ALL PENDING BETS FOR THIS ROUND
    bets = Bet.objects.filter(round=round_obj, status="PENDING")

    for bet in bets:
        win = False

        # Compare bet type and value
        if bet.bet_type.lower() == "number" and bet.bet_value == str(number):
            win = True
        elif bet.bet_type.lower() == "color" and bet.bet_value.lower() == color:
            win = True
        elif bet.bet_type.lower() == "size" and bet.bet_value.lower() == size:
            win = True

        # Update bet and wallet
        if win:
            win_amount = bet.amount * bet.multiplier
            bet.status = "WIN"
            bet.win_amount = win_amount

            wallet = Wallet.objects.get(user=bet.user)
            wallet.balance += win_amount
            wallet.save()
        else:
            bet.status = "LOSE"
            bet.win_amount = 0

        bet.save()

class SendEmailOtpView(APIView):
    permission_classes = [AllowAny]   
    def post(self, request):
        email = request.data.get("email")
        if not email:
            return Response({"error": "Email is required"}, status=status.HTTP_400_BAD_REQUEST)

        # Check if user is requesting OTP too soon
        existing = EmailOTP.objects.filter(email=email).first()
        if existing and (timezone.now() - existing.created_at).seconds < 60:
            return Response({"error": "Please wait 1 minute before requesting a new OTP"}, status=400)

        otp = generate_otp()

        # Store or update OTP
        EmailOTP.objects.update_or_create(
            email=email,
            defaults={"otp": otp, "is_verified": False, "created_at": timezone.now()}
        )

        # Send email
        send_mail(
            subject="Your OTP Code",
            message=f"Your OTP is {otp}. It expires in 5 minutes.",
            from_email="hari.sdckap@gmail.com",  
            recipient_list=[email],
            fail_silently=False,
        )

        return Response({"message": "OTP sent successfully"}, status=status.HTTP_200_OK)


class RegisterView(APIView):
    permission_classes = [AllowAny]   
    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")
        otp = request.data.get("otp")

        if not email or not password or not otp:
            return Response({"error": "All fields are required"}, status=status.HTTP_400_BAD_REQUEST)

        try:
            email_otp = EmailOTP.objects.get(email=email)
        except EmailOTP.DoesNotExist:
            return Response({"error": "OTP not sent to this email"}, status=status.HTTP_400_BAD_REQUEST)

        if email_otp.is_verified:
            return Response({"error": "OTP already used"}, status=status.HTTP_400_BAD_REQUEST)

        if email_otp.otp != otp:
            return Response({"error": "Invalid OTP"}, status=status.HTTP_400_BAD_REQUEST)

        if email_otp.is_expired():
            return Response({"error": "OTP expired"}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(email=email).exists():
            return Response({"error": "User already exists"}, status=status.HTTP_400_BAD_REQUEST)

        # Create user
        user = User.objects.create_user(username=email, email=email, password=password)

        # Model Wallet Create
        Wallet.objects.create(user=user, balance=100)
        # Mark OTP as verified
        email_otp.is_verified = True
        email_otp.save()

        return Response({"message": "Registration successful", "redirect": "/login"}, status=status.HTTP_201_CREATED)



class LoginView(APIView):
    permission_classes = [AllowAny]   
    def post(self, request):
        email = request.data.get("email")
        password = request.data.get("password")

        if not email or not password:
            return Response({"error": "Email and password are required"}, status=status.HTTP_400_BAD_REQUEST)

        # Check if user exists
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=status.HTTP_404_NOT_FOUND)

        # Authenticate user
        user = authenticate(username=user.username, password=password)
        if not user:
            return Response({"error": "Invalid credentials"}, status=status.HTTP_401_UNAUTHORIZED)

        # Generate JWT token
        refresh = RefreshToken.for_user(user)
        return Response({
            "message": "Login successful",
            "access": str(refresh.access_token),
            "refresh": str(refresh)
        }, status=status.HTTP_200_OK)