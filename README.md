# Task Decision Matrix (TDM)

TDM is a local Nuxt task-management app that helps you decide what to work on by bringing each task’s current state together with the history behind it: dated progress notes, recorded work sessions, priority changes, and feedback about what to do next. The matrix makes those signals easier to compare, while the history lets you see how a task got there.

TDM is decision support, not a scheduler or automatic task ranker. It does not choose or schedule tasks for you, assign them an automatic ranking, or tell you what to work on in any other way; it simply supports your decision through information and organization of statistics. It also does not sync with external task services, so your tasks and their history stay within the app’s local data.

## Features

- **Tasks and stages:** Keep track of tasks and their current stage.
- **Priority:** Record high-priority requests from stakeholders so they are visible when reviewing tasks.
- **Progress history:** Add dated notes about what changed or what you learned. Write them like Git commit messages: brief, specific summaries that help you and anyone reviewing the task follow its story over time.
- **Work sessions:** Record focused time on a task. Switch tasks to close one session and start another, or stop the timer when you pause for a break or finish working. Progress notes are encouraged at the end of each session while your progress is still fresh in your mind, but you can add them separately from timing.
- **Feedback:** Mark when you have clear direction for the next step. Without that clarity, it is harder to make useful progress; tracking when direction was last confirmed can help reveal tasks that may need attention. Feedback is marked by you—TDM does not infer it from notes.
- **Task matrix:** Review task name, priority, stage, average speed, and recorded work since the latest feedback. Sorting and filters help you figure out which task you should work on next without directly telling you.
- **Import and export:** Import and export task data, progress notes, feedback, and work sessions as JSON for local backup or inspection.

## Task history

A task’s history is the story of the work: what changed, when time was spent on it, when its stage or priority changed, and when the last feedback was. Brief, dated progress notes make that story easier to follow; work sessions and other events add context. Together, these records help explain the signals shown in the task matrix and let you check whether they reflect the work that actually happened.

The task history also makes it easier to brief stakeholders on the task's progress. Task history has a dedicated section that you can review in-depth.

## Metrics

- **Time since feedback** is the total work time recorded after the latest feedback event—not the time elapsed on a clock.
- **Average speed** summarizes recorded work across an observation period, which is the span of time included in the calculation (currently somewhere around a month). It is based on the work sessions and elapsed time in that period, so the task history should make the value understandable and checkable. It describes recorded attention, not task completion; TDM does not show completion percentages or estimate how close a task is to being finished.

## Data and scope

TDM is designed for local use with task data that can be inspected as JSON. It does not connect to external task services or synchronize changes with them; use JSON import and export to move or back up data.

The app helps organize tasks and review their history, but it leaves scheduling and prioritization decisions to you. It does not automatically rank or schedule tasks.

## Getting started

Install the dependencies and start the Nuxt development server:

```sh
npm install
npm run dev
```

Open the local URL printed in the terminal. To create a production build, run:

```sh
npm run build
```

## Project structure

```text
components/       Reusable app, clocking, task, and history UI
composables/      Task state and work-timer behavior
pages/index.vue   Page-level component wiring
types/task.ts     Task and record types
utils/            Task metrics and browser storage helpers
tests/            Unit tests for task metrics
```
