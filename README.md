# Prime: Routine Tracker

A personal routine tracker for Android and iOS. Check off daily habits, see what you should be doing right now, plan the week ahead, and review your week in charts every weekend.

Built with React Native + Expo (SDK 58) and Expo Router. All data stays on the phone. There's no account, no backend, and it works offline.

## Features

**Today**
- Progress ring for today's habits, plus a streak counter (a day counts toward the streak at 80%+ completion)
- A **Now / Next** card showing the routine block you should be in, with a progress bar
- Habit check-ins with haptics. Completed habits move to the bottom of the list
- Today's schedule: routine blocks and planned items, with earlier blocks collapsed
- On Saturdays and Sundays, a banner links to your weekly review
- Late nights count toward the previous day until 4 AM, so a 1 AM check-in still lands on the right day

**Plan**
- Week strip with dots for days that have planned items
- Day view: your routine and planned items, merged in time order
- Coming week view: everything lined up for the next 7 days
- Plan an item at a set time (with duration and a reminder 10 minutes before) or for anytime that day

**Review**
- Weekly completion ring with a change against last week, perfect days, streak, and plans done
- Day-by-day bar chart
- Insights: your strongest habit and the one to fix first
- Habit × day grid (done / missed / not due)
- Consistency bars per habit
- 6-week trend line
- Weekly reflection: what moved the needle, what drained you, what to cut. Saved per week

**Settings**
- Edit, add, reorder and remove habits (removed habits keep their history)
- Edit the repeating daily schedule (Mon–Fri, Saturday, Sunday)
- Reminders, each with its own time and days (local notifications)
- Toggle whether routine blocks show in Plan
- Reset all data

The defaults come from the weekly routine: 12 habits, a weekday, Saturday and Sunday schedule built around Cubiccode, MMA and Octet, and reminders for the key moments (wake, learning, outreach, deep work, the 11:45 PM hard stop, and the Sunday review).

## Run it on your phone

```bash
npm install
npx expo start
```

Scan the QR code with **Expo Go** (Android) or the Camera app (iOS). Phone and laptop need to be on the same Wi-Fi. If they're not, use `npx expo start --tunnel`.

## Build an installable APK

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

EAS builds in the cloud and gives you a link to download the `.apk`. Notifications are fully reliable in a real build. Expo Go supports local notifications, but a build is the long-term setup.

## Project structure

```
src/
  app/                 Expo Router routes
    (tabs)/            Today, Plan, Review, Settings
    item.tsx           Add / edit a planned item (modal)
    habit.tsx          Add / edit a habit (modal)
    block.tsx          Add / edit a routine block (modal)
    reminder.tsx       Add / edit a reminder (modal)
    habits.tsx         Manage habits
    routine.tsx        Manage the daily schedule
    reminders.tsx      Manage reminders
  components/          UI kit, icons (SVG), charts (react-native-svg), pickers, rows
  lib/
    store.tsx          App state + AsyncStorage persistence + notification sync
    stats.ts           Day / week scoring, streaks, trend
    agenda.ts          Merges routine blocks and plan items, now / next logic
    notifications.ts   Schedules reminders and plan-item alerts
    defaults.ts        Default habits, routine and reminders
    dates.ts           Date helpers (Monday-first weeks, 4 AM day rollover)
    theme.ts           Colors, type scale, spacing
```

## Design

- Dark theme with one lime accent. Each area (Octet, Cubiccode, Learning, Health, Personal, Rest) has its own color
- Plus Jakarta Sans throughout
- Sharp edges: corner radius of 5px or less
- All icons are hand-drawn SVG

## Scripts

```bash
npm run typecheck   # tsc --noEmit
npx expo start      # dev server
```
