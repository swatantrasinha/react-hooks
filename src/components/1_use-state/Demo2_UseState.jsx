import React from 'react';
import { useState } from 'react'

function Demo2_UseState() {
  const [data, setData] = useState({count:0 , theme:'green'})
  
  const styles = {
    main: {
      padding: '20px',
    },
    title: {
      color: '#5C6AC4'
    },
  };

  const themeHandler = () => {
    setData(prevSate => ({ ...prevSate, theme: (data.theme === 'red') ? 'green': 'red' }))
  }

  const incrementCounter = () => {
    setData(prevSate => ({ ...prevSate, count: prevSate.count + 1 }))
  }


  const decrementCounter = () => {
    setData(prevSate => ({ ...prevSate, count: prevSate.count - 1 }))
  }

  return (
    <div style={styles.main}>
      <h1 style={styles.title}>Hello, World!</h1>
      <div>
        <button onClick={() => decrementCounter()}> MINUS </button>
        <span style={{padding:'15px',margin:'20px',ontSize:'20px',backgroundColor:data.theme}}>{data.count}</span>
        <button onClick={() => incrementCounter()}> PLUS </button>
        
        

        <hr/>
        <button onClick={themeHandler}>Toggle Theme </button>
        
      </div>
    </div>
  )
}

export default Demo2_UseState
