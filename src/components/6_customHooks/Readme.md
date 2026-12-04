# Custom Hooks

## How to create a custom hook

A custom hook is a JavaScript function that:

1. has a name that **starts with `use`** (for example `useLocalStorage`), and
2. **calls other hooks** inside it (`useState`, `useEffect`, `useRef`, ...).

It lets you move logic that uses hooks out of a component into a reusable function. The component stays small, and several components can share the same logic.

| Files in this folder | Purpose |
|---|---|
| `Demo_Need_For_CustomHook.jsx` | The problem: the value is lost on page reload |
| `useLocalStorage.jsx` | The custom hook |
| `InputWithCustomHook.jsx` | The solution: the same input, using the custom hook |

Routes: `/customHook/problem` and `/customHook/solution`.

---

# 1. The problem

File: `Demo_Need_For_CustomHook.jsx`

```jsx
const [name, setName] = useState('');
<input value={name} onChange={e => setName(e.target.value)} />
```

This is working well. There is a state for name and an `onChange` handler.
However, **on page load the state is lost**. Type a name, refresh the page, and the textbox is empty again.

So we need to store the value in `localStorage`. If a value was entered earlier, it will be fetched and displayed on page load. For this we will use a custom hook, `useLocalStorage`.

---

# 2. The solution: useLocalStorage

File: `useLocalStorage.jsx`

```jsx
export default function useLocalStorage(key, initialValue) {
  // lazy initializer: localStorage is read only once, on the first render
  const [value, setValue] = useState(() => getSavedValue(key, initialValue));

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value])

  return [value, setValue];
}
```

Using it in `InputWithCustomHook.jsx`:

```jsx
const [name, setName] = useLocalStorage('name', '');
<input value={name} onChange={e => setName(e.target.value)} />
```

To check it: type a name, refresh the page, and the name is still there. You can see the saved value in DevTools under Application, then Local Storage.

## How it works

1. **First render:** `useState(() => getSavedValue(...))` runs the function once. It reads `localStorage` for the key. If a value was saved, it is used. If not, `initialValue` is used. This is the lazy initializer from the `useState` notes (`1_use-state`). Reading `localStorage` on every render would be wasteful.
2. **On every change:** the `useEffect` saves the new value to `localStorage` as JSON.
3. **On the next page load:** step 1 finds the saved value and uses it.

## Same API as useState

The hook returns `[value, setValue]`, exactly like `useState`. The component can swap `useState('')` for `useLocalStorage('name', '')` and nothing else changes. That is a good goal when designing a custom hook: keep the interface familiar.

## getSavedValue

```jsx
function getSavedValue(key, initialValue) {
  let savedValue = null;
  try {
    savedValue = JSON.parse(localStorage.getItem(key));
  } catch (error) {
    console.warn(`useLocalStorage : could not read "${key}" from localStorage`, error);
  }

  const getInitialValue = () => {
    return (typeof initialValue === 'function') ? initialValue() : initialValue;
  }

  return savedValue ?? getInitialValue();
}
```

- `initialValue` can be a value or a function, just like in `useState`.
- `localStorage.getItem` returns `null` when the key is missing, and `JSON.parse(null)` gives `null`. So `savedValue` is `null` and we fall back to the initial value.
- **`??` and not `||`:** `??` only falls back for `null` and `undefined`. If the user saved an empty string or `0`, `||` would throw it away and use the initial value instead. `??` keeps it.
- `localStorage` stores only strings, so we use `JSON.stringify` to save and `JSON.parse` to read. This allows numbers, booleans, arrays and objects too.

## Safety added in the hook

- **`try/catch` around `JSON.parse`:** if the stored text is not valid JSON, for example when other code wrote it, `JSON.parse` throws and the component would crash. Now we log a warning and use the initial value.
- **`try/catch` around `localStorage.setItem`:** it can throw when the storage is full or not available (for example in private mode).
- **`key` in the effect's dependency array:** `[key, value]`. The `react-hooks/exhaustive-deps` rule requires every value used inside the effect to be listed. Note that if `key` changes later, the state is not re-read from the new key. The current value is saved under the new key. The hook assumes the key stays the same for the life of the component, which is the usual case.

---

# 3. Rules and things to remember

- **Name must start with `use`.** This is how React and the `react-hooks/rules-of-hooks` lint rule know a function is a hook. The same code in a function called `getLocalStorage` would break the rules.
- **Hooks are allowed inside a custom hook.** Hooks can be called from the top level of a function component or the top level of a custom hook. `useLocalStorage` calls `useState` and `useEffect` at its top level, which is valid.
- **The component that uses it must call it at its own top level.** Not inside conditions, loops or nested functions.
- **A custom hook shares logic, not state.** Each component calling `useLocalStorage('name', '')` gets its own separate state. Two components using the same key do not update each other, and other browser tabs are not synced. That would need the `storage` event.
- **The effect runs on mount too.** It writes the initial value to `localStorage` right away, so an empty `name` entry appears even if the user never typed. It is harmless.
- **A custom hook can return anything:** an array (like `useState`), an object, a single value, or nothing.

---

# 4. Another example: usePrevious

From the `useRef` notes (`3_useRef/02-store-prevState-value`):

```jsx
const usePrevious = (value) => {
  const ref = useRef();
  useEffect(() => {
    ref.current = value;
  }, [value]);
  return ref.current;
};
```

```jsx
const [username, setUsername] = useState('');
const prevUsername = usePrevious(username);
```

- It takes a value and returns the value from the previous render.
- It returns a single value instead of an array, so a custom hook does not have to look like `useState`.
- The ref is read before the effect updates it, which is why it gives the earlier value.

---

# Quick summary

| Need | Do |
|---|---|
| Same hook logic in several components | Move it into a custom hook, named `useSomething` |
| State that survives a page reload | `useLocalStorage(key, initialValue)` |
| Read `localStorage` only once | Pass a function to `useState`, `useState(() => ...)` |
| Keep saved `''` or `0` | Use `??`, not `||` |
| Avoid crashes from bad stored data | `try/catch` around `JSON.parse` and `setItem` |
