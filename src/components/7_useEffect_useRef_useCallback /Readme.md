# useEffect, useCallback and useRef

This folder uses a Password Generator to show how three hooks work together.

| Hook | Used for in this example |
|---|---|
| `useCallback` | Keeps `passwordGenerator` and `copyPasswordToClipBoardHandler` as the same function between renders until their dependencies change |
| `useEffect` | Generates a new password automatically after the options change |
| `useRef` | Holds a reference to the password `<input>` so the copy handler can select its text |

Files in this folder:

| File | Purpose |
|---|---|
| `PasswordGenerator.jsx` | Password generator with length slider, number and special character options, and a Copy button |

---

# 1. The component at a glance

State:

```jsx
const [len, setLen] = useState(8);
const [numAllowed, setNumAllowed] = useState(false);
const [specialCharAllowed, setSpecialCharAllowed] = useState(false);
const [password, setPassword] = useState("");
const passwordRef = useRef(null);
```

Generator function:

```jsx
const passwordGenerator = useCallback(() => {
    let pass = "";
    let str = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

    if (numAllowed) str += "0123456789";
    if (specialCharAllowed) str += "!@#$%^&*-_+=[]{}~`";

    for (let i = 0; i < len; i++) {
        const index = Math.floor(Math.random() * str.length);
        pass += str.charAt(index);
    }

    setPassword(pass);
}, [len, numAllowed, specialCharAllowed]);
```

How the password is built:

- `str` is the pool of allowed characters.
- The loop runs `len` times. Each time it picks a random index from `0` to `str.length - 1` and appends that character.
- Use `pass +=` so each character is added. `pass =` would overwrite and leave a single character.
- Use `Math.random() * str.length`, not `str.length + 1`. The extra `+ 1` can produce an index that is out of range.
- `setLen(Number(e.target.value))` keeps `len` a number. `e.target.value` is always a string.

## Numbers and special characters are allowed, not guaranteed

The "Number Allowed" and "Special Char Allowed" checkboxes only add characters to the pool `str`. They do not force the password to contain them.

| Options selected | Pool size (`str.length`) | Characters in the pool |
|---|---|---|
| None | 52 | `A-Z` (26) + `a-z` (26) |
| Numbers | 62 | 52 letters + 10 digits |
| Special characters | 70 | 52 letters + 18 special characters |
| Numbers and special characters | 80 | 52 letters + 10 digits + 18 special characters |

Each position in the password is picked independently:

```jsx
const index = Math.floor(Math.random() * str.length);
```

`Math.random()` may return an index that points to a letter, even when numbers or special characters are in the pool. So a password can end up with no digit or no special character, even when the option is checked.

Example with numbers allowed (pool of 62, of which 52 are letters):

- Chance that one position is a letter: 52/62, about 84%.
- Chance that all 8 positions are letters: (52/62)^8, about 25%. So about 1 in 4 passwords has no digit.
- At the minimum length of 5, the chance is about 41%.

Shorter passwords and bigger pools of letters make this more likely.

This is a known limitation of this simple version, and it is fine for learning. If a password must include each selected type, there are two common fixes:

1. Pick one character from each selected group first, fill the remaining positions from the full pool, then shuffle the result.
2. Generate the password again until it contains every selected type.

The `useCallback` and `useEffect` behavior described in this Readme does not change with either approach, because the dependency list stays `[len, numAllowed, specialCharAllowed]`.

Also note that `Math.random()` is not cryptographically secure. For real passwords, use `crypto.getRandomValues`.

Effect:

```jsx
useEffect(() => {
    passwordGenerator();
}, [passwordGenerator]);
```

Copy handler:

```jsx
const copyPasswordToClipBoardHandler = useCallback(() => {
    passwordRef?.current?.select();
    window.navigator.clipboard.writeText(password);
}, [password]);
```

---

# 2. How useCallback works here

`useCallback` is an optimization and stability tool. It is not required for a component to work. This example uses it because the effect depends on the function, and it keeps that function stable between renders. Section 7 shows how the same component can be written without it.

## Functions are recreated on every render

A React component is a function, and React calls it again on every render. Everything inside it runs again, including:

```jsx
const passwordGenerator = () => { ... }
```

Each render creates a brand-new function object. Two functions with identical code are still different objects, so `fn1 === fn2` is `false`. React compares dependencies by identity, so it treats a new function as a change every time.

## What useCallback does

```jsx
const passwordGenerator = useCallback(() => { ... }, [len, numAllowed, specialCharAllowed]);
```

React remembers the function from the previous render.

- If none of the dependencies changed, it returns the same function object it stored last time.
- If any dependency changed, it stores a new function and returns that.

## Why these three dependencies

The function body reads `len`, `numAllowed` and `specialCharAllowed`. A function remembers the values from the render where it was created (a closure). If it were cached forever, it would keep using the old values. So when one of them changes, React must build a fresh function that sees the new values.

`setPassword` is not listed because React guarantees that state setters never change.

## What happens when you move the slider

1. Slider moves: `setLen(12)` runs, which causes render 1.
2. Render 1: `len` changed, so `useCallback` creates a new `passwordGenerator`, call it B.
3. After render 1: `useEffect` sees that `passwordGenerator` changed from A to B, so it runs `passwordGenerator()`.
4. Inside it: `setPassword(newPass)` runs, which causes render 2.
5. Render 2: `len`, `numAllowed` and `specialCharAllowed` are unchanged, so `useCallback` returns B again.
6. After render 2: `useEffect` compares `passwordGenerator` with the previous one. It is the same B, so the effect does not run. The chain stops.

## Why the component re-renders even when no option changed

`password` is also state, and `passwordGenerator` calls `setPassword`. Any state update re-renders the component. So the effect itself causes render 2 (step 4 above). Because `useCallback` keeps the function identity stable during that second render, the effect (which depends on the function) is not triggered again.

---

# 3. How useEffect works with only `[passwordGenerator]`

```jsx
useEffect(() => {
    passwordGenerator();
}, [passwordGenerator]);
```

- The effect runs after the first render (mount), so the page shows a password right away.
- After that, it runs only when `passwordGenerator` has a new identity.
- `passwordGenerator` gets a new identity only when `len`, `numAllowed` or `specialCharAllowed` changes, because those are its `useCallback` dependencies.

So `[passwordGenerator]` is equivalent to `[len, numAllowed, specialCharAllowed]` at runtime. The `useCallback` dependency list is passed through the function identity.

## Why `[passwordGenerator]` is preferred

| Reason | Detail |
|---|---|
| Follows the React rule | The effect uses `passwordGenerator`, so it should be in the array. The `react-hooks/exhaustive-deps` lint rule warns if it is missing. |
| Cannot go out of sync | If you add a new option such as `uppercaseAllowed`, you update only the `useCallback` array. With the three-value array, you would have to remember to update the effect too. |
| States the real intent | "Run the generator whenever the generator changes." |

## Alternative without useCallback

If the logic lived directly inside the effect, you would list the three values instead. That is also valid:

```jsx
useEffect(() => {
    // build the password here
    setPassword(pass);
}, [len, numAllowed, specialCharAllowed]);
```

`useCallback` is only worth keeping when the function is also used elsewhere, such as a button that calls it directly.

---

# 4. How useCallback optimizes `copyPasswordToClipBoardHandler`

```jsx
const copyPasswordToClipBoardHandler = useCallback(() => {
    passwordRef?.current?.select();
    window.navigator.clipboard.writeText(password);
}, [password]);
```

- The dependency is `[password]`, because the function reads `password`. It must be recreated when the password changes, or it would copy a stale password.
- When `len` changes but `password` has not yet, the same handler is reused.
- After the effect updates `password`, a new handler is created so the copy gets the latest value.

## Each useCallback has its own dependency list

| Function | Dependencies | Changes identity when |
|---|---|---|
| `passwordGenerator` | `len`, `numAllowed`, `specialCharAllowed` | An option changes |
| `copyPasswordToClipBoardHandler` | `password` | A new password is generated |

## Clicking Copy does not re-render

The handler calls `select()` and `clipboard.writeText()`. Neither changes React state, so clicking Copy 4 or 5 times causes no re-render. The handler runs once per click. This is true with or without `useCallback`.

## Is useCallback really needed here?

Honestly, it makes little difference for the copy handler. It is only passed to a plain `<button>`, which does not benefit from a stable function identity. It is harmless, and it is good practice. On `passwordGenerator`, `useCallback` has a real job, because the effect lists that function as a dependency and needs it to stay stable. Even there, it is a design choice and not a requirement (see section 7).

---

# 5. useRef

```jsx
const passwordRef = useRef(null);
...
<input ref={passwordRef} ... />
```

- `useRef` returns an object like `{ current: null }`. React sets `current` to the DOM `<input>` after it renders.
- The copy handler calls `passwordRef.current.select()` to highlight the text so the user sees what was copied.
- The same object is kept across all renders.
- Changing `ref.current` does not cause a re-render. This is the main difference from state.

Other uses of `useRef`:

- Reading or controlling DOM elements (focus, select, scroll).
- Storing a value that must survive renders but should not trigger one, such as a timer id or a previous value. The optional experiment in section 8 uses a ref this way.

---

# 6. Benefits of the useCallback and useEffect setup

- The password is generated automatically on first load and every time an option changes, with no extra button.
- The effect does not run again after `setPassword`, so there is no loop and no wasted work.
- One definition of the generator is shared by the effect and can be reused elsewhere, such as a "Regenerate" button.
- A function is recreated only when the values it reads actually change.
- All real dependencies are declared in one place, so the code is predictable and the lint rule is satisfied.
- The copy handler always copies the current password, never an old one.
- The pattern scales: a function with a stable identity can be passed safely to `React.memo` children or other hooks.

# 7. What if we do not use useCallback?

`useCallback` is an optimization. You can build a working Password Generator without it. The infinite loop is not a general result of skipping `useCallback`. It happens only in one specific combination:

> the effect lists the function as a dependency, and the function is a new object on every render.

Everything else works without `useCallback`.

## Ways to write this component without useCallback

**A. Put the logic inside the effect (no lint warning)**

```jsx
useEffect(() => {
    let pass = "";
    let str = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
    if (numAllowed) str += "0123456789";
    if (specialCharAllowed) str += "!@#$%^&*-_+=[]{}~`";
    for (let i = 0; i < len; i++) {
        pass += str.charAt(Math.floor(Math.random() * str.length));
    }
    setPassword(pass);
}, [len, numAllowed, specialCharAllowed]);
```

The effect depends on the plain values it reads. It runs on mount and when an option changes, and `setPassword` does not retrigger it. Nothing needs to be memoized.

**B. Plain function with primitive dependencies in the effect**

```jsx
const passwordGenerator = () => { ... };

useEffect(() => {
    passwordGenerator();
}, [len, numAllowed, specialCharAllowed]);
```

This also works at runtime. The `react-hooks/exhaustive-deps` lint rule warns, because the effect uses `passwordGenerator` and it is not listed.

**C. Plain function with `[passwordGenerator]` (the one to avoid)**

```jsx
const passwordGenerator = () => { ... };

useEffect(() => {
    passwordGenerator();
}, [passwordGenerator]);
```

This is the only variant that loops:

1. The component renders and creates function A.
2. The effect runs, calls `setPassword`, and causes a re-render.
3. The re-render creates a new function B. React sees a changed dependency, so the effect runs again.
4. That calls `setPassword` again, which causes another render and another new function.
5. This repeats forever.

`useCallback` is one way to fix this, by keeping the function identity stable. Option A is another way.

## What you give up without useCallback here

| Aspect | Without useCallback |
|---|---|
| Correctness | Still correct with option A or B |
| Performance | A new function is created on each render. This is cheap and not noticeable in this small component. |
| Using the function as an effect dependency | Not possible without causing a loop |
| Lint (`exhaustive-deps`) | Option B warns. Option A does not. |
| `copyPasswordToClipBoardHandler` | No visible effect. It is only passed to a plain `<button>`. |

## When useCallback is worth it

- A function is passed as a prop to a child wrapped in `React.memo`, and you want to avoid re-rendering that child.
- A function is a dependency of `useEffect`, `useMemo` or another hook, and it must stay stable.
- The same function is reused in several places, such as an effect and a button, and you want one definition.

In this example, the second and third points apply to `passwordGenerator`. That is why it is a reasonable choice here, not a necessary one.

`useCallback` is not free. It adds a dependency array to maintain and a small comparison on every render. Do not add it everywhere by default.

---

# 8. Verifying with console logs (optional experiment)

The debug logs used for this experiment have been removed from `PasswordGenerator.jsx`. This section records what was done and what was observed. To repeat it, temporarily add the code below inside the component, right after the `passwordGenerator` definition, and remove it afterwards.

```jsx
const prevGeneratorRef = useRef(null);
console.log("RENDER | len:", len, "| password:", password);
console.log("passwordGenerator same as previous render?", prevGeneratorRef.current === passwordGenerator);
prevGeneratorRef.current = passwordGenerator;
```

Optionally add `console.log("EFFECT ran -> calling passwordGenerator()")` as the first line inside the `useEffect`, and the same ref-and-compare pattern for `copyPasswordToClipBoardHandler`.

Here `useRef` stores the previous function so it can be compared without causing a re-render.

Observed output after moving the slider from 8 to 15:

```
RENDER | len: 15 | password: KqiSAYIm
passwordGenerator same as previous render? false      <- len changed, new function
EFFECT ran -> calling passwordGenerator()
RENDER | len: 15 | password: fSuLFcXSZCvqGAa
passwordGenerator same as previous render? true       <- setPassword render, same function
```

Notes:

- Each `RENDER` line printed twice in the browser. That is React StrictMode, which renders twice in development to catch side effects. It does not happen in a production build.
- After `setPassword`, the effect did not run again. This confirms the loop is stopped.
- `copyHandler same?` was `true` when only `len` changed, and `false` once the new password arrived.
- Clicking Copy printed one log line per click and no `RENDER` lines, because the click does not change state.
- Remove the debug logs when you are done. They are not part of the final component.

---

# 9. Quick summary

- Every render creates new functions. `useCallback` keeps the old one when its dependencies have not changed.
- `useEffect` with `[passwordGenerator]` runs only when the generator is a new function, which only happens when an option changes.
- `setPassword` re-renders the component, but the generator stays the same, so the effect does not run again.
- The copy handler depends on `[password]` so it always copies the latest password.
- `useRef` gives direct access to the input, and changing it does not cause a re-render.
