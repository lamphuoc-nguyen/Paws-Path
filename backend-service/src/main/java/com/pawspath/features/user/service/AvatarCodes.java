package com.pawspath.features.user.service;

import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Avatar codes are DiceBear presets "style:seed" that the browser draws; nothing else is stored
 * (no photos, no URLs). Styles must match the frontend list in utils/avatar.ts.
 */
public final class AvatarCodes {

    public static final Set<String> STYLES = Set.of(
            "avataaars", "adventurer", "big-smile", "fun-emoji", "lorelei", "pixel-art", "bottts", "thumbs");

    private static final Pattern CODE = Pattern.compile("^([a-z-]{1,12}):([A-Za-z0-9]{1,16})$");

    private AvatarCodes() {
    }

    /** True when the code is a known style plus a short alphanumeric seed (fits VARCHAR(30)). */
    public static boolean isValid(String code) {
        if (code == null) return false;
        Matcher m = CODE.matcher(code);
        return m.matches() && STYLES.contains(m.group(1));
    }
}
