package org.zeplinko.site.samples.home;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;

import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.core.Try;
import org.zeplinko.site.samples.support.RecordingLog;

/**
 * Home: "Less ceremony, same behaviour". Both versions run against the same loaders, and the test
 * checks they end with the same config and log the same lines.
 */
class ComparisonSampleTest {

    static final class Config {
        static final Config DEFAULT = new Config();
    }

    interface Loader {
        Config read(Path path) throws IOException;
    }

    private final Path path = Paths.get("app.conf");

    private Config plainJava(Loader loader, RecordingLog log) {
        // region home/plain-java
        Config config;
        try {
            config = loader.read(path);
        } catch (Exception e) {
            log.warn("Config not loaded", e);
            config = Config.DEFAULT;
        }
        // endregion
        return config;
    }

    private Config withTry(Loader loader, RecordingLog log) {
        // region home/with-try
        Config config = Try.to(() -> loader.read(path))
            .onFailure(e -> log.warn("Config not loaded", e))
            .orElse(Config.DEFAULT);
        // endregion
        return config;
    }

    private void assertSameBehaviour(Loader loader, Config expected) {
        RecordingLog plainLog = new RecordingLog();
        RecordingLog tryLog = new RecordingLog();
        assertSame(expected, plainJava(loader, plainLog));
        assertSame(expected, withTry(loader, tryLog));
        assertEquals(plainLog.lines(), tryLog.lines());
    }

    @Test
    void sameResultWhenTheConfigLoads() {
        Config loaded = new Config();
        assertSameBehaviour(p -> loaded, loaded);
    }

    @Test
    void sameFallbackForACheckedException() {
        assertSameBehaviour(p -> {
            throw new IOException("unreadable");
        }, Config.DEFAULT);
    }

    @Test
    void sameFallbackForAnUncheckedException() {
        assertSameBehaviour(p -> {
            throw new IllegalArgumentException("bad syntax");
        }, Config.DEFAULT);
    }
}
