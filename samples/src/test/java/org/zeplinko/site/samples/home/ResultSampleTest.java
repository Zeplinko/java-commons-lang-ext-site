package org.zeplinko.site.samples.home;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.core.Nullable;
import org.zeplinko.commons.lang.ext.core.Result;
import org.zeplinko.site.samples.support.RecordingLog;

/** Home: the "Result" tab of the example panel. Its two regions are shown as one block. */
class ResultSampleTest {

    static final class User {
        private final String email;

        User(String email) {
            this.email = email;
        }

        String email() {
            return email;
        }
    }

    static final class Mailer {
        final List<String> sent = new ArrayList<>();

        void sendWelcome(String email) {
            sent.add(email);
        }
    }

    private final Map<String, User> users = new HashMap<>();
    private final Mailer mailer = new Mailer();
    private final RecordingLog log = new RecordingLog();

    // region home/result
    // Return a value or a typed error, never null
    Result<User, String> findUser(String id) {
        return Nullable.of(users.get(id))
            .map(Result::<User, String>success)
            .orElseGet(() -> Result.failure("No user " + id));
    }
    // endregion

    private void welcome(String id) {
        // region home/result
        findUser(id)
            .map(User::email)
            .onResult(mailer::sendWelcome, log::warn);
        // endregion
    }

    @Test
    void aKnownUserGetsTheWelcomeMail() {
        users.put("u1", new User("ada@example.com"));
        welcome("u1");
        assertEquals("ada@example.com", mailer.sent.get(0));
        assertTrue(log.lines().isEmpty());
    }

    @Test
    void anUnknownUserIsAnErrorValueNotANull() {
        welcome("u2");
        assertTrue(mailer.sent.isEmpty());
        assertEquals("WARN No user u2", log.lines().get(0));
        assertTrue(findUser("u2").isFailure());
    }
}
