package com.pawspath.features.user.dto;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

/** The player's discovery book: every species/mineral and soil layer, and where they found each. */
public final class DiscoveryBookDtos {

    private DiscoveryBookDtos() {}

    /** {@code countryIso2} / {@code continent} (e.g. "VN" / "AS", "FR" / "EU") let the book group places by area. */
    public record Place(String slug, String name, String countryIso2, String continent) {
        public Place(String slug, String name) {
            this(slug, name, null, null);
        }
    }

    public record Find(String provinceSlug, String provinceName, LocalDateTime discoveredAt) {}

    /**
     * type: FLORA | FAUNA | MINERAL. {@code foundIn} = provinces where it occurs (exploration hint).
     * {@code nameVi} / {@code descriptionVi} may be null (then show the English).
     */
    public record Entry(UUID id, String name, String type, String iconUrl, String description,
                        List<Place> foundIn, List<Find> discoveries, String nameVi, String descriptionVi) {}

    /** {@code id} is the soil layer's discovery id (e.g. "Topsoil Horizon (A)"). */
    public record Layer(String id, List<Find> discoveries) {}

    public record Book(List<Entry> entries, List<Layer> layers) {}
}
