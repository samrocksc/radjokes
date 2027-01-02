---
layout: case-study.njk
title: Facilitating rapid growth
order: 2
tags: [caseStudy]
summary: What it takes to grow a team and a codebase fast without letting the seams show.
blocks:
  - label: Overview
    body: >
      A short version of the story: where this started, what I owned, and
      what the result looked like.
  - label: Functional Requirements
    body: >
      What the organisation needed to keep moving: clear ownership, a
      repeatable way to ship, and enough structure that new people could
      contribute from their first week.
  - label: Non-Functional Requirements
    body: >
      Speed of onboarding, delivery cadence and morale. Growth should not
      trade away quality or the team's ability to say no.
  - label: The Solution
    body: |
      An event-based order status and survey pipeline: timed warehouse queries feeding a Kubernetes cron job, an event bus carrying order status events, and listener pods fanning out to a cache, a relational database, a notification service and a survey platform, with the goal of retiring the costly timed-query path for direct streams.

      ![Event based order status and survey pipeline architecture](/assets/images/case-studies/order-survey-pipeline.svg)
  - label: Findings
    body: >
      Notes from this work are being written up. Check back soon.
---
