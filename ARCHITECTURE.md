# Attendance App Architecture

## Stack

- React Native
- Expo
- Redux Toolkit
- React Redux
- TypeScript
- Zod
- React Navigation
- AsyncStorage
- Axios / Fetch API

---

# Goal

The application is designed around:

- scalable Redux architecture
- feature-based structure
- offline-first attendance flow
- typed validation using Zod
- predictable global state

This architecture is suitable for:

- portfolio projects
- production-ready MVPs
- multi-event attendance systems

---

# Core Features

## Authentication
- login
- logout
- token persistence
- role management

## Events
- list events
- event details
- create/update events
- attendee count

## Attendance
- attendee check-in
- QR/manual attendance
- offline queue
- sync pending records

## Settings
- theme
- preferences
- app config

---

# Project Structure

```txt
src/
│
├── app/
│   ├── store.ts
│   ├── hooks.ts
│   └── rootReducer.ts
│
├── features/
│   │
│   ├── auth/
│   │   ├── api/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── schemas/
│   │   ├── authSlice.ts
│   │   ├── authSelectors.ts
│   │   ├── authThunks.ts
│   │   └── types.ts
│   │
│   ├── events/
│   │   ├── api/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── screens/
│   │   ├── schemas/
│   │   ├── store/
│   │   │   ├── eventsSlice.ts
│   │   │   └── eventsThunks.ts
│   │   ├── utils/
│   │   ├── eventsSelectors.ts
│   │   └── types.ts
│   │
│   ├── attendance/
│   │   ├── api/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── schemas/
│   │   ├── attendanceSlice.ts
│   │   ├── attendanceSelectors.ts
│   │   ├── attendanceThunks.ts
│   │   └── types.ts
│   │
│   └── settings/
│
├── navigation/
│   ├── RootNavigator.tsx
│   └── types.ts
│
├── services/
│   ├── apiClient.ts
│   ├── storage.ts
│   ├── logger.ts
│   └── network.ts
│
├── shared/
│   ├── components/
│   ├── hooks/
│   ├── constants/
│   ├── utils/
│   └── types/
│
└── App.tsx

---

# Architectural Principles

## 1. Feature-Based Architecture

Each feature owns:

- screens
- components
- feature hooks
- redux slice
- thunks
- validation schemas
- API calls
- feature utilities

This prevents massive shared folders.

As a feature grows, keep the screen layer thin and move reusable UI, helpers, and derived data into adjacent files inside the same feature.

Example:

`features/events/`

contains everything related to events.

### Practical Screen Decomposition

Large feature screens should be split once they start combining layout, state, helpers, and visualization in one file. A common React Native feature layout is:

```txt
features/dashboard/
├── components/
│   ├── DashboardScreen.tsx
│   ├── EventCard.tsx
│   ├── EventCarousel.tsx
│   ├── AttendanceChart.tsx
│   └── AttendeeCarousel.tsx
├── styles/
│   ├── dashboard.styles.ts
│   ├── eventCard.styles.ts
│   └── chart.styles.ts
├── hooks/
│   └── useDashboardData.ts
├── utils/
│   └── dashboardHelpers.ts
├── dashboardSelectors.ts
├── dashboardSlice.ts
└── dashboardThunks.ts
```

For a production-scale feature-first app, the screen should usually act as orchestration only:

- read state through selectors
- dispatch thunks
- pass derived props into child components
- avoid housing chart rendering, long helper functions, and large reusable JSX blocks in the screen itself

### Feature Folder Responsibilities

Feature folders should separate orchestration, presentation, state, and pure logic:

```txt
features/events/
├── api/
│   ├── createEvent.ts
│   └── getEvents.ts
├── components/
│   ├── CreateEventModal.tsx
│   ├── ConfirmCreateEventModal.tsx
│   ├── EventDateTimePicker.tsx
│   ├── EventCard.tsx
│   ├── EventFilters.tsx
│   └── EventSearch.tsx
├── hooks/
│   └── useFilteredEvents.ts
├── screens/
│   └── EventsScreen.tsx
├── schemas/
│   └── event.schema.ts
├── store/
│   ├── eventsSlice.ts
│   └── eventsThunks.ts
├── utils/
│   ├── eventDate.ts
│   └── eventFilters.ts
├── eventsSelectors.ts
└── types.ts
```

### Screen Composition Rule

Screens should be thin orchestration layers. They may:

- read Redux state through selectors
- dispatch feature thunks
- hold screen-local UI state
- compose feature components
- pass callbacks and derived props

Screens should not become "god components". Move these out as screens grow:

- reusable JSX blocks → `components/`
- modal, confirmation, picker, or form subflows → `components/`
- pure date/filter helpers → `utils/`
- memoized filtering/search derivations → `hooks/`
- network calls → `api/`
- server/cache state transitions → `store/`

Avoid putting direct Supabase calls, large presentational components, or complex filtering logic inside screen files.

### Component Extraction Rule

Extract local JSX blocks into separate components when they are:

- reused by more than one screen or section
- visually complex
- likely to be iterated on independently
- responsible for a specific concern like a carousel, chart, card, or modal

Good candidates for extraction in a dashboard-like screen include:

- `QuickActionCard`
- `AvatarBadge`
- `SectionHeader`
- `StatusPill`
- `EventCard`
- `EventCarousel`
- `AttendanceChart`
- `AttendeeCarousel`

Keep component-scoped styles beside the component when the styling is specific to that component. Use a separate `*.styles.ts` file when the component becomes large enough that the style object itself becomes difficult to scan.

## Redux Architecture

### Store Structure

```ts
export interface RootState {
  auth: AuthState;
  events: EventsState;
  attendance: AttendanceState;
  settings: SettingsState;
}
```

### Redux Toolkit

Use Redux Toolkit for:

- slices
- async thunks
- immutable updates
- middleware support

Avoid classic Redux boilerplate.

### Derived State Rule

Prefer memoized selectors for data that is derived from store state and reused by screens or components.

Examples of derived selectors:

- featured event for the dashboard hero
- most recent events for a carousel
- attendee rate chart data
- recent attendees list

This keeps components focused on presentation and avoids recalculating the same transformations on every render.

### Store Setup

`store.ts`

```ts
import { configureStore } from "@reduxjs/toolkit";

import authReducer from "../features/auth/authSlice";
import eventsReducer from "../features/events/eventsSlice";
import attendanceReducer from "../features/attendance/attendanceSlice";

export const store = configureStore({
  reducer: {
    auth: authReducer,
    events: eventsReducer,
    attendance: attendanceReducer,
  },
});
```

### Typed Hooks

`hooks.ts`

```ts
import { TypedUseSelectorHook, useDispatch, useSelector } from "react-redux";
import type { RootState, AppDispatch } from "./store";

export const useAppDispatch = () => useDispatch<AppDispatch>();

export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

### Redux Slice Example

`eventsSlice.ts`

```ts
import { createSlice } from "@reduxjs/toolkit";

interface EventsState {
  items: Event[];
  loading: boolean;
  error: string | null;
}

const initialState: EventsState = {
  items: [],
  loading: false,
  error: null,
};

const eventsSlice = createSlice({
  name: "events",
  initialState,
  reducers: {
    setEvents(state, action) {
      state.items = action.payload;
    },
  },
});

export const { setEvents } = eventsSlice.actions;

export default eventsSlice.reducer;
```

### Async Flow

#### Thunks

Use async thunks for:

- API requests
- syncing attendance
- login requests
- retry mechanisms

Example:

```ts
export const fetchEvents = createAsyncThunk(
  "events/fetchEvents",
  async () => {
    const response = await api.get("/events");
    return response.data;
  }
);
```

## Zod Validation Architecture

### Purpose

Zod is responsible for:

- API response validation
- form validation
- runtime type safety
- request payload validation

### Folder Convention

`schemas/`

Each feature owns its own schemas.

Example:

`features/events/schemas/`

### Example Schema

`event.schema.ts`

```ts
import { z } from "zod";

export const EventSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  description: z.string().optional(),
  date: z.string(),
});

export type Event = z.infer<typeof EventSchema>;
```

### API Validation Pattern

Always validate server responses.

```ts
const parsed = EventSchema.array().safeParse(response.data);

if (!parsed.success) {
  throw new Error("Invalid API response");
}

return parsed.data;
```

## Offline-First Architecture

### Why

Attendance systems may operate:

- with unstable internet
- inside venues
- during network outages

### Offline Queue

Pending attendance actions are stored locally.

```ts
attendanceQueue: [
  {
    attendeeId,
    eventId,
    timestamp,
    synced: false,
  },
];
```

### Sync Strategy

When internet reconnects:

- read pending queue
- send batched requests
- mark successful sync
- retry failed items

### Persistence Layer

#### AsyncStorage

Persist:

- auth token
- user session
- offline attendance queue
- app settings

Do NOT persist:

- temporary loading states
- server cache errors

## Navigation Architecture

### Stack Separation

- Auth Stack
- Main App Stack
- Admin Stack

### Example

```tsx
return isAuthenticated ? <MainNavigator /> : <AuthNavigator />;
```

## API Layer

`services/apiClient.ts`

Centralized API configuration:

```ts
import axios from "axios";

export const api = axios.create({
  baseURL: ENV.API_URL,
});
```

### Recommended API Pattern

Feature APIs:

`features/events/api/`

Example:

```ts
export async function getEvents() {}
export async function createEvent() {}
```

Avoid direct API calls inside screens.

When the app model differs from the database model, keep that translation in the feature API layer. For example, events expose `date` to the UI, while the Supabase `activities` table stores the same value as `activity_date`. If a table is protected by user-scoped RLS, the feature API should also attach the authenticated owner field required by the policy, such as `user_id`.

Current Supabase-backed app forms should align to these tables:

- `activities`: `user_id`, `title`, `description`, `location`, `activity_date`, `status`, `closed_at`
- `attendees`: `user_id`, `full_name`, `email`, `phone`, `type`, `qrcode`, `birthdate`, `address`
- `activity_attendees`: `activity_id`, `attendee_id`, `checked_in`, `checked_in_at`

Screens should use app-friendly names (`activityId`, `fullName`, `checkedIn`) and let schemas/API modules translate to database column names (`activity_id`, `full_name`, `checked_in`).

Attendee records are the reusable master list. Creating an attendee from the Attendees screen should only insert or reuse an `attendees` row and should not require an activity selection.

Event participation and attendance state belong to `activity_attendees`. Adding an attendee inside an event should reuse the master `attendees.id`, create or update the matching `activity_attendees` row, and set `checked_in_at` when `checked_in` becomes `true`.

The `attendees.checked_in` and `attendees.checked_in_at` columns may exist for backward compatibility, but event screens should not use them as the source of truth. A master attendee can join many activities, so event-specific attendance must always be read from `activity_attendees`.

Manual event lookup should query/filter the master attendee list only after the user types. Matching attendees may be multi-selected and attached to the current activity through `activity_attendees`; already attached attendees should be disabled in the picker.

QR check-in should resolve the scanned code against `attendees.qrcode`, then write the event-specific check-in to `activity_attendees`. Do not block the same master attendee from joining another activity.

## Supabase Integration (Redux + Feature API)

Use Supabase through a layered flow:

UI → Redux Dispatch → Thunk → Feature API → Supabase Client → Zod Validation → Redux Store → UI Update

### Recommended Structure Additions

```txt
src/
├── core/
│   ├── config/
│   │   └── supabase.ts
│   └── types/
│       └── database.ts
│
└── features/
    ├── auth/
    │   ├── api/
    │   │   └── login.ts
    │   └── store/
    │       ├── authSlice.ts
    │       └── authThunks.ts
    │
    └── events/
        ├── api/
        │   ├── getEvents.ts
        │   └── createEvent.ts
        └── store/
            ├── eventsSlice.ts
            └── eventsThunks.ts
```

### Infrastructure Layer

`core/config/supabase.ts`

```ts
import { createClient } from "@supabase/supabase-js";
import { Database } from "../types/database";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
```

Rules:

- no feature/business logic
- no Redux knowledge
- no UI coupling

### Feature API Layer

`features/events/api/getEvents.ts`

```ts
import { supabase } from "@/core/config/supabase";
import { EventSchema } from "../schemas/event.schema";

export async function getEvents() {
  const { data, error } = await supabase.from("activities").select("*").order("activity_date", { ascending: true });

  if (error) throw error;

  return EventSchema.array().parse(data);
}
```

`features/events/api/createEvent.ts`

```ts
import { supabase } from "@/core/config/supabase";
import { EventSchema, type Event } from "../schemas/event.schema";

export async function createEvent(payload: Omit<Event, "id">) {
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error("You must be signed in to create an event.");

  const activityPayload = {
    title: payload.title,
    description: payload.description ?? null,
    activity_date: payload.date,
    user_id: user.id,
  };

  const { data, error } = await supabase
    .from("activities")
    .insert(activityPayload)
    .select("*")
    .single();

  if (error) throw error;

  return EventSchema.parse(data);
}
```

### Redux Thunk Layer

`features/events/store/eventsThunks.ts`

```ts
import { createAsyncThunk } from "@reduxjs/toolkit";
import { getEvents } from "../api/getEvents";

export const fetchEventsThunk = createAsyncThunk("events/fetchEvents", async () => {
  return await getEvents();
});
```

### Redux Slice Layer

`features/events/store/eventsSlice.ts`

```ts
import { createSlice } from "@reduxjs/toolkit";
import { fetchEventsThunk } from "./eventsThunks";

const initialState = {
  items: [],
  loading: false,
  error: null as string | null,
};

const eventsSlice = createSlice({
  name: "events",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchEventsThunk.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchEventsThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchEventsThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || null;
      });
  },
});

export default eventsSlice.reducer;
```

### UI Rule

Screens dispatch thunks and never call Supabase directly.

```tsx
const dispatch = useAppDispatch();

useEffect(() => {
  dispatch(fetchEventsThunk());
}, []);
```

### Enterprise Benefits

- backend migration without UI/Redux rewrites (Supabase, Firebase, REST, GraphQL, etc.)
- isolated query logic per feature
- better testability and cleaner scaling

### Realtime Pattern (Service/Provider Level)

Initialize subscriptions in a listener service or startup provider, not screens.

```ts
supabase
  .channel("events")
  .on(
    "postgres_changes",
    { event: "*", schema: "public", table: "activities" },
    (payload) => {
      dispatch(eventUpdated(payload));
    }
  );
```

### Selectors

Use selectors to avoid unnecessary rerenders.

```ts
export const selectEvents = (state: RootState) => state.events.items;
```

Selectors should also hold common derived views when they are used in multiple places, especially for feature dashboards, summaries, and charts.

## Performance Considerations

### Recommended

- normalize large collections
- memoized selectors
- lazy screen loading
- pagination
- FlatList optimization

### Feature Screen Scaling

When a screen grows large:

- split reusable UI into feature components
- move helper functions into feature utils
- move repeated style blocks into component-scoped style files
- move expensive derived data into memoized selectors or hooks
- keep the screen file readable as an orchestration layer

## Error Handling

Centralize error formatting.

Example:

```ts
{
  message: string;
  code?: string;
}
```

Avoid raw server errors directly in UI.

## Security

### Recommended

- secure token storage
- token expiration handling
- role validation
- protected routes

## Testing Strategy

### Unit Testing

- reducers
- selectors
- utility functions
- Zod schemas

This is especially important after extracting dashboard helpers and selectors, because they become easy to test in isolation.

### Integration Testing

- API flows
- attendance sync

### E2E Testing

- login flow
- event attendance
- offline recovery

## Scalability Goals

This architecture supports:

- multi-event systems
- thousands of attendees
- realtime syncing
- admin dashboards
- analytics
- future web support

## Future Improvements

### Suggested Additions

- RTK Query
- websocket support
- QR scanner
- push notifications
- biometric authentication
- Expo Router
- analytics dashboard

## Summary

This architecture focuses on:

- scalable Redux patterns
- feature isolation
- runtime validation with Zod
- offline-first attendance handling
- maintainable React Native structure

The app is designed to resemble real production architecture
instead of a simple CRUD tutorial project.
