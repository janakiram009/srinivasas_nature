from django.contrib.auth.decorators import login_required
from django.shortcuts import render


@login_required
def account(request):
    """Main customer dashboard."""

    context = {
        "customer": request.user,
        "active_tab": "orders",
    }

    return render(
        request,
        "customers/account.html",
        context,
    )


@login_required
def orders(request):
    """Customer order history."""

    # TODO: Connect the orders app.
    customer_orders = []

    context = {
        "orders": customer_orders,
    }

    return render(
        request,
        "customers/partials/orders.html",
        context,
    )


@login_required
def wishlist(request):
    """Customer wishlist."""

    # TODO: Connect the wishlist functionality.
    wishlist_items = []

    context = {
        "wishlist_items": wishlist_items,
    }

    return render(
        request,
        "customers/partials/wishlist.html",
        context,
    )


@login_required
def profile(request):
    """Customer profile."""

    context = {
        "customer": request.user,
    }

    return render(
        request,
        "customers/partials/profile.html",
        context,
    )


@login_required
def addresses(request):
    """Customer saved addresses."""

    # TODO: Connect the addresses model.
    customer_addresses = []

    context = {
        "addresses": customer_addresses,
    }

    return render(
        request,
        "customers/partials/addresses.html",
        context,
    )
