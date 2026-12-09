package org.zeplinko.site.samples.support;

import java.util.ArrayList;
import java.util.List;

/**
 * A stand-in for an SLF4J-style logger that records what the samples log, so tests can assert on it.
 */
public final class RecordingLog {

    private final List<String> lines = new ArrayList<>();

    public void info(String format, Object... args) {
        lines.add("INFO " + format(format, args));
    }

    public void warn(String message) {
        lines.add("WARN " + message);
    }

    public void warn(String message, Throwable error) {
        lines.add("WARN " + message + ": " + error.getClass().getSimpleName());
    }

    public List<String> lines() {
        return lines;
    }

    // Replaces each "{}" with the next argument, as SLF4J does.
    private static String format(String format, Object... args) {
        StringBuilder out = new StringBuilder();
        int from = 0;
        for (Object arg : args) {
            int at = format.indexOf("{}", from);
            if (at < 0) {
                break;
            }
            out.append(format, from, at).append(arg);
            from = at + 2;
        }
        return out.append(format.substring(from)).toString();
    }
}
