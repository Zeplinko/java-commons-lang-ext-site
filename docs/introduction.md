---
title: Introduction
description: What Commons Lang Ext is, the types it adds to Java 8 and later, and where to start.
section: Getting started
order: 1
---

Zeplinko Commons Lang Ext is a small library of types that make success, failure and absence explicit in Java method signatures. It runs on Java 8 and later, and the only thing it brings along is one jar of annotations ([Installation](/docs/installation) has the details).

## The types at a glance

| Type                                     | Reach for it when                                                                             |
| ---------------------------------------- | --------------------------------------------------------------------------------------------- |
| {@api Result}                            | A method returns a value or a typed error, and the caller must handle both.                   |
| {@api Try}                               | Code may throw, and you want the exception as a value instead of a `try`/`catch` block.       |
| {@api Either}                            | A value is one of two kinds, and neither of them is an error.                                 |
| {@api Nullable}                          | A value may be absent, and you want `Optional`-style chaining on Java 8.                      |
| {@api Container} and {@api Empty}        | You need a holder for one value, or a value that stands for "nothing".                        |
| {@api Retryable}                         | An operation should be retried with backoff, and you want to know why it stopped.             |
| {@api Scope}                             | You want {@api Scope#mutate}, {@api Scope#transform} and {@api Scope#execute} as expressions. |
| {@api UUID64}                            | You want UUIDs as short, URL-safe strings.                                                    |
| {@api ThrowingFunction} and its siblings | A lambda needs to throw a checked exception.                                                  |

## What Preview means

Some types and methods carry a Preview badge. They are annotated {@api Preview} in the Javadoc, which says they may change or be removed in a future release without a deprecation cycle. Use them where you can update your code as the library evolves, and tell us how they work for you.

## Where to go next

- [Installation](/docs/installation): add the dependency to Maven or Gradle.
- [Quick start](/docs/quick-start): one working example for each core type.
- [API reference](/api): every type and method, from the Javadoc of each release.
