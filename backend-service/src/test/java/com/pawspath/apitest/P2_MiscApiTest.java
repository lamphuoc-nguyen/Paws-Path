package com.pawspath.apitest;

import io.restassured.http.ContentType;
import io.restassured.response.Response;
import org.junit.jupiter.api.Test;

import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

public class P2_MiscApiTest extends BaseApiTest {

    @Test
    void testAuthorization_TeacherCannotReadAnotherTeachersClass() {
        // A second teacher must not read the shared teacher's class by id (IDOR)
        String otherTeacherToken = given()
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "fullName", "Other Teacher",
                        "email", "other.teacher.idor@pawspath.com",
                        "password", "Password123",
                        "role", "TEACHER"))
        .when()
                .post("/api/auth/register")
        .then()
                .statusCode(201)
                .extract().path("data.accessToken");

        given()
                .header("Authorization", "Bearer " + otherTeacherToken)
        .when()
                .get("/api/teacher/classes/" + SharedState.classId)
        .then()
                .statusCode(403);

        given()
                .header("Authorization", "Bearer " + SharedState.teacherToken)
        .when()
                .get("/api/teacher/classes/" + SharedState.classId)
        .then()
                .statusCode(200)
                .body("id", equalTo(SharedState.classId.toString()));
    }

    @Test
    void testAuthentication_DeactivatedTeacherLosesAccess() {
        String email = "deactivated.teacher@pawspath.com";
        given()
                .header("Authorization", "Bearer " + SharedState.adminToken)
                .contentType(ContentType.JSON)
                .body(Map.of("name", "Deactivated Teacher", "email", email, "assigned", ""))
        .when()
                .post("/api/school-admin/teachers")
        .then()
                .statusCode(200);

        Response login = given()
                .contentType(ContentType.JSON)
                .body(Map.of("identifier", email, "password", "Teacher123!"))
                .post("/api/auth/login");
        login.then().statusCode(200);
        String accessToken = login.jsonPath().getString("data.accessToken");
        String refreshToken = login.jsonPath().getString("data.refreshToken");
        String teacherId = login.jsonPath().getString("data.user.id");

        given().header("Authorization", "Bearer " + accessToken)
                .when().get("/api/users/me")
                .then().statusCode(200);

        given()
                .header("Authorization", "Bearer " + SharedState.adminToken)
                .contentType(ContentType.JSON)
                .body(Map.of("status", "Not Activated"))
        .when()
                .put("/api/school-admin/teachers/" + teacherId + "/status")
        .then()
                .statusCode(200);

        // The still-unexpired access token, the refresh token and a new login all stop working
        given().header("Authorization", "Bearer " + accessToken)
                .when().get("/api/users/me")
                .then().statusCode(401);
        given().contentType(ContentType.JSON)
                .body(Map.of("refreshToken", refreshToken))
                .when().post("/api/auth/refresh")
                .then().statusCode(401);
        given().contentType(ContentType.JSON)
                .body(Map.of("identifier", email, "password", "Teacher123!"))
                .when().post("/api/auth/login")
                .then().statusCode(403)
                .body("success", equalTo(false));
    }

    @Test
    void testAuthentication_ChangePassword() {
        String email = "change.password@pawspath.com";
        Response register = given()
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "fullName", "Password Changer",
                        "email", email,
                        "password", "Password123",
                        "role", "PARENT",
                        "relationshipType", "PARENT"))
                .post("/api/auth/register");
        register.then().statusCode(201);
        String accessToken = register.jsonPath().getString("data.accessToken");
        String oldRefreshToken = register.jsonPath().getString("data.refreshToken");

        // Wrong current password: 400, not 401 (a 401 would make the frontend log the user out)
        given().header("Authorization", "Bearer " + accessToken)
                .contentType(ContentType.JSON)
                .body(Map.of("currentPassword", "WrongPassword1", "newPassword", "NewPassword123"))
                .when().put("/api/users/me/password")
                .then().statusCode(400);

        // New password that breaks the registration rule: 400
        given().header("Authorization", "Bearer " + accessToken)
                .contentType(ContentType.JSON)
                .body(Map.of("currentPassword", "Password123", "newPassword", "short"))
                .when().put("/api/users/me/password")
                .then().statusCode(400);

        Response changed = given().header("Authorization", "Bearer " + accessToken)
                .contentType(ContentType.JSON)
                .body(Map.of("currentPassword", "Password123", "newPassword", "NewPassword123"))
                .when().put("/api/users/me/password");
        changed.then().statusCode(200)
                .body("data.accessToken", notNullValue())
                .body("data.refreshToken", notNullValue());

        // The refresh token issued before the change no longer works
        given().contentType(ContentType.JSON)
                .body(Map.of("refreshToken", oldRefreshToken))
                .when().post("/api/auth/refresh")
                .then().statusCode(401);

        given().contentType(ContentType.JSON)
                .body(Map.of("identifier", email, "password", "Password123"))
                .when().post("/api/auth/login")
                .then().statusCode(401);
        given().contentType(ContentType.JSON)
                .body(Map.of("identifier", email, "password", "NewPassword123"))
                .when().post("/api/auth/login")
                .then().statusCode(200);
    }

    @Test
    void testAuthentication_MissingTokenReturns401Json() {
        given()
        .when()
                .get("/api/users/me")
        .then()
                .statusCode(401)
                .contentType(ContentType.JSON)
                .body("success", equalTo(false));
    }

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
