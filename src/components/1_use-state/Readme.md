# useState

Two demo components live in this folder:

1. [Demo1_UseState](#1-demo1_usestate-component): ways to initialize state, and updating state with a functional updater
2. [Demo2_UseState](#2-demo2_usestate-component): object state, spreading previous state, and a common updater mistake

---

# 1. Demo1_UseState component

File: `1_use-state/Demo1_UseState.jsx`

Compare the two initializations of `counter2` in the file:

```jsx
// const [counter2, setCounter2] = useState(calculateCounter2());
   const [counter2, setCounter2] = useState(() => calculateCounter2());
```

## 1.1 When to use which form of useState

The difference is in when the initial value gets computed.

### a. `useState(initialValue)`

Use this when the initial value is a plain value you already have, like a number, string, boolean, array literal, or a prop.

```jsx
const [count, setCount] = useState(0);
const [name, setName] = useState(props.name);
```

### b. `useState(callback())`

This calls the function on every render. React only uses the result on the first render and ignores it after that, but the work is still repeated each time.

```jsx
const [items, setItems] = useState(getExpensiveData());
```

If `getExpensiveData()` is slow, it runs on every re-render for nothing. This form is only fine when the function is cheap. Otherwise, avoid it.

### c. `useState(() => callback())`

This is lazy initialization. You pass a function, and React calls it only once, on the first render. Use it when the initial value is expensive to compute, for example:

- Reading from `localStorage` and parsing JSON
- Filtering or transforming a large array
- Any heavy calculation

```jsx
const [items, setItems] = useState(() => {
  const saved = localStorage.getItem("items");
  return saved ? JSON.parse(saved) : [];
});
```

You can also write `useState(callback)` without the arrow wrapper if `callback` takes no arguments. Pass the function itself, without parentheses.

### Quick rule

| Situation | Use |
|---|---|
| Simple or already available value | `useState(value)` |
| Expensive computation or storage read | `useState(() => compute())` |
| Calling a function directly, `useState(compute())` | Avoid unless it's very cheap |

### Caveat

If you want to store a function as state, you have to wrap it, like `useState(() => myFunction)`. Otherwise React will call it as an initializer.

### Try it yourself

`calculateCounter2` already has a `console.log('inside calculateCouunt')`. Click "Increment Counter2" or "Add Counter" and watch the console.

- With `useState(calculateCounter2())` the log prints on every render.
- With `useState(() => calculateCounter2())` the log prints once.

Note: in development, `<React.StrictMode>` runs initializers twice on purpose to help catch impure code. If you see the log twice on first load, that's why.

## 1.2 Updating state with a functional updater

Both click handlers pass a function to the setter instead of a value:

```jsx
setCounter2(prevCounter2 => prevCounter2 + 1);
```

React calls this function with the latest state and uses the return value as the new state.

Use this form when the new state depends on the previous state. A plain `setCounter2(counter2 + 1)` reads `counter2` from the current render's closure, which can be stale if several updates are batched together.

```jsx
// Only increments by 1, because both calls see the same counter2
setCounter2(counter2 + 1);
setCounter2(counter2 + 1);

// Increments by 2, because each call gets the latest state
setCounter2(prev => prev + 1);
setCounter2(prev => prev + 1);
```

## 1.3 Multiple pieces of state

The component uses two separate `useState` calls:

```jsx
const [counter2, setCounter2] = useState(() => calculateCounter2());
const [countAndTheme, setCountAndTheme] = useState({ count: 100, theme: 'light' });
```

You can call `useState` as many times as you need. Each call keeps its own independent state. Updating one does not touch the other. Group values into one object only when they change together.

## 1.4 Updating object state

`countAndTheme` is an object, so the setter must return a whole new object:

```jsx
setCountAndTheme(prev => {
  return {
    ...prev,
    count: prev.count + 1,
  }
})
```

- `...prev` copies the other fields (here, `theme`) so they aren't lost.
- `count: prev.count + 1` overrides just the field that changes.

Unlike `this.setState` in class components, `useState` does not merge objects for you. It replaces the old state with whatever you pass.

---

# 2. Demo2_UseState component

File: `1_use-state/Demo2_UseState.jsx`

This is a counter with a theme toggle. All state lives in one object:

```jsx
const [data, setData] = useState({ count: 0, theme: 'green' })
```

## 2.1 Always return a full object and spread the previous state

```jsx
const incrementCounter = () => {
  setData(prevState => ({ ...prevState, count: prevState.count + 1 }))
}

const decrementCounter = () => {
  setData(prevState => ({ ...prevState, count: prevState.count - 1 }))
}
```

- `setData` replaces the state, so `...prevState` is needed to keep `theme` when changing `count`, and the other way round.
- Wrapping the returned object in `( )` is needed so the arrow function returns an object literal and not a block body.

## 2.2 Common mistake: the updater function inside the object

Wrong:

```jsx
setData({
  ...data,
  count: (prevCount) => prevCount + 1   // count is now a function
})
```

The `prev => ...` form only works when passed to the setter itself. Placed inside the object, it becomes the value of `count`. Then `data.count` is a function, nothing useful renders in the `<span>`, and the state is corrupted.

Right:

```jsx
setData(prev => ({ ...prev, count: prev.count + 1 }))
```

## 2.3 Use `prev`, not the outer variable, inside the updater

The current `themeHandler`:

```jsx
setData(prevSate => ({ ...prevSate, theme: (data.theme === 'red') ? 'green' : 'red' }))
```

It works, but it reads `data.theme` from the render closure and not from `prevSate`. That defeats the purpose of the updater form and can give stale values with batched updates. Prefer:

```jsx
setData(prev => ({ ...prev, theme: prev.theme === 'red' ? 'green' : 'red' }))
```

## 2.4 Other things to notice

- Inline styles are objects with camelCase keys: `{ backgroundColor: data.theme }`, not `background-color`.
- A misspelled style key such as `ontSize` (should be `fontSize`) is silently ignored by React. No error is shown, so the style just doesn't apply.
- `onClick={() => incrementCounter()}` works, but `onClick={incrementCounter}` is enough. Use the arrow wrapper only when you need to pass arguments.
- The theme value is used directly as the background color, so state can hold any value that makes sense to render, not only numbers and strings for display.

## 2.5 Rules of thumb

| Situation | Do |
|---|---|
| New state depends on old state | `setX(prev => ...)` |
| State is an object | Return a new object with `...prev` |
| Never | Mutate state directly, e.g. `data.count++` |
| Never | Put an updater function inside the new state object |
| Unrelated values | Use separate `useState` calls |
