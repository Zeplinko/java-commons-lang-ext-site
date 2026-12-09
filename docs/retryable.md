---
title: Retryable
description: Retry a task on the failures and results you choose, wait between attempts, and find out why it stopped.
section: Utilities
order: 1
api: util.resilience/Retryable
---

{@api Retryable} runs a task, retries it when it fails in a way you said is worth retrying or returns a result you said isn't good enough, waits between attempts, and reports how it ended.

## Building a retry

Start from {@api Retryable#of}, say when to retry, set the limits, then {@api Retryable#call}. This example polls a job until it has finished.

<!-- sample: retryable/poll -->

<!-- api-table: Retryable#of Retryable#retryUntilResult Retryable#retryOnFailure Retryable#maxRetries Retryable#baseDelay Retryable#backoff Retryable#call -->

:::note
A Retryable on its own accepts any result, retries no exception and allows no retries, so it makes exactly one attempt. Set {@api Retryable#maxRetries} and at least one of the two predicates.
:::

<!-- sample: retryable/defaults -->

## Retrying on exceptions

{@api Retryable#retryOnFailure} decides which exceptions are worth another attempt. Others end the retry straight away. Both predicates also get a context with the attempt number.

<!-- sample: home/retryable -->

## Waiting between attempts

{@api Retryable#baseDelay} sets the starting delay, and the backoff strategy turns it into the wait before each retry.

<!-- api-table: Retryable.Backoff#FIXED Retryable.Backoff#LINEAR Retryable.Backoff#EXPONENTIAL -->

For anything else, write a {@api Retryable.BackoffStrategy}.

<!-- sample: retryable/custom-backoff -->

## Finding out why it stopped

{@api Retryable#call} returns a {@api Retryable.Outcome}, which says how many attempts there were and why it stopped.

<!-- sample: retryable/reason -->

<!-- api-table: Retryable.Outcome.TerminationReason#SUCCEEDED Retryable.Outcome.TerminationReason#RETRIES_EXHAUSTED_INVALID_RESULT Retryable.Outcome.TerminationReason#RETRIES_EXHAUSTED_RETRYABLE_EXCEPTION Retryable.Outcome.TerminationReason#ABORTED_NON_RETRYABLE_EXCEPTION Retryable.Outcome.TerminationReason#ABORTED_SKIP_RETRY_EXCEPTION Retryable.Outcome.TerminationReason#INTERRUPTED -->

To hand the outcome to code that works with {@api Result}, convert it.

<!-- sample: retryable/to-result -->

<!-- api-table: Retryable.Outcome#getAttempts Retryable.Outcome#getReason Retryable.Outcome#getInvalidData Retryable.Outcome#toResult -->
