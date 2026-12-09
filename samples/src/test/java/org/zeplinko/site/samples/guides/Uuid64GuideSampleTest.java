package org.zeplinko.site.samples.guides;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.util.UUID64;

/** Docs, UUID64 guide. */
class Uuid64GuideSampleTest {

    @Test
    void writesAUuidIn22UrlSafeCharacters() {
        UUID uuid = UUID.fromString("123e4567-e89b-12d3-a456-426614174000");
        // region uuid64/convert
        UUID64 id = UUID64.fromUUID(uuid);
        String text = id.toString();           // 22 characters, URL-safe
        UUID64 parsed = UUID64.fromString(text);
        UUID back = parsed.toUUID();           // the same UUID again
        // endregion
        assertEquals(22, text.length());
        assertTrue(text.matches("[A-Za-z0-9_-]{22}"));
        assertEquals(uuid, back);
        assertEquals(id, parsed);
    }

    @Test
    void makesRandomIds() {
        // region uuid64/random
        String token = UUID64.randomUUID().toString();
        // endregion
        assertEquals(22, token.length());
    }

    @Test
    void refusesTextThatIsNotAUuid64() {
        assertThrows(IllegalArgumentException.class, () -> UUID64.fromString("not-a-uuid64"));
    }

    @Test
    void sortsLikeUuid() {
        UUID a = UUID.fromString("00000000-0000-0001-0000-000000000000");
        UUID b = UUID.fromString("00000000-0000-0002-0000-000000000000");
        assertEquals(
            Integer.signum(a.compareTo(b)),
            Integer.signum(UUID64.fromUUID(a).compareTo(UUID64.fromUUID(b))));
    }
}
