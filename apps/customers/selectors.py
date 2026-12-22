from django.db.models import Q

from .models import Customer


def get_customers(search=""):

    queryset = Customer.objects.all()

    if search:
        queryset = queryset.filter(
            Q(name__icontains=search)
            | Q(email__icontains=search)
            | Q(phone__icontains=search)
        )

    return queryset
