package com.pawspath.apitest;

import io.restassured.http.ContentType;
import io.restassured.response.Response;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

public class P2_MiscApiTest extends BaseApiTest {

    @Test
    void testAuthorization_TeacherCannotCallSchoolAdminEndpoints() {
        // Teacher calls /api/school-admin/classes -> should return 403 Forbidden
        given()
                .header("Authorization", "Bearer " + SharedState.teacherToken)
        .when()
                .get("/api/school-admin/classes")
        .then()
                .statusCode(403);
    }

    @Test
    void testAuthorization_ParentCannotCallTeacherEndpoints() {
        // Parent calls /api/teacher/classes -> should return 403 Forbidden
        given()
                .header("Authorization", "Bearer " + SharedState.parentToken)
        .when()
                .get("/api/teacher/classes")
        .then()
                .statusCode(403);
    }

    @Test
    void testAuthorization_StudentCannotCallParentEndpoints() {
        // Student calls /api/parent/children/{id}/attendance -> should return 403 Forbidden
        given()
                .header("Authorization", "Bearer " + SharedState.studentToken)
        .when()
                .get("/api/parent/children/" + SharedState.studentId + "/attendance")
        .then()
                .statusCode(403);
    }

    @Test
    void testTokenLifecycle_RefreshAndLogout() {
        // 1. Login to get a fresh tokens pair
        Response loginRes = given()
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "identifier", "parent_shared@pawspath.com",
                        "password", "Password123"
                ))
                .post("/api/auth/login");
        
        loginRes.then().statusCode(200);
        String accessToken = loginRes.jsonPath().getString("data.accessToken");
        String refreshToken = loginRes.jsonPath().getString("data.refreshToken");

        // 2. Refresh Token
        Response refreshRes = given()
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "refreshToken", refreshToken
                ))
        .when()
                .post("/api/auth/refresh")
        .then()
                .statusCode(200)
                .body("success", equalTo(true))
                .body("data.accessToken", notNullValue())
                .extract().response();

        String newAccessToken = refreshRes.jsonPath().getString("data.accessToken");

        // 3. Test New Access Token is valid
        given()
                .header("Authorization", "Bearer " + newAccessToken)
        .when()
                .get("/api/users/me")
        .then()
                .statusCode(200);

        // 4. Logout (revokes refresh token)
        given()
                .header("Authorization", "Bearer " + newAccessToken)
        .when()
                .post("/api/auth/logout")
        .then()
                .statusCode(200);

        // 5. Test Access Token is now unauthorized (if server handles immediate logout revocation, or subsequent calls fail)
        // Wait, standard JWT is stateless, but refresh token is revoked. Let's see if calling /refresh with revoked refresh token fails
        given()
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "refreshToken", refreshToken
                ))
        .when()
                .post("/api/auth/refresh")
        .then()
                .statusCode(401);
    }
}
