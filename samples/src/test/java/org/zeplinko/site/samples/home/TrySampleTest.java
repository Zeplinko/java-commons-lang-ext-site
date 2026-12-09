package org.zeplinko.site.samples.home;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertSame;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.nio.file.AccessDeniedException;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.core.Try;
import org.zeplinko.site.samples.support.RecordingLog;

/** Home: the "Try" tab of the example panel. */
class TrySampleTest {

    static final class Config {
        static final Config DEFAULT = new Config();
    }

    interface Loader {
        Config read(Path path) throws IOException;
    }

    private final RecordingLog log = new RecordingLog();
    private final Path path = Paths.get("app.conf");
    private Config started;

    private void start(Config config) {
        started = config;
    }

    private void run(Loader loader) {
        // region home/try
        // Run code that may throw, and keep the failure as a value
        Try<Config> config = Try.to(() -> loader.read(path))
            .recover(NoSuchFileException.class,
                     e -> Try.success(Config.DEFAULT))
            .onFailure(e -> log.warn("Config not loaded", e));

        if (config.isSuccess()) {
            start(config.getData());
        }
        // endregion
    }

    @Test
    void startsWithTheLoadedConfig() {
        Config loaded = new Config();
        run(p -> loaded);
        assertSame(loaded, started);
        assertTrue(log.lines().isEmpty());
    }

    @Test
    void aMissingFileRecoversToTheDefaultWithoutAWarning() {
        run(p -> {
            throw new NoSuchFileException(p.toString());
        });
        assertSame(Config.DEFAULT, started);
        assertTrue(log.lines().isEmpty());
    }

    @Test
    void anyOtherFailureIsLoggedAndNothingStarts() {
        run(p -> {
            throw new AccessDeniedException(p.toString());
        });
        assertNull(started);
        assertEquals("WARN Config not loaded: AccessDeniedException", log.lines().get(0));
    }
}
