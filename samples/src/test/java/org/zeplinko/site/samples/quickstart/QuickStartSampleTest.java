package org.zeplinko.site.samples.quickstart;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.core.Either;
import org.zeplinko.commons.lang.ext.core.Nullable;
import org.zeplinko.commons.lang.ext.core.Result;
import org.zeplinko.commons.lang.ext.core.Try;
import org.zeplinko.site.samples.support.RecordingLog;

/** Docs, Quick start: one short example per core type. */
class QuickStartSampleTest {

    interface Reader {
        List<String> readLines(Path path) throws IOException;
    }

    static final class Address {
        private final String city;

        Address(String city) {
            this.city = city;
        }

        String city() {
            return city;
        }
    }

    static final class User {
        private final Address address;

        User(Address address) {
            this.address = address;
        }

        Address address() {
            return address;
        }
    }

    private final RecordingLog log = new RecordingLog();

    // region quick-start/result
    Result<Integer, String> parsePort(String text) {
        if (text.matches("\\d{1,5}")) {
            return Result.success(Integer.parseInt(text));
        }
        return Result.failure("Not a port: " + text);
    }
    // endregion

    private int port(String text) {
        // region quick-start/result
        int port = parsePort(text)
            .onFailure(log::warn)
            .orElse(8080);
        // endregion
        return port;
    }

    private int lineCount(Reader reader, Path path) {
        // region quick-start/try
        int lines = Try.to(() -> reader.readLines(path))
            .map(List::size)
            .onFailure(e -> log.warn("Unreadable file", e))
            .orElse(0);
        // endregion
        return lines;
    }

    private String describe(String text) {
        // region quick-start/either
        Either<String, Integer> input = text.matches("\\d+")
            ? Either.right(Integer.parseInt(text))
            : Either.left(text);

        String described = input.isRight()
            ? "the number " + input.getRight()
            : "the word " + input.getLeft();
        // endregion
        return described;
    }

    private String city(User user) {
        // region quick-start/nullable
        String city = Nullable.of(user.address())
            .map(Address::city)
            .orElse("Unknown");
        // endregion
        return city;
    }

    @Test
    void resultCarriesAValueOrAnError() {
        assertEquals(9000, port("9000"));
        assertTrue(log.lines().isEmpty());
        assertEquals(8080, port("ninety"));
        assertEquals("WARN Not a port: ninety", log.lines().get(0));
    }

    @Test
    void tryKeepsTheExceptionAsAValue() {
        Path path = Paths.get("notes.txt");
        assertEquals(2, lineCount(p -> Arrays.asList("a", "b"), path));
        assertEquals(0, lineCount(p -> {
            throw new NoSuchFileException(p.toString());
        }, path));
        assertEquals("WARN Unreadable file: NoSuchFileException", log.lines().get(0));
    }

    @Test
    void eitherHoldsOneOfTwoTypes() {
        assertEquals("the number 42", describe("42"));
        assertEquals("the word answer", describe("answer"));
    }

    @Test
    void nullableReplacesNullChecks() {
        assertEquals("Lisbon", city(new User(new Address("Lisbon"))));
        assertEquals("Unknown", city(new User(null)));
    }
}
