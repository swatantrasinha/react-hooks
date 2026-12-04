# useReducer Hook

useState is not the only way to manage state in React. useReducer can also be used to manage state and re-render the component when the state changes.

**Why useReducer?** It gives a more concrete way to handle complex state. The state is updated based on the action being sent.

See the below two components for using useReducer:
- CounterApp : simple calculation only, but it can still use useReducer
- TodoApp : more complex calculation, so it is a good fit for useReducer

```jsx
const [state, dispatch] = useReducer(reducer, initialState);
```

| Piece | What it is |
|---|---|
| `state` | The current state |
| `dispatch` | A function you call with an action to request a state change |
| `reducer(state, action)` | A function that takes the previous state and an action, and returns the new state |
| `initialState` | The starting state |
| `action` | A plain object describing what happened, usually `{ type, payload }` |

Files in this folder:

| File | Purpose |
|---|---|
| `01-counter-app/Demo_UseReducer_Counter.jsx` | Basic useReducer with actions that carry no data |
| `02-todo-app/Demo_UseReducer_Todo.jsx` | Actions with `payload`, array state, several operations |

---

# 1. Counter app

File: `01-counter-app/Demo_UseReducer_Counter.jsx`

```jsx
const ACTIONS = {
  INCREMENT: 'increment',
  DECREMENT: 'decrement'
};

const initialState = { count: 0 };

const reducer = (state, action) => {
  switch (action.type) {
    case ACTIONS.INCREMENT: {
      return { count: state.count + 1 }
    }
    case ACTIONS.DECREMENT: {
      return { count: state.count - 1 }
    }
    default:
      return state
  }
};

const [state, dispatch] = useReducer(reducer, initialState);

<button onClick={() => dispatch({ type: ACTIONS.DECREMENT })}> - </button>
<span> {state.count} </span>
<button onClick={() => dispatch({ type: ACTIONS.INCREMENT })}> + </button>
```

## How it works

When you call `dispatch({ type: 'increment' })`, React:

1. Takes the current (latest) state.
2. Calls `reducer(currentState, action)`.
3. Uses the returned value as the new state and re-renders the component.

The component does not say "set the count to this". It only says what happened (`increment`), and the reducer decides how the state changes.

## Where is the previous state?

With `useState` we used the updater form:

```jsx
setCounter(prevCounter => prevCounter + 1);
```

With `useReducer` there is no `prevState =>`. The `state` parameter of the reducer is the previous state. React passes it in every time.

```jsx
case ACTIONS.INCREMENT: {
  return { count: state.count + 1 }   // state = previous state
}
```

| | `useState` | `useReducer` |
|---|---|---|
| Update call | `setCounter(prev => prev + 1)` | `dispatch({ type: 'increment' })` |
| Where the "how to update" logic lives | In the component, at each call site | In the reducer, in one place |
| What the caller says | "set it to this" | "this happened" |
| Previous state | The argument of the updater function | The first argument of the reducer |
| Must return | The new state | The new state |

## The state is not modified directly

```jsx
return { count: state.count + 1 }
```

This reads `state.count`, adds 1, and returns a **new object**. The old `state` is untouched. Never mutate it, like `state.count++` or `state.count = state.count + 1`.

## Batched updates are safe

```jsx
dispatch({ type: 'increment' });
dispatch({ type: 'increment' });
```

React queues both actions and runs the reducer one after another. Each call gets the state left by the previous one, so the result is +2. This is like `setCounter(prev => prev + 1)` twice, and unlike `setCounter(counter + 1)` twice, which would add only 1.

## The default case

```jsx
default:
  return state
```

For an unknown action the reducer returns the same `state`. When the returned state is the same reference, React skips the re-render. Some teams prefer to throw an error here, so a mistyped action type is noticed early.

---

# 2. Todo app

File: `02-todo-app/Demo_UseReducer_Todo.jsx`

Here the state is an object holding a list, and there are three actions:

```jsx
const ACTIONS = {
  ADD_TODO_LIST: 'add-to-todo-list',
  REMOVE_TODO_LIST: 'remove-from-todo-list',
  TOGGLE_TODO_LIST: 'toggle-in-todo-list'
};

const initialState = { todoItems: [] };
```

## action.type and action.payload

- `type` says **what happened**.
- `payload` carries the **extra data** the reducer needs.
- `state` is the **previous state**.

The reducer combines all three to build the new state.

```jsx
// Add: carries the new task text
dispatch({ type: ACTIONS.ADD_TODO_LIST, payload: { task: todoItem } })

// Remove: carries the id of the item to delete
dispatch({ type: ACTIONS.REMOVE_TODO_LIST, payload: { deleteId: ele.id } })

// Toggle: carries the id of the item to flip
dispatch({ type: ACTIONS.TOGGLE_TODO_LIST, payload: { toggleItemId: ele.id } })
```

`payload` is only a convention. You could name it anything, but `{ type, payload }` is what most codebases use.

## Updating arrays immutably

Each case returns a new array and never mutates the old one:

```jsx
// Add: copy the old items and append the new one
return { todoItems: [...state.todoItems, newTask] }

// Remove: filter out the item with the given id
return { todoItems: state.todoItems.filter(ele => ele.id !== deleteId) }

// Toggle: map over items, replace only the matching one with a changed copy
return {
  todoItems: state.todoItems.map(ele => {
    if (ele.id === toggleItemId) {
      return { ...ele, isHighPriority: !ele.isHighPriority }
    }
    return ele;
  })
}
```

- `filter` and `map` return new arrays, so no extra `[...updatedList]` copy is needed.
- In `map`, the matching item is replaced by `{ ...ele, isHighPriority: ... }`, a new object with one field changed. The other items keep their reference.

## Local state and reducer state together

```jsx
const [todoItem, setTodoItem] = useState('');        // text in the input box
const [state, dispatch] = useReducer(reducer, initialState);   // the todo list
```

The typed text is temporary and local to the form, so `useState` is enough. The list has several operations on it, so it goes in the reducer. A component can use both.

## Things to improve in this demo

1. **The reducer should be pure.** `getNewTodoItem` calls `Date.now()` inside the reducer, and the reducer has a `console.log`. A reducer must return the same output for the same input and have no side effects. React's `StrictMode` calls reducers twice in development to catch this. Create the id in the event handler and pass it in the payload instead:

   ```jsx
   dispatch({ type: ACTIONS.ADD_TODO_LIST, payload: { id: Date.now(), task: todoItem } })
   ```

2. **Use a stable key.** `` `itemId-${ele.id}-${id}` `` appends the array index. Keys should be stable and unique per item, and an index in the key shifts when an item is removed from the middle. With a reliable unique id (for example `crypto.randomUUID()`), `key={ele.id}` is enough.
3. **Spread the previous state.** The reducer returns `{ todoItems: ... }` without `...state`. That is fine while `todoItems` is the only field, but a field added later would be silently dropped. Use `{ ...state, todoItems: ... }`.
4. **Move the reducer, actions and initial state outside the component.** They do not depend on props or state, so they do not need to be recreated on every render. It also makes the reducer easy to test on its own.
5. **Validate the input.** Submitting an empty input adds an empty task. Check `todoItem.trim()` before dispatching.
6. **Remove unneeded optional chaining.** `state?.todoItems?.length` can be `state.todoItems.length`.

---

# useState or useReducer?

| Situation | Use |
|---|---|
| One simple value (counter, toggle, input text) | `useState` |
| State has several fields that change together | `useReducer` |
| Many different ways to update the same state | `useReducer` |
| Next state depends on complex logic | `useReducer` |
| You want the update logic in one testable function | `useReducer` |

More things to remember:

- `dispatch` has a stable identity across renders, which is handy when passing it to children or through context.
- There is also a lazy initializer form, `useReducer(reducer, arg, init)`, similar to the lazy `useState` initializer.
- The counter demo is a case where `useState` would be enough. It is there to learn the syntax.

# Quick summary

| Rule | Why |
|---|---|
| `dispatch` an action object, do not set state directly | The component says what happened, the reducer decides the change |
| The reducer's first argument is the previous state | No `prevState =>` needed |
| Always return a new object or array | Never mutate `state` |
| Keep the reducer pure | No `Date.now()`, no fetch, no logging side effects |
| Return `state` for unknown actions | React skips the re-render |
