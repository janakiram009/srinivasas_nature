from django.db import transaction

from .models import Customer


@transaction.atomic
def create_customer(*, name, email, phone=""):

    customer = Customer.objects.create(
        name=name,
        email=email,
        phone=phone,
    )

    return customer


@transaction.atomic
def update_customer(*, customer, name, email, phone=""):

    customer.name = name
    customer.email = email
    customer.phone = phone

    customer.save()

    return customer


@transaction.atomic
def delete_customer(*, customer):

    customer.delete()
