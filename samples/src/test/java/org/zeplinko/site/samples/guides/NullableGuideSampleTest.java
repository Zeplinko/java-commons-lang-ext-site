package org.zeplinko.site.samples.guides;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.core.Nullable;
import org.zeplinko.site.samples.support.RecordingLog;

/** Docs, Nullable guide. */
class NullableGuideSampleTest {

    static final class User {
        private final String email;
        private final String nickname;
        private final String firstName;

        User(String email, String nickname, String firstName) {
            this.email = email;
            this.nickname = nickname;
            this.firstName = firstName;
        }

        String email() {
            return email;
        }

        String nickname() {
            return nickname;
        }

        String firstName() {
            return firstName;
        }
    }

    private final RecordingLog log = new RecordingLog();

    @Test
    void wrapsAValueThatMayBeNull() {
        Map<String, String> settings = new HashMap<>();
        // region nullable/create
        // null is fine: it gives an empty Nullable
        Nullable<String> theme = Nullable.of(settings.get("theme"));
        // endregion
        assertTrue(theme.isNull());
    }

    @Test
    void chainsWithoutNullChecks() {
        User user = new User("ada@example.com", null, "Ada");
        // region nullable/chain
        String domain = Nullable.of(user.email())
            .filter(email -> email.contains("@"))
            .map(email -> email.substring(email.indexOf('@') + 1))
            .orElse("unknown");
        // endregion
        assertEquals("example.com", domain);
    }

    @Test
    void fallsBackToAnotherNullable() {
        User user = new User(null, null, "Ada");
        // region nullable/or
        Nullable<String> shownName = Nullable.of(user.nickname())
            .or(() -> Nullable.of(user.firstName()));
        // endregion
        assertEquals("Ada", shownName.orElse("?"));
    }

    @Test
    void actsOnPresenceOrAbsence() {
        List<String> sent = new java.util.ArrayList<>();
        for (User user : new User[] {new User("ada@example.com", null, "Ada"), new User(null, null, "Bo")}) {
            // region nullable/if-present
            Nullable.of(user.email()).ifPresentOrElse(
                sent::add,
                () -> log.warn("No email for " + user.firstName()));
            // endregion
        }
        assertEquals(Arrays.asList("ada@example.com"), sent);
        assertEquals("WARN No email for Bo", log.lines().get(0));
    }

    @Test
    void streamsZeroOrOneValue() {
        List<User> users = Arrays.asList(
            new User("ada@example.com", null, "Ada"),
            new User(null, null, "Bo"));
        // region nullable/stream
        List<String> emails = users.stream()
            .flatMap(user -> Nullable.of(user.email()).stream())
            .collect(Collectors.toList());
        // endregion
        assertEquals(Arrays.asList("ada@example.com"), emails);
    }
}
