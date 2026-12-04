# useCallback Hook

```jsx
const memoizedFn = useCallback(() => { ... }, [dependencies]);
```

`useCallback` caches a function between renders. React returns the same function reference until one of the dependencies changes.

**Why do we need it?** Every time a component renders, the functions declared inside it are created again. The new function does the same work, but it is a new object with a new reference. In JavaScript, functions are compared by reference:

```js
const a = () => {};
const b = () => {};
a === b   // false, same code but different references
```

This is the same referential equality problem we saw with objects in `useMemo`. It matters in two common cases:

| Case | Where the new reference hurts |
|---|---|
| 1. Function used in a `useEffect` dependency array | The effect runs again on every render |
| 2. Function passed as a prop to a child wrapped in `React.memo` | `React.memo` cannot skip the child's re-render |

Files in this folder:

| File | Purpose | Route |
|---|---|---|
| `Demo_Need_For_UseCallback.jsx` | Case 1 problem | `/useCallback/problem` |
| `Demo_Solution_Using_UseCallback.jsx` | Case 1 solution | `/useCallback/solution` |
| `ListOfNumbers.jsx` | Child used in case 1 | |
| `Demo_Need_For_UseCallback_MemoChild.jsx` | Case 2 problem | `/useCallback/memoChildProblem` |
| `Demo_Solution_UseCallback_MemoChild.jsx` | Case 2 solution | `/useCallback/memoChildSolution` |
| `MemoButton.jsx` | `React.memo` child used in case 2 | |

---

# Case 1: function used in an effect's dependency array

## The problem

File: `Demo_Need_For_UseCallback.jsx`

Open the browser console.

- When we click the up/down arrow of the input textbox to change the value, we see in the console: "ListOfNumbers - Updating items". This is expected.
- However, even when we click "Toggle Theme", we also see "ListOfNumbers - Updating items" in the console. This is not expected.

The reason:

- Every time a state changes, `Demo_Need_For_UseCallback` re-renders, and the `getArrayItems` function is created again.
- There is no change in what the function does, but its reference changes.
- `getArrayItems` is passed as a prop to `ListOfNumbers` as `getNumArrayFunc`, and the child has it in the dependency array of its `useEffect`:

```jsx
useEffect(() => {
  console.log('ListOfNumbers - Updating items ');
  setItems(getNumArrayFunc());
}, [getNumArrayFunc])
```

- React sees a "changed" dependency, so the effect runs, and `setItems` gets a new array, which causes one more render of the child.

## The solution

File: `Demo_Solution_Using_UseCallback.jsx`

```jsx
const getArrayItems = useCallback(
  () => {
    console.log('getArrayItems !!!!')
    return [ number, number + 1, number + 2 ]
  }, [number])
```

- The function keeps the same reference until `number` changes.
- When we click "Toggle Theme", "ListOfNumbers - Updating items" is **not** printed. The effect does not run, because its dependency did not change.
- When `number` changes, the dependency array `[number]` makes React create a new function, so the effect runs, which is what we want. The list needs to be updated.

## Notes on case 1

- `console.log('getArrayItems !!!!')` runs when the function is **called** (by the child's effect), not when it is created. It does not tell you the function was recreated.
- In this demo, `ListOfNumbers` is not wrapped in `React.memo`, so it still **re-renders** every time the parent does, even in the solution. Only its effect is skipped. To stop the child re-rendering, see case 2.
- The demo is intentionally simple. In real code the child could just receive `number` and compute the three numbers during render. Copying data into state with an effect is something React recommends avoiding when the value can be derived. The function-prop pattern is still a good way to see why `useCallback` exists, and it appears in real code, for example a function that fetches data and is used inside an effect.

---

# Case 2: function passed to a React.memo child

`React.memo` wraps a component so that it re-renders only when its props change. Props are compared by reference, so a function prop that is new on every render defeats it.

## The problem

Files: `Demo_Need_For_UseCallback_MemoChild.jsx` and `MemoButton.jsx`

```jsx
// MemoButton.jsx
const MemoButton = ({ onClick, label }) => {
  console.log(`MemoButton "${label}" rendered`);
  return <button onClick={onClick}>{label}</button>;
}
export default memo(MemoButton);
```

```jsx
// Parent
const increment = () => setCount(prevCount => prevCount + 1)   // new function on every render

<MemoButton onClick={increment} label="Add" />
<button onClick={() => setDark(prevDark => !prevDark)}> Toggle Theme</button>
```

Open the console and click "Toggle Theme":

- The parent re-renders and creates a new `increment`.
- `MemoButton`'s `onClick` prop is a different function, so `React.memo` cannot skip it.
- `MemoButton "Add" rendered` is printed, although nothing about the button changed.

## The solution

File: `Demo_Solution_UseCallback_MemoChild.jsx`

```jsx
const increment = useCallback(() => setCount(prevCount => prevCount + 1), [])
```

- `increment` keeps the same reference on every render.
- Clicking "Toggle Theme" now prints nothing from `MemoButton`. `React.memo` sees unchanged props and skips the child.
- Clicking "Add" updates the count in the parent, but `MemoButton` still does not re-render, because its props did not change.

Why is `[]` safe here? The updater form `prevCount => prevCount + 1` does not read `count` from the render. The function never uses a value that can become stale, so it does not need any dependency. If we had written `setCount(count + 1)`, `count` would have to be in the dependency array, and the function would be recreated whenever `count` changed.

## useCallback and React.memo need each other

| Combination | Child re-renders when the theme changes? |
|---|---|
| Plain function, no `React.memo` | Yes |
| Plain function, with `React.memo` | Yes (the prop is new every time) |
| `useCallback`, no `React.memo` | Yes (the parent re-render drags the child along) |
| `useCallback` with `React.memo` | No |

- `React.memo` alone does nothing if you pass an unstable function.
- `useCallback` alone does nothing for the child's re-render if the child is not memoized.
- You need both to skip the re-render.

---

# useCallback vs useMemo

Note: `useMemo` takes the **return value** of the function, but `useCallback` takes the **complete function**.

```jsx
const getArrayItems = useCallback(
  () => { return [ number, number + 1, number + 2 ] }
  , [number])
```

If we replace `useCallback` with `useMemo`:

```jsx
const getArrayItems = useMemo(
  () => { return [ number, number + 1, number + 2 ] }
  , [number])
```

then `getArrayItems` is the **return value** of the function, i.e. the array with 3 numbers, and not the function itself.

So `useCallback(fn, deps)` is the same as `useMemo(() => fn, deps)`.

| Hook | Caches | Returns |
|---|---|---|
| `useMemo(() => compute(), deps)` | The result of calling the function | A value (number, object, array...) |
| `useCallback(fn, deps)` | The function itself | A function |

---

# Things to remember

- **`useCallback` is not free.** React has to store the function and compare the dependencies on every render. Do not wrap every function in it. Use it when a stable reference actually matters:
  - the function is a dependency of `useEffect`, `useMemo` or another `useCallback`
  - the function is passed to a child wrapped in `React.memo`
  - the function is passed through context, and many consumers depend on it
- **List all the values the function uses** in the dependency array. If you forget one, the function keeps using an old value (a stale closure). The `react-hooks/exhaustive-deps` lint rule helps with this.
- **Prefer the updater form** (`setX(prev => ...)`) inside memoized functions. It removes the need to list the state as a dependency, which keeps the function stable.
- **`parseInt(e.target.value)` returns `NaN`** when the textbox is cleared. The demo then shows `NaN` three times, as in the `useMemo` demo.

---

# Quick summary

| Problem | Fix |
|---|---|
| A function is a `useEffect` dependency and the effect runs on every render | `useCallback(fn, [deps])` |
| A `React.memo` child re-renders because of a function prop | `useCallback` for the function, `React.memo` for the child |
| Need to cache a calculated value, not a function | `useMemo` |
