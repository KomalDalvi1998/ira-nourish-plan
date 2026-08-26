# Ira: Your Feeding Companion

Build a polished, responsive web application called “Ira”.

I am providing 10 reference images from my Figma design for the first build.

IMPORTANT:

These images are the PRIMARY visual source of truth for the application's design.

Study them carefully and recreate the same visual language, layout hierarchy, navigation, spacing, cards, typography, colours, buttons, chips, icons and overall feeling.

Do NOT turn this into a generic AI dashboard.

Do NOT redesign it using your own template.

Do NOT make it look like a typical SaaS/admin dashboard.

The remaining screens will be added later, so create the application architecture in a way that allows them to be added without redesigning the existing system.

==================================================

PRODUCT

==================================================

Ira is a personalized baby-solids meal planning and feeding companion for parents.

The core idea:

The parent enters their baby's information once.

Ira remembers it.

The parent tells Ira what foods they have available at home.

Ira uses:

- baby's age

- feeding stage

- foods introduced

- allergies/reactions

- likes/dislikes

- previous meals

- meal feedback

- pantry

- preferences

to help automatically plan meals and make feeding easier.

The goal is to reduce the parent's daily mental workload.

The parent should NOT have to manually plan every meal.

The product experience should feel like:

ENTER ONCE

↓

IRA REMEMBERS

↓

IRA PLANS

↓

PARENT FEEDS

↓

PARENT GIVES QUICK FEEDBACK

↓

IRA ADAPTS

==================================================

BRAND

==================================================

Name: Ira

The name Ira is inspired by the Sanskrit word Irā, traditionally associated with earth, nourishment, food and wisdom.

Brand personality:

- nurturing

- warm

- intelligent

- calm

- trustworthy

- natural

- personal

- gentle

Ira should NOT look like a robot.

Ira should NOT look like a small child.

Use the organic/natural Ira visual identity shown in the supplied designs.

==================================================

DESIGN

==================================================

Use the supplied reference images as the primary visual reference.

Visual direction:

- soft sage green

- subtle blush pink

- subtle blue/lavender accents

- warm off-white

- white cards

- soft borders

- subtle shadows

- rounded corners

- generous whitespace

- calm

- premium

- friendly

- modern

- not bright

- not dark

Typography:

Roboto or the closest available equivalent.

Keep the design consistent across every page.

Do not introduce unnecessary gradients, excessive colours or decorative elements.

==================================================

LAYOUT

==================================================

This is primarily a desktop web application.

Recreate the desktop layout shown in the reference images first.

Make it responsive for tablet and mobile afterwards.

Use a persistent left sidebar.

Navigation:

Home

Today's Plan

Tomorrow's Plan

Food Library

Log Meal

Tracking

Grocery & Pantry

Reminders

Daily Tips

---

Profile

Settings

Help & Support

Also provide access to:

Ask Ira

The active navigation item must be visually highlighted.

Use a consistent top header with:

- page title

- Ask Ira button

- notification icon

- baby profile selector

==================================================

PAGE 1 — HOME

==================================================

Recreate the Home page from the supplied reference image.

The Home page should immediately answer:

“What has Ira planned for my baby today?”

Include:

- greeting

- baby profile

- today's plan

- breakfast

- lunch

- dinner

- meal cards

- Ira insight

- daily tip

- food variety

- reminders/prep

- recently logged meals

- quick actions

The page should make the parent feel:

“Ira has already done the thinking for me.”

==================================================

PAGE 2 — TODAY'S PLAN

==================================================

Recreate the supplied Today's Plan design.

Include:

- today's meals

- breakfast

- lunch

- dinner

- times

- meal cards

- why Ira selected the meals

- meal variety

- prep reminders

- Ira's note

- ability to open Meal Details

- ability to change a meal

- ability to ask Ira

Avoid unsupported precise medical nutrition percentages.

==================================================

PAGE 3 — MEAL DETAILS

==================================================

Recreate the supplied Meal Details design.

Include:

- meal image

- meal name

- meal time

- age suitability

- ingredients

- preparation

- texture

- benefits

- nutrition information

- serving guidance

- precautions

- alternatives/swaps

- log meal

- Ira's personalized explanation

Use qualitative nutrition information unless verified data is available.

==================================================

PAGE 4 — LOG MEAL

==================================================

Recreate the supplied Log Meal design.

Allow the parent to record:

- food/meal

- approximate quantity

- liked it

- okay

- didn't like it

- reaction

- notes

- optional photo

The important part:

Meal logging should provide information that Ira can use for future recommendations.

For example:

If the parent logs:

“Baby didn't like sweet potato.”

That information should be stored and become available to the personalization system.

==================================================

PAGE 5 — TOMORROW'S PLAN

==================================================

Recreate the supplied Tomorrow's Plan design.

Include:

- tomorrow's meals

- why Ira selected them

- pantry ingredients being used

- meal variety

- Ira's observations

- prep reminders

- ability to modify a meal

- regenerate/change plan through Ira

==================================================

PAGE 6 — FOOD LIBRARY

==================================================

Recreate the supplied Food Library design.

Include:

- search

- categories

- age suitability

- featured foods

- all foods

- recently viewed

- food cards

- Ira observations

- Ask Ira

The default food filtering should automatically consider the baby's age.

==================================================

PAGE 7 — FOOD DETAILS

==================================================

Recreate the supplied Food Details design.

Include:

- food

- age suitability

- benefits

- nutrition

- how to serve

- texture

- preparation

- storage

- precautions

- food combinations

- baby's history with this food

- Ira's personalized observation

==================================================

PAGE 8 — TRACKING

==================================================

Recreate the supplied Tracking design.

Focus specifically on feeding.

Include:

- meals logged

- foods introduced

- foods liked

- foods disliked

- food variety

- qualitative nutrition overview

- trends

- Ira observations

Do NOT turn this into a medical growth/development tracker.

==================================================

PAGE 9 — GROCERY & PANTRY

==================================================

This is one of the most important AI features.

Recreate the supplied Grocery & Pantry design.

The parent should be able to tell Ira what they currently have at home.

Make the primary action extremely simple:

“Tell Ira everything you currently have at home.”

Example input:

“Rice 2 kg, moong dal 1 kg, carrots, bananas, ragi flour, almonds and green peas.”

Ira should organize the information automatically.

Categories:

- Staples & Grains

- Pulses & Dals

- Vegetables

- Fruits

- Dairy

- Nuts & Seeds

- Other

Include:

- pantry overview

- low stock

- expiring soon

- shopping list

- pantry insights

Core relationship:

PANTRY

↓

IRA

↓

MEAL PLAN

==================================================

PAGE 10 — ASK IRA

==================================================

Recreate the supplied Ask Ira design.

This is the main AI interaction.

Ira should have access to relevant baby information from the user's profile.

Include quick questions such as:

“What can my baby eat today?”

“What can I make with what I have?”

“My baby didn't like this meal. What can I try?”

“Is this food suitable for my baby's stage?”

“How can I serve this food?”

“Give me another meal option.”

The conversation must feel like a warm personal assistant.

It should NOT look like a generic ChatGPT clone.

==================================================

AI ARCHITECTURE

==================================================

Design the application so it can eventually support several cooperating AI capabilities.

MEAL PLANNER

Uses:

- age

- feeding stage

- introduced foods

- reactions

- preferences

- recent meals

- pantry

NUTRITION REVIEWER

Reviews meal plans for reasonable variety and nutritional coverage.

FOOD SAFETY REVIEWER

Checks age suitability, allergens and food-safety considerations.

PERSONALIZATION

Learns from:

- meal logs

- likes

- dislikes

- reactions

- repeated foods

- introduced foods

PANTRY PLANNER

Uses available ingredients when creating plans.

PREP/REMINDER PLANNER

Creates preparation reminders based on upcoming meals.

GROCERY PLANNER

Identifies ingredients that may be needed.

IMPORTANT:

Do NOT fake AI functionality with random hard-coded responses.

For the first build, create clean mock/demo AI services with a clear architecture so they can later be connected to real AI APIs.

The UI should already behave as if these systems exist using realistic demo data.

==================================================

DATA

==================================================

Structure the application so these entities can eventually be persisted:

Users

Baby Profiles

Baby Preferences

Foods

Food Categories

Food Introductions

Allergies/Reactions

Meals

Meal Plans

Meal Logs

Meal Feedback

Pantry Items

Shopping List

Reminders

Daily Tips

AI Conversations

AI Insights

Do not build the UI entirely around scattered hard-coded values.

Create reusable data structures/services.

Prepare the architecture for Supabase/PostgreSQL later.

==================================================

DEMO USER

==================================================

Use a realistic demo baby profile.

Demo baby:

Name: Anvi

However, do NOT hard-code the application specifically for Anvi.

The product must support another parent creating their own baby profile.

==================================================

FUNCTIONALITY FOR THIS FIRST BUILD

==================================================

Make these functional:

- sidebar navigation

- page navigation

- active navigation state

- meal cards

- meal detail navigation

- food detail navigation

- meal logging

- meal feedback

- pantry item entry

- pantry categorization

- shopping list interaction

- profile data access

- Ask Ira interface

- quick questions

- responsive layout

- realistic demo data

==================================================

SAFETY

==================================================

This application relates to infant feeding.

Do not invent medical claims.

Do not present unsupported exact nutritional requirements.

Do not present AI-generated information as medical advice.

The application should include an appropriate disclaimer that Ira provides informational guidance and is not a substitute for a pediatrician.

Do not independently recommend medications or supplements.

==================================================

IMPORTANT PRODUCT PRINCIPLE

==================================================

The parent should do as little repetitive data entry as possible.

For example:

Parent says:

“We don't have carrots.”

Ira should be able to use the pantry information and adjust future meal suggestions.

Parent logs:

“Baby didn't like sweet potato.”

Ira should remember that for future planning.

Parent enters:

“Rice, moong dal, banana, carrots, ragi flour and almonds.”

Ira should organize these items and use them when planning meals.

The product should feel like Ira is quietly taking care of the planning work.

==================================================

IMPLEMENTATION PRIORITY

==================================================

Priority 1:

Match the supplied Figma designs.

Priority 2:

Make the 10 supplied screens feel like one coherent application.

Priority 3:

Make navigation and core interactions functional.

Priority 4:

Create reusable components.

Priority 5:

Create a clean data/service architecture that can later connect to Supabase and real AI agents.

Do not spend the first build implementing every advanced AI agent completely.

First create a beautiful, coherent and functional MVP foundation.

==================================================

FINAL QUALITY BAR

==================================================

This should look like a real AI product that could eventually become a startup.

It should NOT look like:

- a generic SaaS dashboard

- a template

- a chatbot wrapper

- disconnected AI-generated pages

- a collection of unrelated screens

The final experience should communicate:

“Ira remembers my baby, understands what we have at home, learns from our experience, and quietly takes the daily meal-planning burden off my shoulders.”

Use the 10 supplied images throughout the build as the visual source of truth.

Do not create the remaining five screens yet unless needed for navigation placeholders.

We will provide those designs in the next stage.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/20747bd8-da2b-47fd-9333-c175dd01d9a7).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
