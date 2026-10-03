package com.pawspath.apitest;

import io.restassured.http.ContentType;
import io.restassured.path.json.JsonPath;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static io.restassured.RestAssured.given;
import static org.assertj.core.api.Assertions.assertThat;
import static org.hamcrest.Matchers.equalTo;
import static org.hamcrest.Matchers.hasItem;

/**
 * End-to-end flow through the review games and rewards, against the real database (all
 * migrations): a student stamps landmarks, plays Memory Trip (normal and easy) and Memory Quiz,
 * claims a daily login gift, and their parent/teacher views and limits are access-checked.
 */
public class P1_ReviewGamesFlowTest extends BaseApiTest {

    private static String auth() {
        return "Bearer " + SharedState.studentToken;
    }

    private static JsonPath get(String path) {
        return given().header("Authorization", auth()).when().get(path)
                .then().statusCode(200).extract().jsonPath();
    }

    private static JsonPath post(String path, Object body) {
        return given().header("Authorization", auth()).contentType(ContentType.JSON).body(body)
                .when().post(path).then().statusCode(200).extract().jsonPath();
    }

    @Test
    void reviewGamesAndRewardsFlow() {
        // 1. The student finds three landmarks (passport stamps).
        List<Map<String, Object>> landmarks = given().when().get("/api/earth/landmarks")
                .then().statusCode(200).extract().jsonPath().getList("data");
        assertThat(landmarks).hasSizeGreaterThanOrEqualTo(3);
        for (Map<String, Object> l : landmarks.subList(0, 3)) {
            given().header("Authorization", auth()).when().post("/api/passport/stamps/" + l.get("id"))
                    .then().statusCode(200);
        }

        // 2. Memory Trip only asks about those places; normal decks have no pins, easy decks have three.
        JsonPath deck = get("/api/review-trip/deck?rounds=3");
        List<Map<String, Object>> cards = deck.getList("data.cards");
        assertThat(cards).hasSize(3);
        assertThat(cards).allMatch(c -> ((List<?>) c.get("choices")).isEmpty());
        assertThat(deck.getInt("data.overview.learned")).isEqualTo(3);
        List<Map<String, Object>> easyCards = get("/api/review-trip/deck?rounds=3&easy=true").getList("data.cards");
        assertThat(easyCards).allMatch(c -> ((List<?>) c.get("choices")).size() == 3);

        // 3. A guess right on the landmark scores 3 stars; finishing the trip pays XP.
        Map<String, Object> card = cards.get(0);
        Map<String, Object> place = landmarks.stream().filter(l -> l.get("id").equals(card.get("ref"))).findFirst().orElseThrow();
        Map<String, Object> guess = Map.of("kind", "LANDMARK", "ref", card.get("ref"),
                "latitude", place.get("latitude"), "longitude", place.get("longitude"), "hintUsed", false);
        assertThat(post("/api/review-trip/guess", guess).getInt("data.stars")).isEqualTo(3);
        JsonPath trip = post("/api/review-trip/finish", Map.of("rounds", List.of(guess)));
        assertThat(trip.getInt("data.stars")).isEqualTo(3);
        assertThat(trip.getInt("data.xpAwarded")).isEqualTo(15);

        // 4. Memory Quiz: new items get easy questions; the right answer is checked on the server.
        List<Map<String, Object>> questions = get("/api/quiz/deck?questions=3").getList("data.questions");
        assertThat(questions).hasSize(3);
        Map<String, Object> q = questions.stream().filter(x -> "LANDMARK_NAME".equals(x.get("type"))).findFirst().orElseThrow();
        Map<String, Object> answer = Map.of("type", q.get("type"), "ref", q.get("ref"), "answer", q.get("ref"));
        assertThat(post("/api/quiz/answer", answer).getBoolean("data.correct")).isTrue();
        JsonPath quiz = post("/api/quiz/finish", Map.of("answers", List.of(answer)));
        assertThat(quiz.getInt("data.correct")).isEqualTo(1);
        assertThat(quiz.getInt("data.rounds[0].levelAfter")).isEqualTo(1);
        assertThat(quiz.getList("data.newStickers")).isEmpty();

        // 4b. Sticker album: a slot for each place learned, none earned yet (mastery takes 3 levels).
        JsonPath album = get("/api/stickers");
        assertThat(album.getInt("data.total")).isEqualTo(3);
        assertThat(album.getInt("data.earned")).isZero();
        assertThat(album.getInt("data.companion.stage")).isZero();
        assertThat(album.getInt("data.companion.nextAt")).isEqualTo(3);

        // 5. The lobby nudge: 3 places learned, the one just remembered isn't due any more.
        JsonPath progress = get("/api/review/progress");
        assertThat(progress.getInt("data.placesLearned")).isEqualTo(3);
        assertThat(progress.getInt("data.placesDue")).isEqualTo(2);
        assertThat(progress.getInt("data.sessionsThisWeek")).isEqualTo(2);

        // 6. Day 1 of the login cycle gives Paw Coins (not just XP).
        JsonPath daily = given().header("Authorization", auth()).when().post("/api/daily/login/claim")
                .then().statusCode(200).extract().jsonPath();
        assertThat(daily.getString("data.login.granted.kind")).isEqualTo("COINS");
        assertThat(daily.getInt("data.login.granted.amount")).isEqualTo(20);

        // 7. Healthy play: no limit by default; only a linked parent may set one.
        assertThat(get("/api/users/me/play-limit").getString("data.dailyMinutes")).isNull();
        given().header("Authorization", "Bearer " + SharedState.teacherToken).contentType(ContentType.JSON)
                .body(Map.of("dailyMinutes", 30))
                .when().put("/api/users/students/" + SharedState.studentId + "/play-limit")
                .then().statusCode(403);

        // 8. The class teacher sees the student's review progress; other roles can't use that route.
        given().header("Authorization", "Bearer " + SharedState.teacherToken)
                .when().get("/api/teacher/classes/" + SharedState.classId + "/review-progress")
                .then().statusCode(200)
                .body("data.studentId", hasItem(SharedState.studentId.toString()));
        given().header("Authorization", auth())
                .when().get("/api/teacher/classes/" + SharedState.classId + "/review-progress")
                .then().statusCode(403);
        given().header("Authorization", auth())
                .when().get("/api/review/progress")
                .then().statusCode(200).body("data.studentId", equalTo(SharedState.studentId.toString()));
    }
}
