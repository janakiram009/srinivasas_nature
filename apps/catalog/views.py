from django.shortcuts import render


def shop(request):
    context = {
        "js_file": "shop.js",
    }
    return render(request, "catalog/shop.html", context=context)


def product_detail(request, slug):
    return render(
        request,
        "catalog/product_detail.html",
        {"slug": slug},
    )
