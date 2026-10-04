package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.earth.entity.Landmark;
import com.pawspath.features.earth.entity.Wonder;
import com.pawspath.features.earth.repository.LandmarkRepository;
import com.pawspath.features.earth.repository.WonderRepository;
import com.pawspath.features.user.dto.DiscoveryBookDtos;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.dto.QuizDtos;
import com.pawspath.features.user.dto.StickerDtos;
import com.pawspath.features.user.repository.ReviewTripRepository;
import com.pawspath.features.user.repository.StickerRepository;
import com.pawspath.features.user.repository.ReviewTripRepository.QuizReason;
import com.pawspath.features.user.repository.ReviewTripRepository.Region;
import com.pawspath.features.user.repository.ReviewTripRepository.QuizStats;
import com.pawspath.features.user.repository.ReviewTripRepository.SpeciesPlaceReason;
import com.pawspath.features.user.repository.UserLandmarkStampRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashSet;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Random;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;
import java.util.function.Function;
import java.util.random.RandomGenerator;
import java.util.stream.Collectors;

/**
 * Memory Quiz: multiple-choice questions, each about something the player has already learned
 * (a stamped landmark, a found wonder, a species or mineral from their discovery book). Every item
 * has a memory level (0-5): right answers raise it and unlock harder questions with more options,
 * wrong answers lower it, and low or long-unseen items come up more often. Mastered crops and farm
 * animals get "why" questions (why does it do well in a province it was found in?). Answers are checked
 * here, and only the first quizzes each day pay XP and coins.
 */
@Service
@RequiredArgsConstructor
public class QuizService {

    public static final int MIN_ITEMS = 3;
    public static final int DEFAULT_QUESTIONS = 5;
    public static final int MAX_QUESTIONS = 10;
    public static final int XP_PER_CORRECT = 10;
    public static final int MAX_LEVEL = 5;
    /** Memory level from which an item counts as mastered (and gets the harder questions). */
    public static final int MASTERED_LEVEL = 3;
    /** Memory level from which questions get harder and have 4 options instead of 3. */
    static final int HARD_LEVEL = 2;
    public static final int REWARDED_QUIZZES_PER_DAY = 3;
    /** Paw Coins for each sticker earned (once per sticker). */
    public static final int STICKER_COINS = 10;
    static final String MODE = "QUIZ";

    public enum Kind { LANDMARK, WONDER, SPECIES }

    public enum Type {
        LANDMARK_NAME(Kind.LANDMARK), LANDMARK_COUNTRY(Kind.LANDMARK),
        WONDER_NAME(Kind.WONDER), WONDER_RIDDLE(Kind.WONDER),
        SPECIES_TYPE(Kind.SPECIES), SPECIES_REGION(Kind.SPECIES), SPECIES_PLACE(Kind.SPECIES), SPECIES_WHY(Kind.SPECIES);

        final Kind kind;

        Type(Kind kind) {
            this.kind = kind;
        }

        static Type parse(String value) {
            try {
                return Type.valueOf(value == null ? "" : value.toUpperCase());
            } catch (IllegalArgumentException e) {
                throw AppException.badRequest("Unknown question type: " + value);
            }
        }
    }

    static final List<String> SPECIES_TYPES = List.of("FLORA", "FAUNA", "MINERAL");

    /** Something the player learned. */
    record Item(Kind kind, String ref, String nameEn, String nameVi) {
        String key() {
            return kind.name() + ":" + ref;
        }
    }

    /**
     * Everything a quiz needs: the whole catalogue (for wrong options) and what the player learned.
     * {@code placeReasons} are keyed by {@code speciesId:provinceSlug}; {@code provinceRegions} maps a
     * province slug to its region code.
     */
    record Learned(Map<UUID, Landmark> landmarks, Set<UUID> stamped, Map<String, Wonder> wonders,
                   Set<String> found, Map<String, DiscoveryBookDtos.Entry> species, Map<String, String> provinces,
                   Map<String, QuizReason> reasons, Map<String, SpeciesPlaceReason> placeReasons,
                   Map<String, Region> regions, Map<String, String> provinceRegions,
                   List<Item> items) {

        Item item(Kind kind, String ref) {
            String key = kind.name() + ":" + ref;
            return items.stream().filter(i -> i.key().equals(key)).findFirst()
                    .orElseThrow(() -> AppException.notFound("You haven't learned this yet"));
        }

        Set<String> exploredProvinces() {
            return species.values().stream().flatMap(e -> e.discoveries().stream())
                    .map(DiscoveryBookDtos.Find::provinceSlug).collect(Collectors.toCollection(LinkedHashSet::new));
        }
    }

    private final UserLandmarkStampRepository stampRepository;
    private final LandmarkRepository landmarkRepository;
    private final WonderRepository wonderRepository;
    private final DiscoveryBookService discoveryBookService;
    private final ReviewTripRepository reviewRepository;
    private final UserProgressService userProgressService;
    private final CoinService coinService;
    private final StickerRepository stickerRepository;

    @Transactional(readOnly = true)
    public QuizDtos.Deck deck(UUID userId, int count) {
        Learned learned = learned(userId);
        Map<String, QuizStats> stats = reviewRepository.quizCards(userId);
        QuizDtos.Overview overview = overview(userId, learned, stats);
        if (learned.items().size() < MIN_ITEMS) return new QuizDtos.Deck(List.of(), overview);

        RandomGenerator rnd = ThreadLocalRandom.current();
        int size = Math.max(MIN_ITEMS, Math.min(MAX_QUESTIONS, count));
        Instant now = Instant.now();
        List<QuizDtos.Question> questions = ReviewTripService
                .weightedSample(learned.items(), i -> weight(stats.get(i.key()), now), size, rnd).stream()
                .map(i -> question(i, level(stats.get(i.key())), learned, rnd))
                .toList();
        return new QuizDtos.Deck(questions, overview);
    }

    /**
     * Up to {@code limit} things the player learned, the ones that most need review first (same
     * weighting as the deck), for Mai's AI quiz to ask about instead of inventing topics.
     */
    @Transactional(readOnly = true)
    public List<QuizDtos.Topic> topics(UUID userId, int limit) {
        Learned learned = learned(userId);
        Map<String, QuizStats> stats = reviewRepository.quizCards(userId);
        Instant now = Instant.now();
        return ReviewTripService.weightedSample(learned.items(), i -> weight(stats.get(i.key()), now),
                        Math.max(1, Math.min(MAX_QUESTIONS, limit)), ThreadLocalRandom.current()).stream()
                .map(i -> new QuizDtos.Topic(i.kind().name(), i.nameEn(), i.nameVi()))
                .toList();
    }

    /** Checks one answer and shows the right one. Nothing is saved until the quiz is finished. */
    @Transactional(readOnly = true)
    public QuizDtos.Result answer(UUID userId, QuizDtos.Answer answer) {
        return check(learned(userId), answer);
    }

    @Transactional
    public QuizDtos.FinishResult finish(UUID userId, QuizDtos.Finish finish) {
        List<QuizDtos.Answer> answers = finish == null || finish.answers() == null ? List.of() : finish.answers();
        if (answers.isEmpty() || answers.size() > MAX_QUESTIONS) {
            throw AppException.badRequest("A quiz has 1 to " + MAX_QUESTIONS + " questions");
        }
        Learned learned = learned(userId);
        List<QuizDtos.Result> results = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        for (QuizDtos.Answer a : answers) {
            QuizDtos.Result r = check(learned, a);
            if (!seen.add(r.kind() + ":" + r.ref())) throw AppException.badRequest("Each item can only be asked once per quiz");
            results.add(r);
        }

        reviewRepository.lockUser(userId);
        Map<String, QuizStats> stats = reviewRepository.quizCards(userId);
        List<QuizDtos.Round> rounds = new ArrayList<>();
        for (QuizDtos.Result r : results) {
            int before = level(stats.get(r.kind() + ":" + r.ref()));
            int after = nextLevel(before, r.correct());
            reviewRepository.recordQuizCard(userId, r.kind(), r.ref(), after, r.correct());
            Item item = learned.item(Kind.valueOf(r.kind()), r.ref());
            rounds.add(new QuizDtos.Round(r, item.nameEn(), item.nameVi(), before, after));
        }

        int correct = (int) results.stream().filter(QuizDtos.Result::correct).count();
        boolean capped = reviewRepository.rewardedTripsSince(userId, MODE, ReviewTripService.startOfToday())
                >= REWARDED_QUIZZES_PER_DAY;
        int xp = capped ? 0 : correct * XP_PER_CORRECT;
        UUID quizId = reviewRepository.insertTrip(userId, MODE, results.size(), correct, xp);

        ProgressResponseDTO progress;
        int coins = 0;
        if (xp > 0) {
            progress = userProgressService.addXp(userId, xp);
            coins = coinService.earnForXp(userId, CoinService.REASON_QUIZ, quizId.toString(), xp);
        } else {
            progress = userProgressService.getProgress(userId);
        }
        List<StickerDtos.Sticker> stickers = collectStickers(userId, learned);
        return new QuizDtos.FinishResult(rounds, correct, results.size(), xp, coins, capped && correct > 0,
                overview(userId, learned, reviewRepository.quizCards(userId)), progress, stickers);
    }

    // ── Sticker album ──────────────────────────────────────────────────────────

    /**
     * Gives a sticker for each mastered item that has none yet (paying {@link #STICKER_COINS} once
     * per sticker) and returns the new ones. Not limited per day: mastering takes several quizzes.
     */
    public List<StickerDtos.Sticker> collectStickers(UUID userId, Learned learned) {
        List<StickerDtos.Sticker> out = new ArrayList<>();
        Instant now = Instant.now();
        for (StickerRepository.Earned e : stickerRepository.collect(userId, MASTERED_LEVEL)) {
            coinService.earn(userId, CoinService.REASON_STICKER, e.key(), STICKER_COINS);
            learned.items().stream().filter(i -> i.key().equals(e.key())).findFirst().ifPresent(i ->
                    out.add(new StickerDtos.Sticker(i.kind().name(), i.ref(), i.nameEn(), i.nameVi(),
                            imageOf(i, learned), MASTERED_LEVEL, now)));
        }
        return out;
    }

    /** The picture on an item's sticker: the landmark or wonder photo, or the species icon. */
    static String imageOf(Item item, Learned l) {
        return switch (item.kind()) {
            case LANDMARK -> l.landmarks().get(UUID.fromString(item.ref())).getImageUrl();
            case WONDER -> l.wonders().get(item.ref()).getImageUrl();
            case SPECIES -> icon(l.species().get(item.ref()).iconUrl());
        };
    }

    // ── What the player learned ────────────────────────────────────────────────

    public Learned learned(UUID userId) {
        Map<UUID, Landmark> landmarks = landmarkRepository.findAll().stream()
                .collect(Collectors.toMap(Landmark::getId, Function.identity(), (a, b) -> a, LinkedHashMap::new));
        Set<UUID> stamped = stampRepository.findStamps(userId).stream()
                .map(UserLandmarkStampRepository.StampView::getLandmarkId)
                .filter(landmarks::containsKey)
                .collect(Collectors.toCollection(LinkedHashSet::new));
        Map<String, Wonder> wonders = wonderRepository.findAll().stream()
                .collect(Collectors.toMap(Wonder::getCode, Function.identity(), (a, b) -> a, LinkedHashMap::new));
        Set<String> found = wonderRepository.findFinds(userId).stream().map(row -> (String) row[0])
                .filter(wonders::containsKey)
                .collect(Collectors.toCollection(LinkedHashSet::new));
        Map<String, DiscoveryBookDtos.Entry> species = new LinkedHashMap<>();
        for (DiscoveryBookDtos.Entry e : discoveryBookService.getBook(userId).entries()) {
            if (!e.discoveries().isEmpty() && SPECIES_TYPES.contains(e.type())) species.put(e.id().toString(), e);
        }

        List<Item> items = new ArrayList<>();
        for (UUID id : stamped) {
            Landmark l = landmarks.get(id);
            items.add(new Item(Kind.LANDMARK, id.toString(), l.getNameEn(), l.getNameVi()));
        }
        for (String code : found) {
            Wonder w = wonders.get(code);
            items.add(new Item(Kind.WONDER, code, w.getNameEn(), w.getNameVi()));
        }
        species.forEach((id, e) -> items.add(new Item(Kind.SPECIES, id, e.name(), e.nameVi() != null ? e.nameVi() : e.name())));
        return new Learned(landmarks, stamped, wonders, found, species, reviewRepository.provinceNames(),
                reviewRepository.quizReasons(), reviewRepository.speciesPlaceReasons(), reviewRepository.regions(),
                reviewRepository.provinceRegions(), items);
    }

    private QuizDtos.Overview overview(UUID userId, Learned learned, Map<String, QuizStats> stats) {
        int practised = 0, mastered = 0;
        for (Item i : learned.items()) {
            QuizStats s = stats.get(i.key());
            if (s == null) continue;
            practised++;
            if (s.box() >= MASTERED_LEVEL) mastered++;
        }
        int left = Math.max(0, REWARDED_QUIZZES_PER_DAY
                - reviewRepository.rewardedTripsSince(userId, MODE, ReviewTripService.startOfToday()));
        return new QuizDtos.Overview(learned.items().size(), learned.stamped().size(), learned.found().size(),
                learned.species().size(), practised, mastered, MIN_ITEMS, left);
    }

    // ── Memory levels ──────────────────────────────────────────────────────────

    static int level(QuizStats s) {
        return s == null ? 0 : s.box();
    }

    /** Right: one level up. Wrong: one level down (gentle, these are kids). */
    static int nextLevel(int level, boolean correct) {
        return correct ? Math.min(MAX_LEVEL, level + 1) : Math.max(0, level - 1);
    }

    /** Low levels and items not practised for a while come up more often. */
    static double weight(QuizStats s, Instant now) {
        if (s == null) return 5;
        double days = Math.max(0, Duration.between(s.lastPlayedAt(), now).toHours() / 24.0);
        return (5 - Math.min(4, s.box())) + Math.min(3, days / 2);
    }

    // ── Questions ──────────────────────────────────────────────────────────────

    static QuizDtos.Question question(Item item, int level, Learned l, RandomGenerator rnd) {
        boolean hard = level >= HARD_LEVEL;
        int n = hard ? 4 : 3;
        Random shuffler = new Random(rnd.nextLong());
        return switch (item.kind()) {
            case LANDMARK -> {
                Landmark lm = l.landmarks().get(UUID.fromString(item.ref()));
                if (!hard && lm.getImageUrl() != null) {
                    List<QuizDtos.Option> options = new ArrayList<>(List.of(landmarkOption(lm)));
                    preferLearned(l.landmarks().keySet(), l.stamped(), lm.getId(), shuffler).stream().limit(n - 1)
                            .forEach(id -> options.add(landmarkOption(l.landmarks().get(id))));
                    yield question(Type.LANDMARK_NAME, item, null, null, null, null, lm.getImageUrl(),
                            lm.getImagePageUrl(), lm.getImageLicense(), lm.getImageArtist(), options, level, shuffler);
                }
                List<QuizDtos.Option> options = new ArrayList<>(List.of(countryOption(lm)));
                List<Landmark> others = new ArrayList<>(l.landmarks().values());
                Collections.shuffle(others, shuffler);
                others.stream().filter(o -> !o.getCountryIso2().equals(lm.getCountryIso2())).limit(n - 1)
                        .forEach(o -> options.add(countryOption(o)));
                yield question(Type.LANDMARK_COUNTRY, item, lm.getNameEn(), lm.getNameVi(), null, null, lm.getImageUrl(),
                        lm.getImagePageUrl(), lm.getImageLicense(), lm.getImageArtist(), options, level, shuffler);
            }
            case WONDER -> {
                Wonder w = l.wonders().get(item.ref());
                List<QuizDtos.Option> options = new ArrayList<>(List.of(wonderOption(w)));
                preferLearned(l.wonders().keySet(), l.found(), w.getCode(), shuffler).stream().limit(n - 1)
                        .forEach(code -> options.add(wonderOption(l.wonders().get(code))));
                if (!hard && w.getImageUrl() != null) {
                    yield question(Type.WONDER_NAME, item, null, null, null, null, w.getImageUrl(), w.getImagePageUrl(),
                            w.getImageLicense(), w.getImageArtist(), options, level, shuffler);
                }
                yield question(Type.WONDER_RIDDLE, item, null, null, w.getRiddleEn(), w.getRiddleVi(), null, null, null,
                        null, options, level, shuffler);
            }
            case SPECIES -> {
                DiscoveryBookDtos.Entry e = l.species().get(item.ref());
                String icon = icon(e.iconUrl());
                if (level >= MASTERED_LEVEL) {
                    QuizDtos.Question why = whyQuestion(item, e, icon, n, level, l, shuffler);
                    if (why != null) yield why;
                }
                if (hard) {
                    List<String> foundAt = e.discoveries().stream().map(DiscoveryBookDtos.Find::provinceSlug)
                            .filter(l.provinces()::containsKey).distinct().toList();
                    Set<String> occurs = e.foundIn().stream().map(DiscoveryBookDtos.Place::slug).collect(Collectors.toSet());
                    // Wrong options must be places it doesn't live in; places the player explored come first.
                    List<String> wrong = preferLearned(l.provinces().keySet(), l.exploredProvinces(), null, shuffler).stream()
                            .filter(slug -> !occurs.contains(slug) && !foundAt.contains(slug)).limit(n - 1).toList();
                    if (!foundAt.isEmpty() && wrong.size() == n - 1) {
                        String right = foundAt.get(shuffler.nextInt(foundAt.size()));
                        List<QuizDtos.Option> options = new ArrayList<>();
                        options.add(provinceOption(right, l.provinces()));
                        wrong.forEach(slug -> options.add(provinceOption(slug, l.provinces())));
                        yield question(Type.SPECIES_PLACE, item, item.nameEn(), item.nameVi(), null, null, icon, null, null, null,
                                options, level, shuffler);
                    }
                }
                // Once the kid knows what it is: which region is the province they found it in?
                if (level >= 1) {
                    QuizDtos.Question region = regionQuestion(item, e, icon, n, level, l, shuffler);
                    if (region != null) yield region;
                }
                List<QuizDtos.Option> options = SPECIES_TYPES.stream().map(t -> new QuizDtos.Option(t, null, null)).toList();
                yield new QuizDtos.Question(Type.SPECIES_TYPE.name(), Kind.SPECIES.name(), item.ref(), item.nameEn(), item.nameVi(),
                        null, null, icon, null, null, null, options, level, null);
            }
        };
    }

    /**
     * "Why does this species do well here?" about a province where the player found it, or null when
     * none of those provinces has a reason. Option values are {@code provinceSlug:reasonCode}, so the
     * answer says which province was asked about.
     */
    static QuizDtos.Question whyQuestion(Item item, DiscoveryBookDtos.Entry e, String icon, int n, int level,
                                         Learned l, Random shuffler) {
        List<SpeciesPlaceReason> askable = e.discoveries().stream().map(DiscoveryBookDtos.Find::provinceSlug).distinct()
                .map(slug -> l.placeReasons().get(item.ref() + ":" + slug)).filter(Objects::nonNull).toList();
        if (askable.isEmpty()) return null;
        SpeciesPlaceReason asked = askable.get(shuffler.nextInt(askable.size()));
        QuizReason right = l.reasons().get(asked.reasonCode());
        if (right == null) return null;
        // Wrong options come from another family so they don't half-fit, and are never a reason this
        // species has somewhere else or this province has for something else.
        Set<String> taken = l.placeReasons().values().stream()
                .filter(r -> r.speciesId().equals(asked.speciesId()) || r.provinceSlug().equals(asked.provinceSlug()))
                .map(SpeciesPlaceReason::reasonCode).collect(Collectors.toSet());
        List<QuizReason> wrong = new ArrayList<>(l.reasons().values().stream()
                .filter(r -> !r.family().equals(right.family()) && !taken.contains(r.code())).toList());
        if (wrong.size() < n - 1) return null;
        Collections.shuffle(wrong, shuffler);
        String slug = asked.provinceSlug();
        List<QuizDtos.Option> options = new ArrayList<>(List.of(reasonOption(slug, right)));
        wrong.stream().limit(n - 1).forEach(r -> options.add(reasonOption(slug, r)));
        return question(Type.SPECIES_WHY, item, item.nameEn(), item.nameVi(), null, null, icon, null, null, null,
                options, level, shuffler, l.provinces().getOrDefault(slug, slug));
    }

    /**
     * "You found it in Đắk Lắk. Which region is Đắk Lắk in?" about a province where the player found
     * the species, or null when none of them has a region (outside Vietnam). Option values are
     * {@code provinceSlug:regionCode}, so the answer says which province was asked about.
     */
    static QuizDtos.Question regionQuestion(Item item, DiscoveryBookDtos.Entry e, String icon, int n, int level,
                                            Learned l, Random shuffler) {
        List<String> askable = e.discoveries().stream().map(DiscoveryBookDtos.Find::provinceSlug).distinct()
                .filter(slug -> l.regions().containsKey(l.provinceRegions().getOrDefault(slug, ""))).toList();
        if (askable.isEmpty() || l.regions().size() < n) return null;
        String slug = askable.get(shuffler.nextInt(askable.size()));
        String right = l.provinceRegions().get(slug);
        List<Region> wrong = new ArrayList<>(l.regions().values().stream().filter(r -> !r.code().equals(right)).toList());
        Collections.shuffle(wrong, shuffler);
        List<QuizDtos.Option> options = new ArrayList<>(List.of(regionOption(slug, l.regions().get(right))));
        wrong.stream().limit(n - 1).forEach(r -> options.add(regionOption(slug, r)));
        return question(Type.SPECIES_REGION, item, item.nameEn(), item.nameVi(), null, null, icon, null, null, null,
                options, level, shuffler, l.provinces().getOrDefault(slug, slug));
    }

    private static QuizDtos.Question question(Type type, Item item, String subjectEn, String subjectVi, String promptEn,
                                              String promptVi, String imageUrl, String imagePageUrl, String imageLicense,
                                              String imageArtist, List<QuizDtos.Option> options, int level, Random shuffler) {
        return question(type, item, subjectEn, subjectVi, promptEn, promptVi, imageUrl, imagePageUrl, imageLicense,
                imageArtist, options, level, shuffler, null);
    }

    private static QuizDtos.Question question(Type type, Item item, String subjectEn, String subjectVi, String promptEn,
                                              String promptVi, String imageUrl, String imagePageUrl, String imageLicense,
                                              String imageArtist, List<QuizDtos.Option> options, int level, Random shuffler,
                                              String place) {
        List<QuizDtos.Option> shuffled = new ArrayList<>(options);
        Collections.shuffle(shuffled, shuffler);
        return new QuizDtos.Question(type.name(), type.kind.name(), item.ref(), subjectEn, subjectVi, promptEn, promptVi,
                imageUrl, imagePageUrl, imageLicense, imageArtist, shuffled, level, place);
    }

    /** Every key except {@code self}, shuffled, with the player's own (learned) ones first. */
    static <K> List<K> preferLearned(Set<K> all, Set<K> learned, K self, Random shuffler) {
        List<K> mine = new ArrayList<>(learned);
        List<K> rest = new ArrayList<>(all);
        rest.removeAll(learned);
        Collections.shuffle(mine, shuffler);
        Collections.shuffle(rest, shuffler);
        mine.addAll(rest);
        mine.remove(self);
        return mine;
    }

    private static QuizDtos.Option landmarkOption(Landmark l) {
        return new QuizDtos.Option(l.getId().toString(), l.getNameEn(), l.getNameVi());
    }

    private static QuizDtos.Option countryOption(Landmark l) {
        return new QuizDtos.Option(l.getCountryIso2(), l.getCountryNameEn(), l.getCountryNameVi());
    }

    private static QuizDtos.Option wonderOption(Wonder w) {
        return new QuizDtos.Option(w.getCode(), w.getNameEn(), w.getNameVi());
    }

    private static QuizDtos.Option reasonOption(String slug, QuizReason r) {
        return new QuizDtos.Option(slug + ":" + r.code(), r.textEn(), r.textVi());
    }

    private static QuizDtos.Option regionOption(String slug, Region r) {
        return new QuizDtos.Option(slug + ":" + r.code(), r.nameEn(), r.nameVi());
    }

    private static QuizDtos.Option provinceOption(String slug, Map<String, String> names) {
        String name = names.getOrDefault(slug, slug);
        return new QuizDtos.Option(slug, name, name);
    }

    /** Species icons are app paths ("/images/..."); anything else has no picture. */
    static String icon(String url) {
        return url != null && url.startsWith("/") ? url : null;
    }

    // ── Checking answers ───────────────────────────────────────────────────────

    static QuizDtos.Result check(Learned l, QuizDtos.Answer a) {
        if (a == null) throw AppException.badRequest("Missing answer");
        Type type = Type.parse(a.type());
        String ref = a.ref() == null ? "" : a.ref();
        l.item(type.kind, ref); // only things the player learned
        String given = a.answer() == null ? "" : a.answer();
        return switch (type.kind) {
            case LANDMARK -> {
                Landmark lm = l.landmarks().get(UUID.fromString(ref));
                String factEn = ReviewTripService.shortFact(lm.getDescriptionEn());
                String factVi = ReviewTripService.shortFact(lm.getDescriptionVi());
                if (type == Type.LANDMARK_NAME) {
                    yield result(type, ref, given.equals(ref), ref, lm.getNameEn(), lm.getNameVi(), factEn, factVi);
                }
                yield result(type, ref, given.equalsIgnoreCase(lm.getCountryIso2()), lm.getCountryIso2(),
                        lm.getCountryNameEn(), lm.getCountryNameVi(), factEn, factVi);
            }
            case WONDER -> {
                Wonder w = l.wonders().get(ref);
                yield result(type, ref, given.equalsIgnoreCase(ref), ref, w.getNameEn(), w.getNameVi(), w.getFactEn(),
                        w.getFactVi());
            }
            case SPECIES -> {
                DiscoveryBookDtos.Entry e = l.species().get(ref);
                String fact = ReviewTripService.shortFact(e.description());
                String factVi = ReviewTripService.shortFact(e.descriptionVi());
                if (type == Type.SPECIES_TYPE) {
                    yield result(type, ref, given.equalsIgnoreCase(e.type()), e.type(), null, null, fact, factVi);
                }
                if (type == Type.SPECIES_WHY) {
                    int sep = given.indexOf(':');
                    String slug = sep < 0 ? "" : given.substring(0, sep);
                    SpeciesPlaceReason asked = l.placeReasons().get(ref + ":" + slug);
                    boolean foundThere = e.discoveries().stream().anyMatch(f -> f.provinceSlug().equals(slug));
                    if (asked == null || !foundThere) throw AppException.badRequest("No why question about this place");
                    QuizReason right = l.reasons().get(asked.reasonCode());
                    yield result(type, ref, given.substring(sep + 1).equals(asked.reasonCode()),
                            slug + ":" + asked.reasonCode(), right.textEn(), right.textVi(), asked.factEn(), asked.factVi());
                }
                if (type == Type.SPECIES_REGION) {
                    int sep = given.indexOf(':');
                    String slug = sep < 0 ? "" : given.substring(0, sep);
                    Region region = l.regions().get(l.provinceRegions().getOrDefault(slug, ""));
                    boolean foundThere = e.discoveries().stream().anyMatch(f -> f.provinceSlug().equals(slug));
                    if (region == null || !foundThere) throw AppException.badRequest("No region question about this place");
                    String place = l.provinces().getOrDefault(slug, slug);
                    yield result(type, ref, given.substring(sep + 1).equals(region.code()), slug + ":" + region.code(),
                            region.nameEn(), region.nameVi(),
                            place + ": " + region.soilEn() + ".", place + ": " + region.soilVi() + ".");
                }
                List<String> foundAt = e.discoveries().stream().map(DiscoveryBookDtos.Find::provinceSlug).distinct().toList();
                boolean right = foundAt.contains(given);
                String shown = right ? given : foundAt.get(0);
                String label = l.provinces().getOrDefault(shown, shown);
                yield result(type, ref, right, shown, label, label, fact, factVi);
            }
        };
    }

    private static QuizDtos.Result result(Type type, String ref, boolean correct, String answer, String labelEn,
                                          String labelVi, String factEn, String factVi) {
        return new QuizDtos.Result(type.name(), type.kind.name(), ref, correct, answer, labelEn, labelVi, factEn, factVi);
    }
}
