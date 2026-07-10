package com.pawspath.apitest;

import io.restassured.http.ContentType;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

public class P0_1_StudentFlowTest extends BaseApiTest {

    @Test
    void testStudentFlowSequence() {
        // 1. Get My Class Info
        given()
                .header("Authorization", "Bearer " + SharedState.studentToken)
        .when()
                .get("/api/student/class")
        .then()
                .statusCode(200)
                .body("id", equalTo(SharedState.classId.toString()));

        // 2. Get My Homeworks
        given()
                .header("Authorization", "Bearer " + SharedState.studentToken)
        .when()
                .get("/api/student/homeworks")
        .then()
                .statusCode(200)
                .body("homeworkId", hasItem(SharedState.homeworkId.toString()));

        // 3. Submit Homework
        given()
                .header("Authorization", "Bearer " + SharedState.studentToken)
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "score", 8.5
                ))
        .when()
                .post("/api/student/homeworks/" + SharedState.homeworkId + "/submit")
        .then()
                .statusCode(201)
                .body("status", equalTo("SUBMITTED"));

        // 4. Get My Attendance
        given()
                .header("Authorization", "Bearer " + SharedState.studentToken)
        .when()
                .get("/api/student/attendance")
        .then()
                .statusCode(200)
                .body("status", hasItem("PRESENT"));

        // 5. Get My Feedbacks
        given()
                .header("Authorization", "Bearer " + SharedState.studentToken)
        .when()
                .get("/api/student/feedbacks")
        .then()
                .statusCode(200)
                .body("type", hasItem("KUDOS"))
                .body("message", hasItem("Em hoc rat cham chi va lam bai rat tot!"));
    }
}
