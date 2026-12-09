package org.zeplinko.site.samples.guides;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.net.URI;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.ArrayList;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.core.Either;

/** Docs, Either guide. */
class EitherGuideSampleTest {

    private final List<String> done = new ArrayList<>();

    private void download(URI uri) {
        done.add("download " + uri);
    }

    private void copy(Path file) {
        done.add("copy " + file);
    }

    private Either<Path, URI> source(String text) {
        // region either/create
        Either<Path, URI> source = text.startsWith("https://")
            ? Either.right(URI.create(text))
            : Either.left(Paths.get(text));
        // endregion
        return source;
    }

    @Test
    void createsAndReadsEitherSide() {
        for (String text : new String[] {"https://example.com/data.csv", "data.csv"}) {
            Either<Path, URI> source = source(text);
            // region either/read
            if (source.isRight()) {
                download(source.getRight());
            } else {
                copy(source.getLeft());
            }
            // endregion
        }
        assertEquals("download https://example.com/data.csv", done.get(0));
        assertEquals("copy data.csv", done.get(1));
    }

    @Test
    void theOtherSidesGetterGivesNull() {
        Either<Path, URI> remote = source("https://example.com/data.csv");
        assertTrue(remote.isRight());
        assertNull(remote.getLeft());
    }

    @Test
    void mapsBothSidesAndSwaps() {
        Either<Path, URI> source = source("https://example.com/data.csv");
        // region either/map
        Either<String, String> shown = source.map(Path::toString, URI::getHost);
        Either<URI, Path> swapped = source.swap();
        // endregion
        assertEquals("example.com", shown.getRight());
        assertTrue(swapped.isLeft());
    }
}
