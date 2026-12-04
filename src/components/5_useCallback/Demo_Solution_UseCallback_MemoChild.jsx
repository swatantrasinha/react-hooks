import { useState, useCallback } from 'react';
import MemoButton from './MemoButton';

// Solution : useCallback keeps the same function reference between renders,
// so React.memo sees an unchanged "onClick" prop and skips re-rendering the child.
const Demo_Solution_UseCallback_MemoChild = () => {
  const [count, setCount] = useState(0)
  const [dark, setDark] = useState(false)

  // [] is safe : the updater form (prevCount => ...) does not read "count" from the render
  const increment = useCallback(() => setCount(prevCount => prevCount + 1), [])

  const theme = {
    backgroundColor: dark ? '#333' : '#FFF',
    color: dark ? '#FFF' : '#333'
  }

  return (
    <div style={theme}>
      <h1> Demo_Solution_Using_UseCallback - React.memo child </h1>
      <div>Count : {count}</div>
      <MemoButton onClick={increment} label="Add" />
      <button onClick={() => setDark(prevDark => !prevDark)}> Toggle Theme</button>
    </div>
  )
}

export default Demo_Solution_UseCallback_MemoChild;
