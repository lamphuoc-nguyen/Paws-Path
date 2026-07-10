package com.pawspath.apitest;

import org.junit.jupiter.api.Test;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

public class P1_EarthPublicApiTest extends BaseApiTest {

    @Test
    void testGetContinents() {
        given()
        .when()
                .get("/api/earth/continents")
        .then()
                .statusCode(200)
                .body("data.slug", hasItem("chau-a"))
                .body("data.name", hasItem("Châu Á"));
    }

    @Test
    void testGetCountriesGeoJson() {
        given()
        .when()
                .get("/api/earth/continents/chau-a/countries/geojson")
        .then()
                .statusCode(200)
                .contentType(containsString("json"))
                .body("type", equalTo("FeatureCollection"));
    }

    @Test
    void testGetProvinces() {
        given()
        .when()
                .get("/api/earth/countries/viet-nam/provinces")
        .then()
                .statusCode(200)
                .body("data.slug", hasItem("ha-noi"));
    }

    @Test
    void testGetProvincesGeoJson() {
        given()
        .when()
                .get("/api/earth/countries/viet-nam/provinces/geojson")
        .then()
                .statusCode(200)
                .body("type", equalTo("FeatureCollection"));
    }

    @Test
    void testGetRegionClimates() {
        given()
        .when()
                .get("/api/earth/entities/COUNTRY/viet-nam/climates")
        .then()
                .statusCode(200)
                .body("data.climate.name", notNullValue());
    }

    @Test
    void testGetRegionMinerals() {
        given()
        .when()
                .get("/api/earth/entities/COUNTRY/viet-nam/minerals")
        .then()
                .statusCode(200)
                .body("data.mineral.name", notNullValue());
    }

    @Test
    void testGetRegionSpecies() {
        given()
        .when()
                .get("/api/earth/entities/COUNTRY/viet-nam/species")
        .then()
                .statusCode(200)
                .body("data.species.name", notNullValue());
    }

    @Test
    void testGetRegionStatistics() {
        given()
        .when()
                .get("/api/earth/entities/COUNTRY/viet-nam/statistics")
        .then()
                .statusCode(200)
                .body("data.year", notNullValue());
    }

    @Test
    void testSearchByMinerals() {
        given()
                .queryParam("minerals", "gold")
        .when()
                .get("/api/earth/search")
        .then()
                .statusCode(200);
    }

    @Test
    void testSearchByClimates() {
        given()
                .queryParam("climates", "tropical")
        .when()
                .get("/api/earth/search")
        .then()
                .statusCode(200);
    }

    @Test
    void testSearchCombined() {
        given()
                .queryParam("minerals", "gold")
                .queryParam("climates", "tropical")
        .when()
                .get("/api/earth/search")
        .then()
                .statusCode(200);
    }
}
