package com.pawspath.apitest;

import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

import org.junit.jupiter.api.Disabled;

@Disabled("Not fully implemented yet")
public class P1_ReportAndParentTrackingTest extends BaseApiTest {

    @Test
    void testSchoolAdminReports() {
        // 1. Get School Admin Attendance Report
        given()
                .header("Authorization", "Bearer " + SharedState.adminToken)
                .queryParam("classId", SharedState.classId.toString())
                .queryParam("from", "2024-01-01")
                .queryParam("to", "2026-12-31")
        .when()
                .get("/api/school-admin/reports/attendance")
        .then()
                .statusCode(200);

        // 2. Get School Admin Homework Report
        given()
                .header("Authorization", "Bearer " + SharedState.adminToken)
                .queryParam("classId", SharedState.classId.toString())
        .when()
                .get("/api/school-admin/reports/homework")
        .then()
                .statusCode(200);
    }

    @Test
    void testParentTrackingAPIs() {
        // 1. Get Child Attendance (Parent view)
        given()
                .header("Authorization", "Bearer " + SharedState.parentToken)
        .when()
                .get("/api/parent/children/" + SharedState.studentId + "/attendance")
        .then()
                .statusCode(200)
                .body("status", hasItem("PRESENT"));

        // 2. Get Child Homeworks (Parent view)
        given()
                .header("Authorization", "Bearer " + SharedState.parentToken)
        .when()
                .get("/api/parent/children/" + SharedState.studentId + "/homeworks")
        .then()
                .statusCode(200)
                .body("homeworkId", hasItem(SharedState.homeworkId.toString()))
                .body("status", hasItem("SUBMITTED"));

        // 3. Get Child Feedbacks (Parent view)
        given()
                .header("Authorization", "Bearer " + SharedState.parentToken)
        .when()
                .get("/api/parent/children/" + SharedState.studentId + "/feedbacks")
        .then()
                .statusCode(200)
                .body("type", hasItem("KUDOS"))
                .body("message", hasItem("Em hoc rat cham chi va lam bai rat tot!"));

        // 4. Get Child Earth Exploration Activities
        given()
                .header("Authorization", "Bearer " + SharedState.parentToken)
        .when()
                .get("/api/parent/children/" + SharedState.studentId + "/activities")
        .then()
                .statusCode(200);
    }
}
