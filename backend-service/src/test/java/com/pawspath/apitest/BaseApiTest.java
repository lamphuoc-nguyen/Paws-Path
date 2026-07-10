package com.pawspath.apitest;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.pawspath.common.BaseIntegrationTest;
import com.pawspath.features.earth.repository.*;
import com.pawspath.features.earth.entity.*;
import org.springframework.beans.factory.annotation.Autowired;
import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import io.restassured.response.Response;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.TestInstance;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import static io.restassured.RestAssured.given;

@TestInstance(TestInstance.Lifecycle.PER_CLASS)
public abstract class BaseApiTest extends BaseIntegrationTest {

    protected static final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private CountryRepository countryRepository;
    @Autowired
    private GeoClimateRepository geoClimateRepository;
    @Autowired
    private GeoMineralRepository geoMineralRepository;
    @Autowired
    private GeoSpeciesRepository geoSpeciesRepository;
    @Autowired
    private GeoStatisticRepository geoStatisticRepository;
    @Autowired
    private LuClimateRepository luClimateRepository;
    @Autowired
    private LuMineralRepository luMineralRepository;
    @Autowired
    private LuSpeciesRepository luSpeciesRepository;
    @Autowired
    private ProvinceRepository provinceRepository;

    private String deAccent(String str) {
        if (str == null) return "";
        String nfdNormalizedString = java.text.Normalizer.normalize(str, java.text.Normalizer.Form.NFD); 
        java.util.regex.Pattern pattern = java.util.regex.Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
        return pattern.matcher(nfdNormalizedString).replaceAll("")
                .replaceAll("đ", "d")
                .replaceAll("Đ", "d")
                .toLowerCase();
    }

    private static class RegisteredUser {
        String token;
        UUID id;
    }

    private RegisteredUser registerOrLogin(String email, String password, String fullName, String role, String relationshipType) {
        Map<String, Object> body = new HashMap<>();
        body.put("fullName", fullName);
        body.put("email", email);
        body.put("password", password);
        body.put("role", role);
        if (relationshipType != null) {
            body.put("relationshipType", relationshipType);
        }
        
        Response response = given()
                .contentType(ContentType.JSON)
                .body(body)
                .post("/api/auth/register");
                
        if (response.getStatusCode() == 409) {
            response = given()
                    .contentType(ContentType.JSON)
                    .body(Map.of("identifier", email, "password", password))
                    .post("/api/auth/login");
            response.then().statusCode(200);
        } else {
            response.then().statusCode(201);
        }
        
        RegisteredUser user = new RegisteredUser();
        user.token = response.jsonPath().getString("data.accessToken");
        user.id = UUID.fromString(response.jsonPath().getString("data.user.id"));
        return user;
    }

    // Shared State to pass values between different test classes
    public static class SharedState {
        public static boolean initialized = false;

        public static String adminToken;
        public static String teacherToken;
        public static String parentToken;
        public static String studentToken;

        public static UUID teacherId;
        public static UUID classId;
        public static UUID studentId;
        public static UUID homeworkId;

        public static String studentUsername;
        public static final String studentPassword = "StudentPassword123";
    }

    @BeforeAll
    public synchronized void seedOnce() {
        if (SharedState.initialized) {
            return;
        }

        // De-accent province slugs for routing clean URLs
        provinceRepository.findAll().forEach(p -> {
            String cleanSlug = deAccent(p.getSlug()).replace(" ", "-");
            p.setSlug(cleanSlug);
            provinceRepository.save(p);
        });

        // Seed Geo Data relationships if not exists
        if (geoClimateRepository.count() == 0) {
            Country vietnam = countryRepository.findBySlug("viet-nam").orElse(null);
            if (vietnam != null) {
                LuClimate climate = luClimateRepository.findAll().stream().findFirst().orElse(null);
                if (climate != null) {
                    GeoClimate gc = new GeoClimate();
                    gc.setTargetType(TargetType.COUNTRY);
                    gc.setTargetId(vietnam.getId());
                    gc.setClimate(climate);
                    geoClimateRepository.save(gc);
                }

                LuMineral mineral = luMineralRepository.findAll().stream().findFirst().orElse(null);
                if (mineral != null) {
                    GeoMineral gm = new GeoMineral();
                    gm.setTargetType(TargetType.COUNTRY);
                    gm.setTargetId(vietnam.getId());
                    gm.setMineral(mineral);
                    geoMineralRepository.save(gm);
                }

                LuSpecies species = luSpeciesRepository.findAll().stream().findFirst().orElse(null);
                if (species != null) {
                    GeoSpecies gs = new GeoSpecies();
                    gs.setTargetType(TargetType.COUNTRY);
                    gs.setTargetId(vietnam.getId());
                    gs.setSpecies(species);
                    geoSpeciesRepository.save(gs);
                }

                GeoStatistic gstat = new GeoStatistic();
                gstat.setTargetType(TargetType.COUNTRY);
                gstat.setTargetId(vietnam.getId());
                gstat.setYear(2025);
                gstat.setPopulation(100000000L);
                gstat.setGdp(430.0);
                gstat.setForestArea(14.0);
                geoStatisticRepository.save(gstat);
            }
        }

        RestAssured.baseURI = "http://localhost";
        RestAssured.port = port;

        // 1. Register and login Parent
        RegisteredUser parent = registerOrLogin(
                "parent_shared@pawspath.com", "Password123", "Nguyen Van Parent", "PARENT", "PARENT"
        );
        SharedState.parentToken = parent.token;

        // 2. Register and login Teacher
        RegisteredUser teacher = registerOrLogin(
                "teacher_shared@pawspath.com", "Password123", "Tran Van Teacher", "TEACHER", null
        );
        SharedState.teacherToken = teacher.token;
        SharedState.teacherId = teacher.id;

        // 3. Register and login School Admin
        RegisteredUser admin = registerOrLogin(
                "admin_shared@pawspath.com", "Password123", "Admin User", "SCHOOL_ADMIN", null
        );
        SharedState.adminToken = admin.token;

        // 4. School Admin creates a class
        Response classRes = given()
                .header("Authorization", "Bearer " + SharedState.adminToken)
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "name", "Lop 5A Shared",
                        "grade", "5",
                        "academicYear", "2024-2025",
                        "teacherId", SharedState.teacherId.toString()
                ))
                .post("/api/school-admin/classes");
        
        classRes.then().statusCode(200);
        SharedState.classId = UUID.fromString(classRes.jsonPath().getString("id")); // The endpoint returns the class object directly

        // 5. Parent creates a student (child)
        Response studentRes = given()
                .header("Authorization", "Bearer " + SharedState.parentToken)
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "fullName", "Nguyen Van Student",
                        "birthYear", 2015
                ))
                .post("/api/users/students");
        
        studentRes.then().statusCode(201);
        SharedState.studentId = UUID.fromString(studentRes.jsonPath().getString("data.id"));
        SharedState.studentUsername = studentRes.jsonPath().getString("data.username");

        // 6. Parent resets the student password so we have a known password to login with
        given()
                .header("Authorization", "Bearer " + SharedState.parentToken)
                .contentType(ContentType.JSON)
                .body(SharedState.studentPassword)
                .post("/api/users/students/" + SharedState.studentId + "/reset-password")
                .then().statusCode(200);

        // 7. Login as student to acquire student JWT
        Response studentLogin = given()
                .contentType(ContentType.JSON)
                .body(Map.of(
                        "identifier", SharedState.studentUsername,
                        "password", SharedState.studentPassword
                ))
                .post("/api/auth/login");
        
        studentLogin.then().statusCode(200);
        SharedState.studentToken = studentLogin.jsonPath().getString("data.accessToken");

        SharedState.initialized = true;
    }
}
