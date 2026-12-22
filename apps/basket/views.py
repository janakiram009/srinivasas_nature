from django.shortcuts import render


def cart(request):
    return render(request, "basket/cart.html")
