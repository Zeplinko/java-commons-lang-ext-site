package org.zeplinko.site.samples.guides;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertSame;

import java.util.Arrays;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.zeplinko.commons.lang.ext.core.Container;
import org.zeplinko.commons.lang.ext.core.Empty;
import org.zeplinko.commons.lang.ext.core.MutableContainer;
import org.zeplinko.commons.lang.ext.core.Try;

/** Docs, Container and Empty guide. */
class ContainerGuideSampleTest {

    @Test
    void holdsOneValue() {
        // region container/of
        Container<String> status = Container.of("ready");
        String value = status.getValue();
        // endregion
        assertEquals("ready", value);
    }

    @Test
    void updatesAValueFromALambda() {
        List<Integer> amounts = Arrays.asList(5, 10, 20);
        // region container/mutable
        MutableContainer<Integer> total = MutableContainer.of(0);
        amounts.forEach(amount -> total.setValue(total.getValue() + amount));
        // endregion
        assertEquals(35, total.getValue());
    }

    @Test
    void standsForNothing() {
        StringBuilder cache = new StringBuilder("old");
        // region container/empty
        Try<Empty> cleared = Try.run(() -> cache.setLength(0));
        boolean nothing = cleared.getData() == Empty.getInstance();
        // endregion
        assertSame(Empty.getInstance(), cleared.getData());
        assertEquals(true, nothing);
        assertEquals("", cache.toString());
    }
}
