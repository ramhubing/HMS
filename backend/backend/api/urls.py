from django.urls import path

from .views import (
    hello,
    mongo_test,
    get_students,
    add_student,
    update_student,
    delete_student,
    update_attendance,
)


urlpatterns = [

    path(
        "hello/",
        hello
    ),

    path(
        "mongo-test/",
        mongo_test
    ),

    path(
        "students/",
        get_students
    ),

    path(
        "add-student/",
        add_student
    ),

    path(
        "update-student/<str:student_id>/",
        update_student
    ),

    path(
        "delete-student/<str:student_id>/",
        delete_student
    ),

    path(
        "attendance/<str:student_id>/",
        update_attendance
    ),
]