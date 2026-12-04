import { useState } from 'react';
import MemoButton from './MemoButton';

// Problem : the child is wrapped in React.memo, but still re-renders when the theme changes.
// Reason  : "increment" is a new function on every render, so the "onClick" prop is always "changed".
const Demo_Need_For_UseCallback_MemoChild = () => {
  const [count, setCount] = useState(0)
  const [dark, setDark] = useState(false)

  const increment = () => setCount(prevCount => prevCount + 1)   // new function on every render

  const theme = {
    backgroundColor: dark ? '#333' : '#FFF',
    color: dark ? '#FFF' : '#333'
  }

  return (
    <div style={theme}>
      <h1> Demo_Need_For_UseCallback - React.memo child </h1>
      <div>Count : {count}</div>
      <MemoButton onClick={increment} label="Add" />
      <button onClick={() => setDark(prevDark => !prevDark)}> Toggle Theme</button>
    </div>
  )
}

export default Demo_Need_For_UseCallback_MemoChild;
