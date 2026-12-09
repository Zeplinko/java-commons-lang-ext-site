package org.zeplinko.site.samples.home;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.io.IOException;
import java.util.ArrayDeque;
import java.util.Arrays;
import java.util.Deque;
import java.util.concurrent.Callable;
import java.util.concurrent.TimeUnit;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.util.resilience.Retryable;
import org.zeplinko.site.samples.support.RecordingLog;

/** Home: the "Retryable" tab of the example panel. It runs with the real delays shown. */
class RetryableSampleTest {

    static final class Request {
    }

    static final class Response {
        private final int status;

        Response(int status) {
            this.status = status;
        }

        int status() {
            return status;
        }
    }

    /** Answers each call with the next scripted step: a response, or a thrown exception. */
    static final class Client {
        private final Deque<Callable<Response>> steps;

        @SafeVarargs
        Client(Callable<Response>... steps) {
            this.steps = new ArrayDeque<>(Arrays.asList(steps));
        }

        Response send(Request request) throws Exception {
            return steps.size() > 1 ? steps.poll().call() : steps.peek().call();
        }
    }

    private final RecordingLog log = new RecordingLog();
    private final Request request = new Request();

    private Retryable.Outcome<Response> run(Client client) {
        // region home/retryable
        // Retry with backoff, and find out why it stopped
        Retryable.Outcome<Response> outcome =
            Retryable.of(() -> client.send(request))
                .retryOnFailure((ctx, e) -> e instanceof IOException)
                .retryUntilResult((ctx, r) -> r.status() < 500)
                .maxRetries(3)
                .baseDelay(200, TimeUnit.MILLISECONDS)
                .backoff(Retryable.Backoff.EXPONENTIAL)
                .call();

        log.info("Stopped after {} attempts: {}",
            outcome.getAttempts(), outcome.getReason());
        // endregion
        return outcome;
    }

    @Test
    void retriesAnIoErrorAndAServerErrorThenSucceeds() {
        Retryable.Outcome<Response> outcome = run(new Client(
            () -> {
                throw new IOException("connection reset");
            },
            () -> new Response(503),
            () -> new Response(200)));
        assertEquals(200, outcome.getData().status());
        assertEquals("INFO Stopped after 3 attempts: SUCCEEDED", log.lines().get(0));
    }

    @Test
    void stopsAfterThreeRetriesWhenTheServerKeepsFailing() {
        Retryable.Outcome<Response> outcome = run(new Client(() -> new Response(500)));
        assertEquals(4, outcome.getAttempts());
        assertEquals(Retryable.Outcome.TerminationReason.RETRIES_EXHAUSTED_INVALID_RESULT, outcome.getReason());
    }

    @Test
    void doesNotRetryAnErrorThatIsNotAnIoError() {
        Retryable.Outcome<Response> outcome = run(new Client(() -> {
            throw new IllegalStateException("bad request");
        }));
        assertEquals(1, outcome.getAttempts());
        assertEquals(Retryable.Outcome.TerminationReason.ABORTED_NON_RETRYABLE_EXCEPTION, outcome.getReason());
    }
}
