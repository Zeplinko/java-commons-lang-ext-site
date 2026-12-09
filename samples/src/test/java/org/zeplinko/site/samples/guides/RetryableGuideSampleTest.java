package org.zeplinko.site.samples.guides;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicInteger;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.core.Result;
import org.zeplinko.commons.lang.ext.util.resilience.Retryable;
import org.zeplinko.site.samples.support.RecordingLog;

/** Docs, Retryable guide. Delays are small so the tests stay quick. */
class RetryableGuideSampleTest {

    static final class Job {
        final String state;

        Job(String state) {
            this.state = state;
        }

        boolean finished() {
            return state.equals("done");
        }
    }

    static final class JobService {
        private final AtomicInteger polls = new AtomicInteger();
        private final int readyAfter;

        JobService(int readyAfter) {
            this.readyAfter = readyAfter;
        }

        Job status(String id) {
            return new Job(polls.incrementAndGet() >= readyAfter ? "done" : "running");
        }
    }

    private final RecordingLog log = new RecordingLog();

    private Retryable.Outcome<Job> poll(JobService jobs, String id) {
        // region retryable/poll
        Retryable.Outcome<Job> outcome = Retryable.of(() -> jobs.status(id))
            .retryUntilResult((ctx, job) -> job.finished())
            .maxRetries(5)
            .baseDelay(10, TimeUnit.MILLISECONDS)
            .backoff(Retryable.Backoff.LINEAR)
            .call();
        // endregion
        return outcome;
    }

    @Test
    void retriesUntilTheResultIsGood() {
        Retryable.Outcome<Job> outcome = poll(new JobService(3), "j1");
        assertTrue(outcome.isSuccess());
        assertEquals(3, outcome.getAttempts());
    }

    @Test
    void explainsWhyItStopped() {
        Retryable.Outcome<Job> outcome = poll(new JobService(100), "j1");
        // region retryable/reason
        switch (outcome.getReason()) {
            case SUCCEEDED:
                log.info("Job done after {} attempts", outcome.getAttempts());
                break;
            case RETRIES_EXHAUSTED_INVALID_RESULT:
                log.warn("Still " + outcome.getInvalidData().state + " after "
                    + outcome.getAttempts() + " attempts");
                break;
            default:
                log.warn("Polling failed", outcome.getError());
        }
        // endregion
        assertEquals("WARN Still running after 6 attempts", log.lines().get(0));
    }

    @Test
    void turnsTheOutcomeIntoAResult() {
        Retryable.Outcome<Job> outcome = poll(new JobService(100), "j1");
        // region retryable/to-result
        Result<Job, Exception> result = outcome.toResult();
        // A result that never passed the check fails with
        // Retryable.MaxRetriesExceededException.
        // endregion
        assertTrue(result.getError() instanceof Retryable.MaxRetriesExceededException);
    }

    interface Service {
        String fetch() throws Exception;
    }

    @Test
    void triesOnceUnlessToldToRetry() {
        AtomicInteger calls = new AtomicInteger();
        Service service = () -> {
            calls.incrementAndGet();
            throw new IllegalStateException("down");
        };
        // region retryable/defaults
        // No retries are set, so one failure ends it.
        Retryable.Outcome<String> outcome = Retryable.of(() -> service.fetch()).call();
        // endregion
        assertEquals(1, calls.get());
        assertEquals(1, outcome.getAttempts());
        assertEquals(Retryable.Outcome.TerminationReason.ABORTED_NON_RETRYABLE_EXCEPTION, outcome.getReason());
        Retryable.Outcome<String> withRetries = Retryable.of(() -> service.fetch()).maxRetries(3).call();
        assertEquals(1, withRetries.getAttempts(), "exceptions are not retried unless retryOnFailure says so");
    }

    @Test
    void takesACustomBackoff() {
        JobService jobs = new JobService(2);
        // region retryable/custom-backoff
        Retryable.BackoffStrategy capped =
            (base, attempt) -> Math.min(base * attempt * attempt, 1_000);

        Retryable.Outcome<Job> outcome = Retryable.of(() -> jobs.status("j2"))
            .retryUntilResult((ctx, job) -> job.finished())
            .maxRetries(3)
            .baseDelay(5, TimeUnit.MILLISECONDS)
            .backoff(capped)
            .call();
        // endregion
        assertEquals(2, outcome.getAttempts());
        assertEquals(1_000, capped.nextDelay(500, 3));
    }
}
