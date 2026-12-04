Source:  https://www.youtube.com/watch?v=O6P86uwfdR0&t=532s




Inside component folder we have components for each of the hook
and they have separate Readme.md file

## List of React hooks

### State hooks

- **1. useState**
  Importance in daily life: ⭐⭐⭐⭐⭐ Very high. Needed in almost every component, even in a basic project.
  Adds a state variable to a component and returns `[value, setValue]`.
  Calling the setter re-renders the component with the new value.
  Use the functional form `setX(prev => ...)` when the next state depends on the previous one.
- **2. useReducer**
  Importance in daily life: ⭐⭐⭐ Medium. Used when state gets complex; many apps use `useState` instead.
  Manages complex state with a `reducer(state, action)` function and `dispatch(action)`.
  Useful when state has several sub-values or the next state depends on named actions.
  Keeps update logic in one place and is easy to test.

### Context hooks

- **3. useContext**
  Importance in daily life: ⭐⭐⭐⭐ High. Common for theme, auth and shared data, and used by many libraries.
  Reads the value of a Context created with `createContext`, without prop drilling.
  The component re-renders whenever the nearest Provider's value changes.
  Common for theme, auth user, language and similar app-wide data.

### Ref hooks

- **4. useRef**
  Importance in daily life: ⭐⭐⭐⭐ High. Used often for DOM access (focus, scroll) and values that must not re-render.
  Returns a mutable `{ current }` object that persists across renders.
  Changing it does not cause a re-render.
  Used for DOM access (focus, scroll), previous values, timers and render counts.
- **5. useImperativeHandle**
  Importance in daily life: ⭐ Low. Rarely needed, mostly in reusable component libraries.
  Customizes the instance value a parent gets through a `ref` on a child component.
  Lets the child expose only selected methods, such as `focus()` or `reset()`.
  Use it sparingly, as props are usually the better choice.

### Effect hooks

- **6. useEffect**
  Importance in daily life: ⭐⭐⭐⭐⭐ Very high. Needed for data fetching, subscriptions and timers, even in basic projects.
  Runs side effects after render, such as data fetching, subscriptions and timers.
  The dependency array controls when it re-runs, and `[]` means once after mount.
  Return a cleanup function to undo the effect before the next run or on unmount.
- **7. useLayoutEffect**
  Importance in daily life: ⭐ Low. Only for layout measurement or fixing flicker.
  Same as `useEffect`, but it fires synchronously after DOM updates and before paint.
  Use it to measure layout or adjust the DOM without a visible flicker.
  It blocks painting, so prefer `useEffect` unless you need this.
- **8. useInsertionEffect**
  Importance in daily life: ⭐ Very low. Meant for CSS-in-JS library authors, not app code.
  Fires before React makes DOM changes, so it can inject styles early.
  It is meant for CSS-in-JS library authors, for example styled-components.
  It is rarely needed in application code.
- **9. useEffectEvent** (React 19.2)
  Importance in daily life: ⭐⭐ Low to medium. New in 19.2 and useful for tidy effects, still not widely used.
  Wraps logic that runs from an effect but should always read the latest props and state.
  The wrapped function is not a dependency, so it does not re-trigger the effect.
  Call it only from inside effects.

### Performance hooks

- **10. useMemo**
  Importance in daily life: ⭐⭐⭐ Medium. Used for real performance problems, not by default.
  Caches the result of an expensive calculation between renders.
  It recalculates only when a value in the dependency array changes.
  Also keeps object or array references stable for `React.memo` children and effect dependencies.
- **11. useCallback**
  Importance in daily life: ⭐⭐⭐ Medium. Used with `React.memo` children and effect dependencies.
  Caches a function definition between renders so its reference stays the same.
  It recalculates only when a value in the dependency array changes.
  Most useful with `React.memo` children or when the function is an effect dependency.
- **12. useTransition**
  Importance in daily life: ⭐⭐ Low to medium. Helpful for heavy updates, such as large lists or search.
  Marks a state update as non-urgent so the UI stays responsive.
  Returns `[isPending, startTransition]` to wrap the slow update and show a pending state.
  Good for heavy list filtering or tab switches.
- **13. useDeferredValue**
  Importance in daily life: ⭐⭐ Low to medium. Handy for smooth typing with expensive renders.
  Returns a lagging copy of a value that updates after urgent work is done.
  Keeps typing smooth while an expensive child renders using the deferred value.
  In React 19 it also accepts an initial value.

### Other hooks

- **14. useId**
  Importance in daily life: ⭐⭐⭐ Medium. Regularly used for form labels and accessibility.
  Generates a stable unique ID that matches between server and client renders.
  Use it for linking `label` and `input` via `htmlFor` and `id`, or for ARIA attributes.
  Do not use it to generate list keys.
- **15. useDebugValue**
  Importance in daily life: ⭐ Very low. Only for debugging custom hooks in DevTools.
  Adds a label for a custom hook in React DevTools.
  Helps when inspecting what a custom hook returns.
  It has no effect on app behavior.
- **16. useSyncExternalStore**
  Importance in daily life: ⭐ Low. Used mostly inside state libraries, rarely written directly.
  Subscribes a component to an external store, such as Redux or browser APIs.
  Takes `subscribe`, `getSnapshot` and an optional server snapshot.
  Mainly used by state libraries, and it avoids tearing in concurrent rendering.

### React 19 hooks

- **17. use**
  Importance in daily life: ⭐⭐⭐ Medium and growing. Used with Suspense and Server Components.
  Reads a Promise or a Context while rendering.
  With a Promise it suspends until resolved, so it works with `Suspense` and error boundaries.
  Unlike other hooks it can be called inside conditions and loops.
- **18. useActionState**
  Importance in daily life: ⭐⭐⭐ Medium and growing. Useful for form handling in React 19.
  Tracks the state of an async action, such as a form submit.
  Returns `[state, formAction, isPending]` and calls your action with the previous state and form data.
  Useful for showing validation errors and pending UI.
- **19. useFormStatus**
  Importance in daily life: ⭐⭐ Low to medium. Useful in design-system buttons and form components.
  Reads the status of the parent `<form>`, such as `pending` and `data`.
  Must be called in a component rendered inside the form, for example a submit button.
  Avoids passing the pending flag down through props.
- **20. useOptimistic**
  Importance in daily life: ⭐⭐ Low to medium. Useful for instant-feeling UIs, such as likes and comments.
  Shows a temporary, optimistic value while an async request is in progress.
  Returns `[optimisticValue, addOptimistic]`.
  When the request finishes, React switches back to the real state.

### Custom hooks

- **21. useSomething**
  Importance in daily life: ⭐⭐⭐⭐ High. Used in every real project to reuse logic (`useLocalStorage`, `useFetch`).
  Any function whose name starts with `use` and that calls other hooks.
  Lets you reuse stateful logic across components, such as `useLocalStorage` or `usePrevious`.
  Each component that calls it gets its own independent state.

## Hooks and their notes

| # | Hook | Notes | What it covers |
|---|---|---|---|
| 1 | useState | [1_use-state/Readme.md](src/components/1_use-state/Readme.md) | Lazy initialization, functional updater, object state |
| 2 | useMemo | [2_use-Memo/Readme.md](src/components/2_use-Memo/Readme.md) | Caching slow calculations, referential equality |
| 3 | useRef | [3_useRef/Readme.md](src/components/3_useRef/Readme.md) | DOM access, previous state value, render count |
| 4 | useReducer | [4_useReducer/Readme.md](src/components/4_useReducer/Readme.md) | Reducer, actions and payload, counter and todo apps |
| 5 | useCallback | [5_useCallback/Readme.md](src/components/5_useCallback/Readme.md) | Stable function references, effect dependencies, React.memo child |
| 6 | Custom hooks | [6_customHooks/Readme.md](src/components/6_customHooks/Readme.md) | Creating a hook, `useLocalStorage`, `usePrevious` |
