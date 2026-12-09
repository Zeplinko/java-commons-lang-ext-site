---
title: Result
description: Return a value or a typed error from a method, and let the caller handle both without exceptions or null.
section: Core types
order: 1
api: core/Result
---

{@api Result} holds either data or an error, and you choose the error's type. Use it for failures the caller is expected to handle, such as invalid input or a missing record, where an exception would be too heavy and `null` would say too little.

## Creating a Result

Return {@api Result#success} with the data, or {@api Result#failure} with the error.

<!-- sample: result/create -->

<!-- api-table: Result#success Result#failure -->

## Chaining steps

{@api Result#map(Function)} transforms the data, and {@api Result#flatMap} runs the next step that can itself fail. Both pass an error through untouched, so the first failure is the one the caller sees.

<!-- sample: result/chain -->

<!-- api-table: Result#map(Function) Result#flatMap Result#compose Result#transform -->

## Recovering from an error

{@api Result#recover} replaces an error with another Result, and {@api Result#otherwise(Function)} replaces it with data.

<!-- sample: result/recover -->

<!-- api-table: Result#recover Result#otherwise(Function) -->

## Reacting to the outcome

The `on…` methods run code for one outcome and return the same Result, so the chain carries on.

<!-- sample: result/react -->

<!-- api-table: Result#onSuccess Result#onFailure Result#onResult -->

## Getting the value out

<!-- sample: result/value -->

<!-- api-table: Result#isSuccess Result#isFailure Result#getData Result#getError Result#orElse Result#orElseGet Result#orElseThrow Result#toOptional -->

## Older names

Earlier releases used other names for some of these methods. They still work, but are deprecated; [Upgrading to 1.3](/docs/upgrading-to-1-3) lists the replacements.

<!-- api-table: Result#ok Result#error Result#map(U) Result#otherwise(D) Result#handle Result#handleResult Result#handleSuccess Result#handleFailure -->
