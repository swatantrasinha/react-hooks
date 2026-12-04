# useMemo

`useMemo` caches the result of a calculation between renders. React re-runs the calculation only when one of the values in the dependency array changes.

```jsx
const result = useMemo(() => calculate(a, b), [a, b]);
```

Files in this folder:

| File | Purpose |
|---|---|
| `Demo_UseMemo_Problem.jsx` | Shows the problem without `useMemo` |
| `Demo_UseMemo_Solution.jsx` | Fixes the slow function with `useMemo` |
| `Demo_UseMemo_ExploreFurther.jsx` | Referential equality and object dependencies |

---

# 1. Problem without useMemo

File: `Demo_UseMemo_Problem.jsx` (import it in `App.jsx` or open it from the nav links)

```jsx
const doubleNumber = slowFunction(number);
```

- When you change the number in the textbox, there is a delay. That is expected, because `slowFunction` runs a loop of 1 billion iterations.
- When you click "Change Theme", there is also a delay. This is the surprising part. The theme has nothing to do with `slowFunction`, yet it is still slow.

Why does this happen?

- Clicking the button calls `setDark`, which changes state.
- When state changes, React re-renders the whole component, which means the component function runs again from top to bottom.
- `slowFunction(number)` is in the component body, so it runs again on every render, even when `number` has not changed.

---

# 2. Solution with useMemo

File: `Demo_UseMemo_Solution.jsx`

```jsx
const doubleNumber = useMemo(() => slowFunction(number), [number]);
```

- React stores the result of `slowFunction(number)`.
- On the next render it compares `number` with the previous value. If it is the same, React returns the cached result and skips the function call.
- The theme change is now instant, because `number` has not changed and `slowFunction` is skipped.

Note: typing in the number textbox is still slow. `number` really changed, so the result has to be calculated again. `useMemo` only avoids repeating work for the same inputs.

---

# 3. Explore further: referential equality

File: `Demo_UseMemo_ExploreFurther.jsx`

## 3.1 What is referential equality?

In JavaScript, primitives (string, number, boolean) are compared by value. Objects and arrays are compared by reference.

```js
'black' === 'black'        // true
{ a: 1 } === { a: 1 }      // false, two different objects in memory
[1, 2] === [1, 2]          // false

const x = { a: 1 };
x === x                    // true, same reference
```

Two objects with the same content are not equal, because they have different references.

## 3.2 How it shows up in React

In our component, `themeStyles` is an object created in the component body, so a new object is created on every render:

```jsx
const themeStyles = {
  backgroundColor: dark ? 'black' : 'white',
  color: dark ? 'white' : 'black'
};

useEffect(() => {
  console.log('useEffect for themeStyles ');
}, [themeStyles]);
```

- We expect the log to print only when the theme changes.
- It also prints when we type in the textbox, because every render creates a new `themeStyles` object. React compares the old and new object by reference, sees a difference, and runs the effect.

The same thing happens for arrays and functions declared inside the component.

## 3.3 Ways to solve it

The demo file has all three options. Keep only one active at a time.

### Option A: the problem

The object is used directly as the dependency. The effect runs on every render.

```jsx
useEffect(() => { ... }, [themeStyles]);
```

### Option B: depend on a primitive value

Use a primitive property of the object as the dependency. Strings are compared by value, so the effect only runs when the color really changes.

```jsx
useEffect(() => {
  console.log('useEffect for themeStyles ');
}, [themeStyles.color]);
```

- No `useMemo` is needed.
- `themeStyles` itself is still a new object on every render. Only the effect is protected.
- Another simple option is to depend on `dark` directly, since `color` is derived from it.

### Option C: memoize the object with useMemo

```jsx
const themeStyles = useMemo(() => ({
  backgroundColor: dark ? 'black' : 'white',
  color: dark ? 'white' : 'black'
}), [dark]);

useEffect(() => {
  console.log('useEffect for themeStyles ');
}, [themeStyles]);
```

`themeStyles` keeps the same reference until `dark` changes. The whole object is safe to use as a dependency.

## 3.4 Which one to choose?

| Situation | Use |
|---|---|
| Effect needs only one or two primitive values from the object | Option B, depend on the primitives |
| Effect or other code uses the whole object | Option C, `useMemo` |
| Object or array is passed as a prop to a child wrapped in `React.memo` | Option C, a new reference each render would break the memoization |
| The object is expensive to build | Option C |

Option B is an alternative to `useMemo` for the effect dependency case. It is not a general replacement for `useMemo`.

---

# 4. Things to remember

- `useMemo` is a performance optimization. Your code must still work correctly without it. React may discard cached values in some situations.
- Do not use it for cheap calculations. Memoizing has its own cost (storing the value and comparing dependencies).
- Use it when:
  - a calculation is really slow, like `slowFunction`
  - you need a stable reference for an object or array used as a dependency or passed to a memoized child
- Put every reactive value used inside the callback in the dependency array. The `react-hooks/exhaustive-deps` lint rule helps with this.
- `slowFunction` is declared inside the component in the demos. In a real project, move such helpers outside the component so they are not recreated on every render and do not need to be listed as dependencies.
- `parseInt(e.target.value)` returns `NaN` when the textbox is cleared. The demo then displays `NaN`.

---

# Quick summary

| Problem | Fix |
|---|---|
| Slow calculation runs on every render, even when its inputs did not change | `useMemo(() => calc(x), [x])` |
| Object or array dependency changes on every render (referential equality) | Depend on a primitive value, or wrap the object in `useMemo` |
