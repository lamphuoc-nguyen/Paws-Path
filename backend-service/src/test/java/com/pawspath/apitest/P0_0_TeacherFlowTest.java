package com.pawspath.apitest;

import io.restassured.http.ContentType;
import io.restassured.response.Response;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.UUID;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

public class P0_0_TeacherFlowTest extends BaseApiTest {

    @Test
    void testTeacherFlowSequence() {
        // Enrol student first to ensure they are in the class
        given()
                .header("Authorization", "Bearer " + SharedState.adminToken)
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "studentId", SharedState.studentId.toString(),
                        "classId", SharedState.classId.toString(),
                        "academicYear", "2024-2025"
                ))
                .post("/api/school-admin/students/enrol")
                .then().statusCode(201);

        // 1. Get Teacher Classes
        given()
                .header("Authorization", "Bearer " + SharedState.teacherToken)
        .when()
                .get("/api/teacher/classes")
        .then()
                .statusCode(200)
                .body("id", hasItem(SharedState.classId.toString()));

        // 2. Start Live Session
        given()
                .header("Authorization", "Bearer " + SharedState.teacherToken)
        .when()
                .post("/api/teacher/classes/" + SharedState.classId + "/sessions/start")
        .then()
                .statusCode(200)
                .body("status", equalTo("ACTIVE"));

        // 3. Get Students in Class (Teacher view)
        given()
                .header("Authorization", "Bearer " + SharedState.teacherToken)
        .when()
                .get("/api/teacher/classes/" + SharedState.classId + "/students")
        .then()
                .statusCode(200)
                .body("student.id", hasItem(SharedState.studentId.toString()));

        // 4. Submit Attendance
        given()
                .header("Authorization", "Bearer " + SharedState.teacherToken)
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "date", "2024-09-15",
                        "students", List.of(Map.of(
                                "studentId", SharedState.studentId.toString(),
                                "status", "PRESENT"
                        ))
                ))
        .when()
                .post("/api/teacher/classes/" + SharedState.classId + "/attendances")
        .then()
                .statusCode(201);

        // 5. Create Homework (Save homeworkId for StudentFlowTest)
        Response hwRes = given()
                .header("Authorization", "Bearer " + SharedState.teacherToken)
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "title", "Kham pha Chau A",
                        "description", "Hay tim hieu ve khoang san tai Chau A",
                        "type", "EXPLORE",
                        "dueDate", "2026-12-31T23:59:00"
                ))
        .when()
                .post("/api/teacher/classes/" + SharedState.classId + "/homeworks")
        .then()
                .statusCode(201)
                .body("id", notNullValue())
                .extract().response();

        SharedState.homeworkId = UUID.fromString(hwRes.jsonPath().getString("id"));

        // 6. Get Homeworks in Class
        given()
                .header("Authorization", "Bearer " + SharedState.teacherToken)
        .when()
                .get("/api/teacher/classes/" + SharedState.classId + "/homeworks")
        .then()
                .statusCode(200)
                .body("id", hasItem(SharedState.homeworkId.toString()));

        // 7. Send Feedback to Student
        given()
                .header("Authorization", "Bearer " + SharedState.teacherToken)
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "type", "KUDOS",
                        "message", "Em hoc rat cham chi va lam bai rat tot!"
                ))
        .when()
                .post("/api/teacher/students/" + SharedState.studentId + "/feedbacks")
        .then()
                .statusCode(201);

        // 8. End Live Session
        given()
                .header("Authorization", "Bearer " + SharedState.teacherToken)
        .when()
                .post("/api/teacher/classes/" + SharedState.classId + "/sessions/end")
        .then()
                .statusCode(200);
    }
}
