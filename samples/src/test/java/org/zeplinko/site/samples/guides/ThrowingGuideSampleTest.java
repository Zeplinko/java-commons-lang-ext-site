package org.zeplinko.site.samples.guides;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.io.IOException;
import java.io.StringReader;
import java.io.BufferedReader;
import java.nio.file.NoSuchFileException;
import java.nio.file.Path;
import java.nio.file.Paths;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.core.Empty;
import org.zeplinko.commons.lang.ext.core.Try;
import org.zeplinko.commons.lang.ext.util.function.ThrowingFunction;
import org.zeplinko.commons.lang.ext.util.function.ThrowingSupplier;

/** Docs, Throwing interfaces guide. */
class ThrowingGuideSampleTest {

    interface Files {
        String read(Path path) throws IOException;
    }

    @Test
    void holdsALambdaThatThrowsACheckedException() throws Exception {
        Files files = p -> {
            if (p.toString().equals("missing.txt")) {
                throw new NoSuchFileException(p.toString());
            }
            return "contents of " + p;
        };
        // region throwing/lambda
        ThrowingFunction<Path, String> read = files::read;
        String text = read.apply(Paths.get("notes.txt"));
        // endregion
        assertEquals("contents of notes.txt", text);
        assertThrows(NoSuchFileException.class, () -> read.apply(Paths.get("missing.txt")));
    }

    @Test
    void plugsIntoTry() {
        String source = "line one";
        // region throwing/with-try
        ThrowingSupplier<BufferedReader> open =
            () -> new BufferedReader(new StringReader(source));

        Try<Empty> printed = Try.consumeResource(open,
            reader -> System.out.println(reader.readLine()));
        // endregion
        assertTrue(printed.isSuccess());
    }
}
