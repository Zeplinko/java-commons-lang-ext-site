---
title: UUID64
description: Write UUIDs as 22-character, URL-safe strings, and convert to and from java.util.UUID.
section: Utilities
order: 3
api: util/UUID64
---

{@api UUID64} holds the same 128 bits as a `java.util.UUID`, but writes them as 22 URL-safe Base64 characters instead of 36 hexadecimal ones. That makes identifiers shorter in URLs, file names and logs.

## Converting

<!-- sample: uuid64/convert -->

{@api UUID64#fromString} refuses text that isn't a UUID64 written this way.

## New identifiers

<!-- sample: uuid64/random -->

<!-- api-table: UUID64#randomUUID UUID64#fromUUID UUID64#fromString UUID64#toUUID UUID64#toString UUID64#compareTo -->

UUID64 values sort in the same order as the UUIDs they came from.
