package org.zeplinko.site.samples.guides;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.StringReader;
import java.net.SocketTimeoutException;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.concurrent.BlockingQueue;
import java.util.concurrent.LinkedBlockingQueue;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.core.Empty;
import org.zeplinko.commons.lang.ext.core.Result;
import org.zeplinko.commons.lang.ext.core.Try;
import org.zeplinko.site.samples.support.RecordingLog;

/** Docs, Try guide. */
class TryGuideSampleTest {

    static final class Config {
    }

    static final class ConfigException extends RuntimeException {
        ConfigException(Exception cause) {
            super(cause);
        }
    }

    interface Loader {
        Config read(Path path) throws IOException;
    }

    interface Store {
        void save(String record) throws IOException;
    }

    interface Http {
        String get(String url) throws IOException;
    }

    static final class Cache {
        String lastBody() {
            return "cached";
        }
    }

    private final RecordingLog log = new RecordingLog();
    private final Path path = Paths.get("app.conf");

    @Test
    void createsATry() {
        String text = "8080";
        String record = "r1";
        StringBuilder saved = new StringBuilder();
        Store store = saved::append;
        // region try/create
        Try<Integer> port = Try.to(() -> Integer.parseInt(text));
        Try<Empty> stored = Try.run(() -> store.save(record));
        // endregion
        assertEquals(8080, port.getData());
        assertSame(Empty.getInstance(), stored.getData());
        assertEquals("r1", saved.toString());
    }

    @Test
    void usesAResourceAndClosesIt() {
        String text = "first\nsecond";
        // region try/with-resources
        Try<String> firstLine = Try.withResources(
            () -> new BufferedReader(new StringReader(text)),
            BufferedReader::readLine);
        // endregion
        assertEquals("first", firstLine.getData());
    }

    @Test
    void restoresTheInterruptFlag() throws Exception {
        BlockingQueue<String> queue = new LinkedBlockingQueue<>();
        Thread.currentThread().interrupt();
        // region try/interrupt
        Try<String> reply = Try.to(() -> queue.take());
        // reply holds the InterruptedException, and the thread is
        // marked as interrupted again, so callers can still see it.
        // endregion
        assertTrue(reply.getError() instanceof InterruptedException);
        assertTrue(Thread.interrupted(), "the flag is set again (and cleared here)");
    }

    @Test
    void recoversByExceptionType() {
        Cache cache = new Cache();
        String url = "https://example.com/a";
        String mirrorUrl = "https://mirror.example.com/a";
        Http http = u -> {
            if (u.equals(url)) {
                throw new SocketTimeoutException("slow");
            }
            return "from mirror";
        };
        // region try/recover
        Try<String> body = Try.to(() -> http.get(url))
            // only timeouts: try the mirror
            .recover(SocketTimeoutException.class,
                     e -> Try.to(() -> http.get(mirrorUrl)))
            // anything else: fall back to the cache
            .recover(e -> Try.success(cache.lastBody()));
        // endregion
        assertEquals("from mirror", body.getData());

        Http broken = u -> {
            throw new IOException("down");
        };
        Try<String> fallback = Try.to(() -> broken.get(url))
            .recover(SocketTimeoutException.class, e -> Try.to(() -> broken.get(mirrorUrl)))
            .recover(e -> Try.success(cache.lastBody()));
        assertEquals("cached", fallback.getData());
    }

    @Test
    void reactsToSomeFailures() {
        Loader loader = p -> {
            throw new NoSuchFileException(p.toString());
        };
        // region try/react
        Try.to(() -> loader.read(path))
            .onSuccess(config -> log.info("Config loaded"))
            .onFailure(NoSuchFileException.class,
                       e -> log.info("No config yet, using defaults"));
        // endregion
        assertEquals("INFO No config yet, using defaults", log.lines().get(0));
    }

    @Test
    void getsTheValueOutOrAnExceptionOfYourOwn() {
        Loader loader = p -> {
            throw new NoSuchFileException(p.toString());
        };
        ConfigException thrown = assertThrows(ConfigException.class, () -> {
            // region try/value
            Config config = Try.to(() -> loader.read(path))
                .orElseThrow(ConfigException::new);
            // endregion
            assertSame(null, config);
        });
        assertTrue(thrown.getCause() instanceof NoSuchFileException);

        // region try/to-result
        Result<Config, Exception> result = Try.to(() -> loader.read(path))
            .toResult();
        // endregion
        assertTrue(result.getError() instanceof NoSuchFileException);
    }
}
