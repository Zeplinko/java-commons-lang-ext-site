---
title: Installation
description: Add Commons Lang Ext to a Maven or Gradle build. It runs on Java 8 and later.
section: Getting started
order: 2
---

Commons Lang Ext is published to Maven Central as `{{groupId}}:{{artifactId}}`. The latest release is {{version}}.

<!-- install-card -->

## Requirements

- **Java 8 or later.** The library is compiled for Java 8, and its build and this site's examples run on Java 8.
- **One dependency.** It brings in `jakarta.annotation:jakarta.annotation-api` 2.1.1, for the `@Nonnull` annotations in its signatures. Nothing else is needed at runtime.

## Javadoc and sources

Every release on Maven Central comes with a sources jar and a Javadoc jar, so your IDE can show the documentation and the code as you type. The same Javadoc, for every release, is the [API reference](/api) on this site.

## Older releases

Every release since 1.0.0 is on Maven Central. The [changelog](/docs/changelog) lists what each one added, and the API reference has a version switcher that shows each release's API.
