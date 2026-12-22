from django.shortcuts import render


def order_success(request):
    return render(request, "orders/order_success.html")


def order_history(request):
    return render(request, "orders/order_history.html")
