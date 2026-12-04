# useRef hook

```jsx
const myRef = useRef(initialValue);   // returns { current: initialValue }
```

`useRef` returns a plain object with a `current` property. React keeps the same object between renders.

**Key idea**

- When state changes, the component re-renders.
- When `ref.current` changes, the component does NOT re-render.

So a ref is a box to store a value that should survive re-renders, without causing one.

| | `useState` | `useRef` |
|---|---|---|
| Survives re-renders | Yes | Yes |
| Changing it re-renders the component | Yes | No |
| How to update | `setX(newValue)` | `ref.current = newValue` |
| Use for | Values shown on screen | DOM access, values that are not displayed, values remembered between renders |

The folder has three use cases:

| Use | File |
|---|---|
| 1. Access a DOM element | `01-accessing-element/FocusOnButtonClick.jsx` |
| 2. Store the previous state value | `02-store-prevState-value/StorePrevState.jsx` |
| 3. Count how many times a component renders | `03-calculate-render-count/CalculateRenderCount.jsx` |

---

# Use 1: Access a DOM element (focus on button click)

File: `01-accessing-element/FocusOnButtonClick.jsx`

```jsx
const inputRef = useRef(null);

const clickHandler = () => {
  inputRef.current.focus();
};

<input ref={inputRef} ... />
<button onClick={clickHandler}>Focus</button>
```

- Pass the ref to the `ref` attribute of an element. After the component mounts, React sets `inputRef.current` to the real DOM node.
- `inputRef.current.focus()` then calls the browser's `focus()` method on that input.
- Before mount, `current` is `null`, so use the ref in event handlers or effects, not during render.
- This is how you call DOM methods like `focus()`, `scrollIntoView()`, or read sizes, without using `document.getElementById`.

---

# Use 2: Store the previous state value

File: `02-store-prevState-value/StorePrevState.jsx`

```jsx
const [username, setUsername] = useState('');
const prevUserName = useRef('');

useEffect(() => {
  prevUserName.current = username;
}, [username]);

// JSX
<h3>My name is : {username}, earlier it was : {prevUserName.current}</h3>
```

## How it works

Say you type "a" and then "b":

1. You type "b", and `setUsername('ab')` triggers a render.
2. During that render, `prevUserName.current` still holds `'a'`, because the effect has not run yet. The screen shows "My name is: ab, earlier it was: a".
3. React commits to the screen, then the effect runs and sets `prevUserName.current = 'ab'`.
4. Changing a ref does not re-render, so the screen keeps showing "earlier it was: a" until the next render.

The trick is the order: render first (reads the old ref value), effect after (updates the ref).

## Why not useState for the previous value?

If the effect called `setPrevUserName(username)`, it would trigger another render. The display would then show previous equal to current, which is useless, and each change would cost an extra render. A ref avoids both problems.

## Things to remember

- **The dependency array matters.** With `[username]`, the ref updates only when `username` changes. If an unrelated state change re-renders the component, "earlier" still shows the previous different value. Without the array, the effect runs after every render, so an unrelated re-render would make "earlier" equal "current".
- **Reading `ref.current` during render** is discouraged by the React docs, because React does not track it. Reading it for this "previous value" pattern is common and works. Never write to a ref during render. Do the write in an effect or an event handler.
- `useRef` always returns an object, so `prevUserName?.current` does not need the `?.`.
- Console logs show the order clearly: the logs in the component body print first (render), then the logs inside `useEffect` (after render).

## Reusable version

This is a good fit for a custom hook:

```jsx
const usePrevious = (value) => {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
};
```

---

# Use 3: Count how many times a component renders

File: `03-calculate-render-count/CalculateRenderCount.jsx`

We want to show how many times a component rendered. There is an input textbox that stores the name in state.

## Wrong approach: counting with useState

```jsx
const CalculateRenderCount = () => {
  const [username, setUsername] = useState('');
  const [renderCount, setRenderCount] = useState(0);

  useEffect(() => {
    setRenderCount(prevRenderCount => prevRenderCount + 1);
  });

  return (
    <>
      <div>
        <label htmlFor='user-name'>Username</label>
        <input
          type='text'
          id='user-name'
          value={username}
          onChange={(event) => setUsername(event.target.value)} />
      </div>
      <div>Component rendered {renderCount} times</div>
    </>
  );
};
```

This causes an infinite loop:

1. The effect has no dependency array, so it runs after every render.
2. The effect calls `setRenderCount`, which changes state and triggers a render.
3. The render runs the effect again, which calls `setRenderCount` again, and so on.

So we cannot use state to count renders.

## Right approach: counting with useRef

```jsx
const [username, setUsername] = useState('');
const renderCount = useRef(0);

useEffect(() => {
  renderCount.current = renderCount.current + 1;
}, [username]);

<div>This component is rendered {renderCount.current} many times</div>
```

- Updating `renderCount.current` does not trigger a render, so there is no loop.
- The ref keeps its value between renders.

## Limitations of the current demo

- **The number on screen is one behind.** The JSX reads `renderCount.current` during the render, and the effect increments it after the render. Nothing re-renders after the increment, so the screen shows the value from before. On first load it shows 0, after the first keystroke it shows 1, and so on. The real count is always one higher than what is displayed.
- **It counts changes to `username`, not renders.** The effect has `[username]` as a dependency. That is the same thing in this demo, since typing is the only thing that re-renders it. If another state or a parent caused a re-render, the count would miss it. To count every render, remove the dependency array.
- In development with `<React.StrictMode>`, React runs effects twice on mount, so the count would be off. This project does not currently use `StrictMode`.

---

# Quick summary

| Need | Use |
|---|---|
| Call a DOM method (focus, scroll, measure) | `ref` on the element, `ref.current.method()` |
| Remember a value across renders without re-rendering | `useRef` |
| Show the previous value of state | Ref updated in `useEffect` |
| Count renders | Ref incremented in `useEffect`, never `setState` in an effect without deps |
| Value that must appear on screen and update it | `useState`, not `useRef` |
