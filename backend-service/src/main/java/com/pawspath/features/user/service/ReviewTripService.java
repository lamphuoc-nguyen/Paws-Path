package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.earth.entity.Landmark;
import com.pawspath.features.earth.entity.Wonder;
import com.pawspath.features.earth.repository.LandmarkRepository;
import com.pawspath.features.earth.repository.WonderRepository;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.dto.ReviewTripDtos;
import com.pawspath.features.user.repository.ReviewTripRepository;
import com.pawspath.features.user.repository.ReviewTripRepository.CardStats;
import com.pawspath.features.user.repository.UserLandmarkStampRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import java.util.function.ToDoubleFunction;
import java.util.random.RandomGenerator;

/**
 * Memory Trip: a kid-friendly "where was it?" map game. Every question is a place the player has
 * already found (a stamped landmark, a found wonder or an explored province), so it only reviews
 * what they learned. Places they missed or haven't seen for a while come up more often.
 * Guesses are scored here (never on the client), and only the first trips each day pay XP and coins.
 */
@Service
@RequiredArgsConstructor
public class ReviewTripService {

    /** Places needed before the game unlocks. */
    public static final int MIN_PLACES = 3;
    public static final int DEFAULT_ROUNDS = 5;
    public static final int MAX_ROUNDS = 10;
    public static final int XP_PER_STAR = 5;
    /** Trips per day (Vietnam time) that pay XP and coins; later trips are just for practice. */
    public static final int REWARDED_TRIPS_PER_DAY = 3;
    static final String MODE = "MAP";

    public enum Kind {
        LANDMARK("WORLD"), WONDER("WORLD"), PROVINCE("VIETNAM");

        final String scope;

        Kind(String scope) {
            this.scope = scope;
        }

        static Kind parse(String value) {
            try {
                return Kind.valueOf(value == null ? "" : value.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw AppException.badRequest("Unknown place kind: " + value);
            }
        }
    }

    /** A place the player found, with everything a card and its answer need. */
    record Place(Kind kind, String ref, String nameEn, String nameVi, double lat, double lng,
                 String clueEn, String clueVi, String factEn, String factVi, String imageUrl,
                 String imagePageUrl, String imageLicense, String imageArtist, Integer finds, String country) {

        String key() {
            return key(kind, ref);
        }

        static String key(Kind kind, String ref) {
            return kind.name() + ":" + ref;
        }
    }

    private final UserLandmarkStampRepository stampRepository;
    private final LandmarkRepository landmarkRepository;
    private final WonderRepository wonderRepository;
    private final ReviewTripRepository reviewRepository;
    private final UserProgressService userProgressService;
    private final CoinService coinService;

    @Transactional(readOnly = true)
    public ReviewTripDtos.Deck deck(UUID userId, int rounds) {
        return deck(userId, rounds, false);
    }

    /**
     * {@code easy}: each card also gets three pins to choose from (for small fingers and keyboards).
     * Picking one sends its coordinates as the guess, so scoring is unchanged.
     */
    @Transactional(readOnly = true)
    public ReviewTripDtos.Deck deck(UUID userId, int rounds, boolean easy) {
        List<Place> pool = places(userId);
        Map<String, CardStats> stats = reviewRepository.cards(userId);
        ReviewTripDtos.Overview overview = overview(userId, pool, stats);
        if (pool.size() < MIN_PLACES) return new ReviewTripDtos.Deck(List.of(), overview);

        RandomGenerator rnd = ThreadLocalRandom.current();
        int size = Math.max(MIN_PLACES, Math.min(MAX_ROUNDS, rounds));
        List<Place> picked = pick(pool, stats, size, Instant.now(), rnd);
        List<double[]> world = easy ? worldPoints() : List.of();
        List<ReviewTripRepository.ProvinceCentre> provinces = easy && picked.stream().anyMatch(p -> p.kind() == Kind.PROVINCE)
                ? reviewRepository.provinceCentres() : List.of();
        List<ReviewTripDtos.Card> cards = picked.stream()
                .map(p -> card(p, stats.get(p.key()), rnd,
                        !easy ? List.of() : p.kind() == Kind.PROVINCE ? provinceChoices(p, provinces, rnd) : choices(p, world, rnd)))
                .toList();
        return new ReviewTripDtos.Deck(cards, overview);
    }

    /** Every landmark and wonder location, as decoy pins for world places. */
    private List<double[]> worldPoints() {
        List<double[]> points = new ArrayList<>();
        landmarkRepository.findAll().forEach(l -> points.add(new double[]{l.getLatitude(), l.getLongitude()}));
        wonderRepository.findAll().forEach(w -> points.add(new double[]{w.getLatitude(), w.getLongitude()}));
        return points;
    }

    /** Decoy distance (km) from the answer: far enough to score nothing, near enough to need thought. */
    static final double WORLD_DECOY_MIN = 2_500, WORLD_DECOY_MAX = 7_000;
    static final double PROVINCE_DECOY_MIN = 200, PROVINCE_DECOY_MAX = 750;

    /**
     * Pins for a province card: decoys from its own country, since the map only outlines that country
     * and a pin outside it would give the answer away. Countries too small to have two provinces far
     * enough apart (Singapore, Brunei, Timor-Leste) borrow decoys from their neighbours.
     */
    static List<ReviewTripDtos.Choice> provinceChoices(Place p, List<ReviewTripRepository.ProvinceCentre> centres,
                                                       RandomGenerator rnd) {
        List<double[]> home = centres.stream().filter(c -> Objects.equals(c.country(), p.country()))
                .map(c -> new double[]{c.lat(), c.lng()}).toList();
        List<ReviewTripDtos.Choice> pins = choices(p, home, rnd);
        if (pins.size() == 3) return pins;
        return choices(p, centres.stream().map(c -> new double[]{c.lat(), c.lng()}).toList(), rnd);
    }

    /** The place plus two decoys from {@code candidates}, shuffled. */
    static List<ReviewTripDtos.Choice> choices(Place p, List<double[]> candidates, RandomGenerator rnd) {
        boolean province = p.kind() == Kind.PROVINCE;
        double min = province ? PROVINCE_DECOY_MIN : WORLD_DECOY_MIN;
        double max = province ? PROVINCE_DECOY_MAX : WORLD_DECOY_MAX;
        List<double[]> shuffled = new ArrayList<>(candidates);
        java.util.Collections.shuffle(shuffled, new java.util.Random(rnd.nextLong()));
        List<double[]> decoys = new ArrayList<>();
        // Prefer the sweet spot; if there aren't enough there, anything far enough to score nothing.
        for (double upper : new double[]{max, Double.MAX_VALUE}) {
            for (double[] c : shuffled) {
                if (decoys.size() == 2) break;
                double km = distanceKm(p.lat(), p.lng(), c[0], c[1]);
                boolean farFromOthers = decoys.stream().allMatch(d -> distanceKm(d[0], d[1], c[0], c[1]) >= min);
                if (km >= min && km <= upper && farFromOthers && !decoys.contains(c)) decoys.add(c);
            }
        }
        List<ReviewTripDtos.Choice> out = new ArrayList<>();
        out.add(new ReviewTripDtos.Choice(p.lat(), p.lng()));
        decoys.forEach(d -> out.add(new ReviewTripDtos.Choice(d[0], d[1])));
        java.util.Collections.shuffle(out, new java.util.Random(rnd.nextLong()));
        return out;
    }

    /** Scores one guess and reveals the answer. Nothing is saved until the trip is finished. */
    @Transactional(readOnly = true)
    public ReviewTripDtos.Reveal guess(UUID userId, ReviewTripDtos.Guess guess) {
        Map<String, Place> learned = byKey(places(userId));
        return score(learnedPlace(learned, guess), guess);
    }

    @Transactional
    public ReviewTripDtos.FinishResult finish(UUID userId, ReviewTripDtos.Finish finish) {
        List<ReviewTripDtos.Guess> guesses = finish == null || finish.rounds() == null ? List.of() : finish.rounds();
        if (guesses.isEmpty() || guesses.size() > MAX_ROUNDS) {
            throw AppException.badRequest("A trip has 1 to " + MAX_ROUNDS + " rounds");
        }
        Map<String, Place> learned = byKey(places(userId));
        Set<String> seen = new HashSet<>();
        List<Place> places = new ArrayList<>();
        for (ReviewTripDtos.Guess g : guesses) {
            Place place = learnedPlace(learned, g);
            if (!seen.add(place.key())) throw AppException.badRequest("Each place can only be asked once per trip");
            places.add(place);
        }
        List<ReviewTripDtos.Reveal> reveals = new ArrayList<>();
        for (int i = 0; i < places.size(); i++) reveals.add(score(places.get(i), guesses.get(i)));

        reviewRepository.lockUser(userId);
        for (ReviewTripDtos.Reveal r : reveals) reviewRepository.recordCard(userId, r.kind(), r.ref(), r.stars());

        int stars = reveals.stream().mapToInt(ReviewTripDtos.Reveal::stars).sum();
        boolean capped = reviewRepository.rewardedTripsSince(userId, MODE, startOfToday()) >= REWARDED_TRIPS_PER_DAY;
        int xp = capped ? 0 : stars * XP_PER_STAR;
        UUID tripId = reviewRepository.insertTrip(userId, MODE, reveals.size(), stars, xp);

        ProgressResponseDTO progress;
        int coins = 0;
        if (xp > 0) {
            progress = userProgressService.addXp(userId, xp);
            coins = coinService.earnForXp(userId, CoinService.REASON_REVIEW, tripId.toString(), xp);
        } else {
            progress = userProgressService.getProgress(userId);
        }
        ReviewTripDtos.Overview overview = overview(userId, new ArrayList<>(learned.values()), reviewRepository.cards(userId));
        return new ReviewTripDtos.FinishResult(reveals, stars, reveals.size() * 3, xp, coins, capped && stars > 0,
                overview, progress);
    }

    // ── Places the player found ────────────────────────────────────────────────

    private List<Place> places(UUID userId) {
        List<Place> out = new ArrayList<>();
        List<UUID> stamped = stampRepository.findStamps(userId).stream()
                .map(UserLandmarkStampRepository.StampView::getLandmarkId).toList();
        for (Landmark l : landmarkRepository.findAllById(stamped)) {
            out.add(new Place(Kind.LANDMARK, l.getId().toString(), l.getNameEn(), l.getNameVi(), l.getLatitude(),
                    l.getLongitude(), l.getCountryNameEn(), l.getCountryNameVi(), shortFact(l.getDescriptionEn()),
                    shortFact(l.getDescriptionVi()), l.getImageUrl(), l.getImagePageUrl(), l.getImageLicense(),
                    l.getImageArtist(), null, null));
        }
        List<String> found = wonderRepository.findFinds(userId).stream().map(row -> (String) row[0]).toList();
        for (Wonder w : wonderRepository.findAllById(found)) {
            out.add(new Place(Kind.WONDER, w.getCode(), w.getNameEn(), w.getNameVi(), w.getLatitude(), w.getLongitude(),
                    w.getRiddleEn(), w.getRiddleVi(), w.getFactEn(), w.getFactVi(), w.getImageUrl(),
                    w.getImagePageUrl(), w.getImageLicense(), w.getImageArtist(), null, null));
        }
        for (ReviewTripRepository.ExploredProvince p : reviewRepository.exploredProvinces(userId)) {
            // Province names are the local ones (Vietnamese for Vietnam) in every language.
            out.add(new Place(Kind.PROVINCE, p.slug(), p.name(), p.name(), p.centerLat(), p.centerLng(), null, null,
                    shortFact(p.funFact()), shortFact(p.funFactVi()), null, null, null, null, p.finds(), p.country()));
        }
        return out;
    }

    private static Map<String, Place> byKey(List<Place> places) {
        Map<String, Place> map = new LinkedHashMap<>();
        for (Place p : places) map.put(p.key(), p);
        return map;
    }

    private static Place learnedPlace(Map<String, Place> learned, ReviewTripDtos.Guess g) {
        if (g == null) throw AppException.badRequest("Missing guess");
        Place place = learned.get(Place.key(Kind.parse(g.kind()), g.ref() == null ? "" : g.ref()));
        if (place == null) throw AppException.notFound("You haven't found this place yet");
        return place;
    }

    private ReviewTripDtos.Overview overview(UUID userId, List<Place> pool, Map<String, CardStats> stats) {
        int reviewed = 0, remembered = 0;
        for (Place p : pool) {
            CardStats s = stats.get(p.key());
            if (s == null) continue;
            reviewed++;
            if (s.lastStars() == 3) remembered++;
        }
        int left = Math.max(0, REWARDED_TRIPS_PER_DAY - reviewRepository.rewardedTripsSince(userId, MODE, startOfToday()));
        return new ReviewTripDtos.Overview(pool.size(), count(pool, Kind.LANDMARK), count(pool, Kind.WONDER),
                count(pool, Kind.PROVINCE), reviewed, remembered, MIN_PLACES, left);
    }

    private static int count(List<Place> pool, Kind kind) {
        return (int) pool.stream().filter(p -> p.kind() == kind).count();
    }

    static Instant startOfToday() {
        return DailyRewardService.today().atStartOfDay(DailyRewardService.ZONE).toInstant();
    }

    // ── Choosing places ────────────────────────────────────────────────────────

    /**
     * How much a place needs reviewing: never reviewed or missed last time comes first, and
     * remembered places drift back up the longer it's been since they were played.
     */
    static double weight(CardStats s, Instant now) {
        if (s == null) return 4;
        double base = switch (s.lastStars()) {
            case 0 -> 4;
            case 1 -> 3;
            case 2 -> 2;
            default -> 1;
        };
        double days = Math.max(0, Duration.between(s.lastPlayedAt(), now).toHours() / 24.0);
        return base + Math.min(3, days / 2);
    }

    static List<Place> pick(List<Place> pool, Map<String, CardStats> stats, int size, Instant now, RandomGenerator rnd) {
        return weightedSample(pool, p -> weight(stats.get(p.key()), now), size, rnd);
    }

    /** Weighted random sample without replacement (Efraimidis-Spirakis). */
    static <T> List<T> weightedSample(List<T> pool, ToDoubleFunction<T> weight, int size, RandomGenerator rnd) {
        record Keyed<T>(T item, double key) {}
        return pool.stream()
                .map(p -> new Keyed<>(p, Math.pow(rnd.nextDouble(), 1.0 / weight.applyAsDouble(p))))
                .sorted(Comparator.comparingDouble((Keyed<T> k) -> k.key()).reversed())
                .limit(size)
                .map(Keyed::item)
                .toList();
    }

    private static ReviewTripDtos.Card card(Place p, CardStats stats, RandomGenerator rnd, List<ReviewTripDtos.Choice> choices) {
        boolean province = p.kind() == Kind.PROVINCE;
        // The hint zooms near the place, never centred on it.
        double[] hint = offset(p.lat(), p.lng(), rnd.nextDouble() * (province ? 35 : 350), rnd.nextDouble() * 2 * Math.PI);
        return new ReviewTripDtos.Card(p.kind().name(), p.ref(), scope(p), p.nameEn(), p.nameVi(), p.clueEn(),
                p.clueVi(), p.imageUrl(), p.imagePageUrl(), p.imageLicense(), p.imageArtist(), p.finds(),
                hint[0], hint[1], province ? 7 : 4, stats == null ? null : stats.lastStars(), choices, p.country());
    }

    /** The map a card starts on: provinces outside Vietnam open on their own country (COUNTRY). */
    static String scope(Place p) {
        boolean abroad = p.kind() == Kind.PROVINCE && p.country() != null && !VIETNAM_SLUG.equals(p.country());
        return abroad ? "COUNTRY" : p.kind().scope;
    }

    static final String VIETNAM_SLUG = "viet-nam";

    // ── Scoring ────────────────────────────────────────────────────────────────

    /** Stars for a guess this far from a landmark or wonder (generous: these are kids). */
    static int worldStars(double km) {
        return km <= 250 ? 3 : km <= 800 ? 2 : km <= 2000 ? 1 : 0;
    }

    /** Stars for a province guess: inside is a full score, close to its border still counts. */
    static int provinceStars(boolean inside, double kmFromBorder) {
        return inside ? 3 : kmFromBorder <= 50 ? 2 : kmFromBorder <= 150 ? 1 : 0;
    }

    private ReviewTripDtos.Reveal score(Place place, ReviewTripDtos.Guess g) {
        if (g.latitude() == null || g.longitude() == null || !Double.isFinite(g.latitude())
                || !Double.isFinite(g.longitude()) || Math.abs(g.latitude()) > 90) {
            throw AppException.badRequest("Drop a pin on the map first");
        }
        double lat = g.latitude();
        double lng = wrapLongitude(g.longitude());
        boolean inside = false;
        double km;
        int stars;
        if (place.kind() == Kind.PROVINCE) {
            ReviewTripRepository.ProvinceHit hit = reviewRepository.provinceHit(place.ref(), lat, lng).orElse(null);
            if (hit != null) {
                inside = hit.inside();
                km = inside ? 0 : hit.distanceKm();
            } else {
                // No outline: measure from the province centre instead.
                km = distanceKm(lat, lng, place.lat(), place.lng());
                inside = km <= 20;
            }
            stars = provinceStars(inside, km);
        } else {
            km = distanceKm(lat, lng, place.lat(), place.lng());
            stars = worldStars(km);
        }
        if (g.hintUsed()) stars = Math.min(stars, 2);
        return new ReviewTripDtos.Reveal(place.kind().name(), place.ref(), place.nameEn(), place.nameVi(), place.lat(),
                place.lng(), Math.round(km * 10) / 10.0, inside, stars, place.factEn(), place.factVi());
    }

    static double wrapLongitude(double lng) {
        return ((lng + 180) % 360 + 360) % 360 - 180;
    }

    /** Great-circle distance in km. */
    static double distanceKm(double lat1, double lng1, double lat2, double lng2) {
        double r = Math.PI / 180;
        double dLat = (lat2 - lat1) * r;
        double dLng = (lng2 - lng1) * r;
        double a = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.pow(Math.sin(dLng / 2), 2);
        return 6371 * 2 * Math.asin(Math.min(1, Math.sqrt(a)));
    }

    /** The point {@code km} away from (lat, lng) in direction {@code bearing} (radians), roughly. */
    static double[] offset(double lat, double lng, double km, double bearing) {
        double dLat = km * Math.cos(bearing) / 111.0;
        double dLng = km * Math.sin(bearing) / (111.0 * Math.max(0.2, Math.cos(Math.toRadians(lat))));
        return new double[]{Math.max(-85, Math.min(85, lat + dLat)), wrapLongitude(lng + dLng)};
    }

    /** Wikipedia descriptions are long: keep about two sentences for the answer card. */
    static String shortFact(String text) {
        if (text == null || text.isBlank()) return null;
        String t = text.strip();
        int max = 280;
        if (t.length() <= max) return t;
        int end = t.lastIndexOf(". ", max);
        if (end >= 60) return t.substring(0, end + 1);
        int space = t.lastIndexOf(' ', max - 1);
        return t.substring(0, space > 0 ? space : max - 1) + "…";
    }
}
