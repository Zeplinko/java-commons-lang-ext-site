---
title: Throwing interfaces
description: Functional interfaces whose lambdas may throw checked exceptions, and where they plug into Try.
section: Utilities
order: 4
api: util.function/ThrowingFunction
---

The functional interfaces in `java.util.function` don't allow checked exceptions, so a lambda that calls I/O code has to catch them itself. These six interfaces have the same shapes, and their single method may throw.

<!-- api-table: ThrowingFunction#apply ThrowingBiFunction#apply ThrowingSupplier#get ThrowingConsumer#accept ThrowingBiConsumer#accept ThrowingRunnable#run -->

## Holding a lambda that throws

<!-- sample: throwing/lambda -->

## With Try

Several {@api Try} methods take them, so the code you pass can throw and the exception ends up in the Try: {@api Try#run}, {@api Try#withResources(ThrowingSupplier, ThrowingFunction)} and {@api Try#consumeResource}.

<!-- sample: throwing/with-try -->
