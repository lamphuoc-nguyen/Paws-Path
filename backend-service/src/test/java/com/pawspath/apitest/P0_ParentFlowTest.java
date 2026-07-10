package com.pawspath.apitest;

import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

public class P0_ParentFlowTest extends BaseApiTest {

    @Test
    void testGetMyProfile() {
        given()
                .header("Authorization", "Bearer " + SharedState.parentToken)
        .when()
                .get("/api/users/me")
        .then()
                .statusCode(200)
                .body("success", equalTo(true))
                .body("data.email", equalTo("parent_shared@pawspath.com"))
                .body("data.role", equalTo("PARENT"));
    }

    @Test
    void testGetMyStudents() {
        given()
                .header("Authorization", "Bearer " + SharedState.parentToken)
        .when()
                .get("/api/users/students")
        .then()
                .statusCode(200)
                .body("success", equalTo(true))
                .body("data", hasSize(greaterThanOrEqualTo(1)))
                .body("data.id", hasItem(SharedState.studentId.toString()));
    }

    @Test
    void testGetStudentDetail() {
        given()
                .header("Authorization", "Bearer " + SharedState.parentToken)
        .when()
                .get("/api/users/students/" + SharedState.studentId)
        .then()
                .statusCode(200)
                .body("success", equalTo(true))
                .body("data.fullName", equalTo("Nguyen Van Student"))
                .body("data.username", equalTo(SharedState.studentUsername));
    }
}
