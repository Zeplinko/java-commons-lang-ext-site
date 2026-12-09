---
title: Try
description: Run code that may throw, keep the exception as a value, and recover from it next to the call that failed.
section: Core types
order: 2
api: core/Try
---

{@api Try} runs code that may throw and holds either its result or the exception. It keeps error handling next to the call that can fail, without nested `try`/`catch` blocks.

## Creating a Try

{@api Try#to} runs code that returns a value; {@api Try#run} runs code that doesn't, and holds {@api Empty} when it succeeds.

<!-- sample: try/create -->

For a resource that must be closed, {@api Try#withResources(ThrowingSupplier, ThrowingFunction)} works like `try`-with-resources, as an expression.

<!-- sample: try/with-resources -->

<!-- api-table: Try#to Try#run Try#withResources Try#consumeResource Try#success Try#failure -->

:::note
If the code is interrupted, Try marks the thread as interrupted again before it returns the failure, so code further up still sees the interruption.
:::

<!-- sample: try/interrupt -->

## Recovering from failures

{@api Try#recover(Function)} replaces any failure with another Try. To recover from some exceptions only, name the exception type or pass a predicate. A success passes through unchanged.

<!-- sample: try/recover -->

<!-- api-table: Try#recover Try#otherwise -->

## Reacting to the outcome

{@api Try#onSuccess} and the {@api Try#onFailure(Consumer)} family run code for one outcome and return the same Try. Like `recover`, `onFailure` can be limited to some exception types.

<!-- sample: try/react -->

<!-- api-table: Try#onSuccess Try#onFailure Try#onHandle -->

## Getting the value out

{@api Try#orElseThrow()} rethrows the original exception, whatever its type. To keep your own method's `throws` clause narrow, turn the failure into an exception you choose with {@api Try#orElseThrow(Function)}.

<!-- sample: try/value -->

To hand the outcome to code that works with {@api Result}, convert it.

<!-- sample: try/to-result -->

<!-- api-table: Try#isSuccess Try#isFailure Try#getData Try#getError Try#orElse Try#orElseGet Try#orElseThrow Try#toOptional Try#toResult -->

## Transforming

<!-- api-table: Try#map Try#flatMap Try#compose Try#transform -->
