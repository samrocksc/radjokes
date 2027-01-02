---
layout: case-study.njk
title: Scaling Post-Meal surveys from 6 restaurants to 10 languages across 16 countries
order: 1
tags: [caseStudy]
summary: Taking a small post-meal survey from six restaurants to 10 languages across 16 countries without rewriting the whole system.
blocks:
  - label: Overview
    body: |
      At a global food-delivery marketplace I moved a post-meal survey out of an inherited HTML form and email relay and into the company's systems. The target was 15+ countries and 10+ languages, with every response tied to an order, restaurant and region.

      Working with my PM on systems and engineering, we lifted feedback from 0.04% of orders to almost 3%: hundreds of surveys per day.
  - label: Functional Requirements
    body: |
      - Move the survey off the inherited form and into company systems.
      - Support 15+ countries and 10+ languages with a stable ID per question.
      - Tie each survey to the order, items, restaurant and region.
      - Use the parent platform's event stream as the delivery source of truth.
      - One survey per order, deduped on the unique order ID.
      - Webhook on completion; public API for sanitized order data (meal and items).
      - NPS first, then drill into the ordered item with the problem, not free text only.
      - Push survey links across apps and regions.

      Out of scope: replacing the survey platform, regional marketing calendars, and the final BI layer.
  - label: Non-Functional Requirements
    body: |
      - Process millions of orders per hour.
      - Add locales without changing the survey logic.
      - Exactly one survey per order, enforced in the database.
      - Callbacks are retry-safe and return sanitized data only.
      - Every answer joins back to order, restaurant and problem.
  - label: The Solution
    body: |
      Trigger: I tied the system into the parent platform's event stream for delivered orders, replacing the form-and-email path.

      Survey platform: every question carried a stable ID we could map back across languages. I kept two data stores: temporary order data (items and order ID) and a record keyed by the unique order ID to block duplicate submissions.

      I built the webhook for survey completions and the public API the survey platform calls for sanitized meal and item data.

      Survey design was a collaboration with my PM and the wider team: NPS first (promoter, neutral, detractor), then a drill-down on the ordered item with the problem. Free text vents; structured answers improve the product.

      Delivery ran through the push notification platform with marketing teams across markets. After launch I worked with the data team on the handoff to BI.
  - label: Findings
    body: |
      Processing millions of orders per hour, collecting hundreds of surveys per day, and moving response from 0.04% of orders to almost 3%.

      The shared-kitchen model meant the same brand could operate in several markets. Clean order and region data surfaced local problems: packaging complaints in one market, a missing finger-food item in another. Those fed back into operations and supplier reviews.

      I learned to anchor everything on the order ID, design questions for usable answers, and coordinate across product, marketing and data.
---
