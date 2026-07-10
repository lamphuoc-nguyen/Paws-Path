package com.pawspath.apitest;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import java.util.Map;
import java.util.UUID;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

public class P0_SchoolAdminFlowTest extends BaseApiTest {

    @Test
    void testGetSchoolInfo() {
        given()
                .header("Authorization", "Bearer " + SharedState.adminToken)
        .when()
                .get("/api/school-admin/school")
        .then()
                .statusCode(200)
                .body("name", notNullValue()); // Directly returns school object, not wrapped in data
    }

    @Test
    void testGetClasses() {
        given()
                .header("Authorization", "Bearer " + SharedState.adminToken)
        .when()
                .get("/api/school-admin/classes")
        .then()
                .statusCode(200)
                .body("id", hasItem(SharedState.classId.toString()));
    }

    @Test
    void testUpdateClass() {
        given()
                .header("Authorization", "Bearer " + SharedState.adminToken)
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "name", "Lop 5A Updated",
                        "grade", "5",
                        "academicYear", "2024-2025"
                ))
        .when()
                .put("/api/school-admin/classes/" + SharedState.classId)
        .then()
                .statusCode(200)
                .body("name", equalTo("Lop 5A Updated"));
    }

    @Test
    void testEnrolStudent() {
        given()
                .header("Authorization", "Bearer " + SharedState.adminToken)
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "studentId", SharedState.studentId.toString(),
                        "classId", SharedState.classId.toString(),
                        "academicYear", "2024-2025"
                ))
        .when()
                .post("/api/school-admin/students/enrol")
        .then()
                .statusCode(201);
    }

    @Test
    void testGetClassStudents() {
        // Run enrolment first just in case
        testEnrolStudent();

        given()
                .header("Authorization", "Bearer " + SharedState.adminToken)
        .when()
                .get("/api/school-admin/classes/" + SharedState.classId + "/students")
        .then()
                .statusCode(200)
                .body("student.id", hasItem(SharedState.studentId.toString()));
    }
}
