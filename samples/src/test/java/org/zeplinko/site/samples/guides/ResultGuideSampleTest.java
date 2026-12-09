package org.zeplinko.site.samples.guides;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.core.Result;
import org.zeplinko.site.samples.support.RecordingLog;

/** Docs, Result guide. */
class ResultGuideSampleTest {

    private final RecordingLog log = new RecordingLog();

    // region result/create
    Result<Integer, String> parseAge(String text) {
        if (!text.matches("\\d{1,3}")) {
            return Result.failure("Not a number: " + text);
        }
        return Result.success(Integer.parseInt(text));
    }
    // endregion

    // region result/chain
    Result<Integer, String> checkAdult(int age) {
        return age >= 18
            ? Result.success(age)
            : Result.failure("Too young: " + age);
    }
    // endregion

    private Result<String, String> label(String input) {
        // region result/chain
        Result<String, String> label = parseAge(input)
            .flatMap(this::checkAdult)
            .map(age -> age + " years");
        // endregion
        return label;
    }

    @Test
    void createsSuccessesAndFailures() {
        assertEquals(42, parseAge("42").getData());
        assertTrue(parseAge("forty").isFailure());
        assertEquals("Not a number: forty", parseAge("forty").getError());
    }

    @Test
    void chainsOnlyOnSuccess() {
        assertEquals("42 years", label("42").getData());
        assertEquals("Too young: 9", label("9").getError());
        assertEquals("Not a number: x", label("x").getError());
    }

    @Test
    void recoversFromAnError() {
        String input = "x";
        // region result/recover
        // Replace an error with another Result
        Result<Integer, String> age = parseAge(input)
            .recover(error -> Result.success(0));

        // Or with a value, computed from the error
        int length = parseAge(input)
            .otherwise(String::length)
            .getData();
        // endregion
        assertEquals(0, age.getData());
        assertEquals("Not a number: x".length(), length);
    }

    @Test
    void reactsToEachOutcome() {
        for (String input : new String[] {"42", "x"}) {
            // region result/react
            parseAge(input)
                .onSuccess(age -> log.info("Age {}", age))
                .onFailure(log::warn);
            // endregion
        }
        assertEquals("INFO Age 42", log.lines().get(0));
        assertEquals("WARN Not a number: x", log.lines().get(1));
    }

    @Test
    void getsTheValueOut() {
        String input = "x";
        // region result/value
        int age = parseAge(input).orElse(0);
        int fromError = parseAge(input).orElseGet(error -> error.length());
        Optional<Integer> maybe = parseAge(input).toOptional();
        // endregion
        assertEquals(0, age);
        assertEquals(15, fromError);
        assertFalse(maybe.isPresent());
        assertThrows(IllegalArgumentException.class, () -> {
            // region result/value
            int strict = parseAge(input).orElseThrow(IllegalArgumentException::new);
            // endregion
            assertEquals(-1, strict);
        });
    }
}
