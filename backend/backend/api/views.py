import os
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from pymongo import MongoClient
from bson import ObjectId
import json


# =========================================================
# MONGODB CONNECTION
# =========================================================

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
client = MongoClient(MONGO_URI)

db = client["HMS"]

students = db["students"]


# =========================================================
# HELPER - CONVERT MONGODB DOCUMENT
# =========================================================

def student_to_json(student):

    return {
        "id": str(student["_id"]),
        "name": student.get("name", ""),
        "rollNo": student.get("rollNo", ""),
        "department": student.get("department", ""),
        "year": student.get("year", ""),
        "phone": student.get("phone", ""),
        "block": student.get("block", ""),
        "room": student.get("room", ""),
        "status": student.get("status", "Absent"),
        "total_fees": student.get("total_fees", 0),
        "pending_fees": student.get("pending_fees", 0),
        "hostel_status": student.get(
            "hostel_status",
            "Active"
        ),
    }


# =========================================================
# HELLO TEST
# =========================================================

def hello(request):

    return JsonResponse({
        "message": "Hello from Django!"
    })


# =========================================================
# MONGODB TEST
# =========================================================

def mongo_test(request):

    try:

        client.admin.command("ping")

        return JsonResponse({
            "status": "success",
            "database": "HMS",
            "collection": "students",
            "message": "Django connected to MongoDB successfully!"
        })

    except Exception as e:

        return JsonResponse({
            "status": "error",
            "message": str(e)
        })


# =========================================================
# GET ALL STUDENTS
# =========================================================

def get_students(request):

    if request.method != "GET":

        return JsonResponse({
            "status": "error",
            "message": "Only GET method is allowed."
        }, status=405)

    try:

        data = []

        for student in students.find():

            data.append(
                student_to_json(student)
            )

        return JsonResponse({
            "status": "success",
            "database": "HMS",
            "collection": "students",
            "count": len(data),
            "students": data
        })

    except Exception as e:

        return JsonResponse({
            "status": "error",
            "message": str(e)
        }, status=500)


# =========================================================
# ADD STUDENT
# =========================================================

@csrf_exempt
def add_student(request):

    if request.method != "POST":

        return JsonResponse({
            "status": "error",
            "message": "Only POST method is allowed."
        }, status=405)

    try:

        data = json.loads(
            request.body.decode("utf-8")
        )

        student = {

            "name": data.get("name", ""),

            "rollNo": data.get(
                "rollNo",
                ""
            ),

            "department": data.get(
                "department",
                ""
            ),

            "year": data.get(
                "year",
                ""
            ),

            "phone": data.get(
                "phone",
                ""
            ),

            "block": data.get(
                "block",
                ""
            ),

            "room": data.get(
                "room",
                ""
            ),

            "status": data.get(
                "status",
                "Absent"
            ),

            "total_fees": data.get(
                "total_fees",
                0
            ),

            "pending_fees": data.get(
                "pending_fees",
                0
            ),

            "hostel_status": data.get(
                "hostel_status",
                "Active"
            )
        }

        result = students.insert_one(
            student
        )

        student["_id"] = result.inserted_id

        return JsonResponse({
            "status": "success",
            "message": "Student added successfully!",
            "student": student_to_json(student)
        })

    except Exception as e:

        return JsonResponse({
            "status": "error",
            "message": str(e)
        }, status=500)


# =========================================================
# UPDATE STUDENT
# =========================================================

@csrf_exempt
def update_student(request, student_id):

    if request.method not in ["PUT", "PATCH"]:

        return JsonResponse({
            "status": "error",
            "message": "Only PUT or PATCH method is allowed."
        }, status=405)

    try:

        data = json.loads(
            request.body.decode("utf-8")
        )

        update_data = {

            "name": data.get("name", ""),

            "rollNo": data.get(
                "rollNo",
                ""
            ),

            "department": data.get(
                "department",
                ""
            ),

            "year": data.get(
                "year",
                ""
            ),

            "phone": data.get(
                "phone",
                ""
            ),

            "block": data.get(
                "block",
                ""
            ),

            "room": data.get(
                "room",
                ""
            ),

            "status": data.get(
                "status",
                "Absent"
            ),

            "total_fees": data.get(
                "total_fees",
                0
            ),

            "pending_fees": data.get(
                "pending_fees",
                0
            ),

            "hostel_status": data.get(
                "hostel_status",
                "Active"
            )
        }

        result = students.update_one(

            {
                "_id": ObjectId(student_id)
            },

            {
                "$set": update_data
            }
        )

        if result.matched_count == 0:

            return JsonResponse({
                "status": "error",
                "message": "Student not found."
            }, status=404)

        updated = students.find_one(
            {
                "_id": ObjectId(student_id)
            }
        )

        return JsonResponse({
            "status": "success",
            "message": "Student updated successfully!",
            "student": student_to_json(updated)
        })

    except Exception as e:

        return JsonResponse({
            "status": "error",
            "message": str(e)
        }, status=500)


# =========================================================
# DELETE STUDENT
# =========================================================

@csrf_exempt
def delete_student(request, student_id):

    if request.method != "DELETE":

        return JsonResponse({
            "status": "error",
            "message": "Only DELETE method is allowed."
        }, status=405)

    try:

        result = students.delete_one(
            {
                "_id": ObjectId(student_id)
            }
        )

        if result.deleted_count == 0:

            return JsonResponse({
                "status": "error",
                "message": "Student not found."
            }, status=404)

        return JsonResponse({
            "status": "success",
            "message": "Student deleted successfully!"
        })

    except Exception as e:

        return JsonResponse({
            "status": "error",
            "message": str(e)
        }, status=500)


# =========================================================
# UPDATE ATTENDANCE
# =========================================================

@csrf_exempt
def update_attendance(request, student_id):

    if request.method not in ["PUT", "PATCH"]:

        return JsonResponse({
            "status": "error",
            "message": "Only PUT or PATCH method is allowed."
        }, status=405)

    try:

        data = json.loads(
            request.body.decode("utf-8")
        )

        status = data.get(
            "status",
            "Present"
        )

        result = students.update_one(

            {
                "_id": ObjectId(student_id)
            },

            {
                "$set": {
                    "status": status
                }
            }
        )

        if result.matched_count == 0:

            return JsonResponse({
                "status": "error",
                "message": "Student not found."
            }, status=404)

        return JsonResponse({
            "status": "success",
            "message": "Attendance updated successfully!"
        })

    except Exception as e:

        return JsonResponse({
            "status": "error",
            "message": str(e)
        }, status=500)