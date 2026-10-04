package com.pawspath.features.user.service;

import com.pawspath.common.exception.AppException;
import com.pawspath.features.user.dto.EventDtos;
import com.pawspath.features.user.dto.ProgressResponseDTO;
import com.pawspath.features.user.repository.EventRepository;
import com.pawspath.features.user.repository.UserDiscoveryRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.UUID;

/**
 * Limited-time events. Each event has missions about learning geography (explore provinces, stamp
 * landmarks, play the review games...), counted only from what the player did between its start and
 * end days (Vietnam time). Each finished mission pays XP and Paw Coins once; claiming every mission
 * unlocks the grand prize, a shop item that isn't sold. Rewards stay claimable for a few days after
 * the event ends. Events are defined here, like the daily quests.
 */
@Service
@RequiredArgsConstructor
public class EventService {

    public static final String GRAND_OPENING = "GRAND_OPENING";
    /** The grand prize's claim code. */
    public static final String PRIZE = "PRIZE";
    /** Days after an event ends during which its rewards can still be claimed. */
    public static final int CLAIM_DAYS_AFTER = 3;

    /** What a mission counts. */
    enum Measure { PROVINCES, DISCOVERIES, STAMPS, WONDERS, MEMORY_TRIPS, MEMORY_QUIZZES }

    record MissionDef(String code, Measure measure, int target, int rewardXp) {}

    record EventDef(String code, LocalDate startsOn, LocalDate endsOn, List<MissionDef> missions, String prizeItem) {
        LocalDate claimUntil() {
            return endsOn.plusDays(CLAIM_DAYS_AFTER);
        }

        boolean visibleOn(LocalDate day) {
            return !day.isBefore(startsOn) && !day.isAfter(claimUntil());
        }

        Optional<MissionDef> mission(String code) {
            return missions.stream().filter(m -> m.code().equals(code)).findFirst();
        }
    }

    static final List<EventDef> EVENTS = List.of(
            new EventDef(GRAND_OPENING, LocalDate.of(2026, 10, 4), LocalDate.of(2026, 10, 17), List.of(
                    new MissionDef("EXPLORE_PROVINCES", Measure.PROVINCES, 5, 100),
                    new MissionDef("DISCOVER", Measure.DISCOVERIES, 10, 80),
                    new MissionDef("STAMP_LANDMARKS", Measure.STAMPS, 3, 80),
                    new MissionDef("FIND_WONDER", Measure.WONDERS, 1, 100),
                    new MissionDef("MEMORY_TRIP", Measure.MEMORY_TRIPS, 2, 80),
                    new MissionDef("MEMORY_QUIZ", Measure.MEMORY_QUIZZES, 2, 80)),
                    ShopService.FRAME_GRAND_OPENING));

    private final EventRepository eventRepository;
    private final UserDiscoveryRepository discoveryRepository;
    private final UserProgressService userProgressService;
    private final CoinService coinService;
    private final ShopService shopService;

    /** Today in Vietnam; replaced in tests. */
    private Clock clock = Clock.system(DailyRewardService.ZONE);

    LocalDate today() {
        return LocalDate.now(clock);
    }

    /** The event the player can take part in today (running, or ended with rewards still claimable), if any. */
    @Transactional(readOnly = true)
    public Optional<EventDtos.State> current(UUID userId) {
        LocalDate today = today();
        return EVENTS.stream().filter(e -> e.visibleOn(today)).findFirst().map(e -> state(userId, e, today));
    }

    /** Claims a finished mission (XP and coins) or, with {@link #PRIZE}, the grand prize. */
    @Transactional
    public EventDtos.ClaimResult claim(UUID userId, String eventCode, String claimCode) {
        LocalDate today = today();
        EventDef event = EVENTS.stream().filter(e -> e.code().equals(eventCode) && e.visibleOn(today)).findFirst()
                .orElseThrow(() -> AppException.notFound("This event isn't on"));

        if (PRIZE.equals(claimCode)) {
            Set<String> claimed = eventRepository.claims(userId, event.code());
            if (!event.missions().stream().allMatch(m -> claimed.contains(m.code()))) {
                throw AppException.badRequest("Finish every mission first");
            }
            if (!eventRepository.insertClaim(userId, event.code(), PRIZE)) throw AppException.conflict("Already claimed");
            shopService.grantItem(userId, event.prizeItem());
            return new EventDtos.ClaimResult(state(userId, event, today), 0, 0, event.prizeItem(),
                    userProgressService.getProgress(userId));
        }

        MissionDef mission = event.mission(claimCode).orElseThrow(() -> AppException.notFound("Unknown mission"));
        if (progress(userId, event, mission) < mission.target()) throw AppException.badRequest("Mission not finished yet");
        if (!eventRepository.insertClaim(userId, event.code(), mission.code())) throw AppException.conflict("Already claimed");
        ProgressResponseDTO progress = userProgressService.addXp(userId, mission.rewardXp());
        int coins = coinService.earnForXp(userId, CoinService.REASON_EVENT, event.code() + ":" + mission.code(),
                mission.rewardXp());
        return new EventDtos.ClaimResult(state(userId, event, today), mission.rewardXp(), coins, null, progress);
    }

    private EventDtos.State state(UUID userId, EventDef event, LocalDate today) {
        Set<String> claimed = eventRepository.claims(userId, event.code());
        List<EventDtos.Mission> missions = event.missions().stream().map(m -> new EventDtos.Mission(m.code(),
                Math.min(m.target(), progress(userId, event, m)), m.target(), m.rewardXp(),
                CoinService.coinsForXp(m.rewardXp()), claimed.contains(m.code()))).toList();
        boolean allClaimed = missions.stream().allMatch(EventDtos.Mission::claimed);
        boolean prizeClaimed = claimed.contains(PRIZE);
        boolean running = !today.isAfter(event.endsOn());
        int daysLeft = running ? (int) ChronoUnit.DAYS.between(today, event.endsOn()) + 1 : 0;
        return new EventDtos.State(event.code(), event.startsOn(), event.endsOn(), event.claimUntil(), today, daysLeft,
                running, missions, new EventDtos.Prize(event.prizeItem(), allClaimed && !prizeClaimed, prizeClaimed));
    }

    /** How much of a mission the player did between the event's first and last day. */
    int progress(UUID userId, EventDef event, MissionDef mission) {
        ZoneId zone = DailyRewardService.ZONE;
        Instant from = event.startsOn().atStartOfDay(zone).toInstant();
        Instant to = event.endsOn().plusDays(1).atStartOfDay(zone).toInstant();
        long value = switch (mission.measure()) {
            case PROVINCES -> discoveryRepository.countDistinctProvincesBetween(userId, jvm(from), jvm(to));
            case DISCOVERIES -> discoveryRepository.countDiscoveriesBetween(userId, jvm(from), jvm(to));
            case STAMPS -> eventRepository.countStamps(userId, from, to);
            case WONDERS -> eventRepository.countWonderFinds(userId, from, to);
            case MEMORY_TRIPS -> eventRepository.countReviewGames(userId, ReviewTripService.MODE, from, to);
            case MEMORY_QUIZZES -> eventRepository.countReviewGames(userId, QuizService.MODE, from, to);
        };
        return (int) Math.min(Integer.MAX_VALUE, value);
    }

    /** {@code discovered_at} has no time zone: it is stored in the JVM's zone. */
    private static LocalDateTime jvm(Instant instant) {
        return LocalDateTime.ofInstant(instant, ZoneId.systemDefault());
    }
}
