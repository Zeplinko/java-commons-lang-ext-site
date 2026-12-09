package org.zeplinko.site.samples.guides;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.util.function.Scope;

/** Docs, Scope guide. */
class ScopeGuideSampleTest {

    static final class Report {
        String title;
        final List<String> lines = new ArrayList<>();
    }

    @Test
    void mutatesAndReturnsTheSameObject() {
        // region scope/mutate
        Report report = Scope.mutate(new Report(), r -> {
            r.title = "Weekly";
            r.lines.add("All green");
        });
        // endregion
        assertEquals("Weekly", report.title);
        assertEquals(Arrays.asList("All green"), report.lines);
    }

    @Test
    void transformsAValue() {
        String csv = "a,b,c";
        // region scope/transform
        int columns = Scope.transform(csv, text -> text.split(",").length);
        // endregion
        assertEquals(3, columns);
    }

    @Test
    void runsABlockAsAnExpression() {
        int hour = 14;
        // region scope/execute
        String greeting = Scope.execute(() -> {
            if (hour < 12) {
                return "Good morning";
            }
            return hour < 18 ? "Good afternoon" : "Good evening";
        });
        // endregion
        assertEquals("Good afternoon", greeting);
    }
}
