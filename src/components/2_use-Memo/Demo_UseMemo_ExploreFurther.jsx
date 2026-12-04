import {useState, useMemo, useEffect} from 'react'

const Demo_UseMemo_ExploreFurther = () => {
    const slowFunction= (num) => {
        let temp=0;
        console.log("Calling Slow Function !!!");
        for (let index = 0; index < 1000000000; index++) {
           temp++;
        }
        console.log('temp final value is : ', temp);
        return num * 2;
    }
    
    const [number, setNumber] = useState(0);
    const [dark, setDark] = useState(false);
    // const doubleNumber= slowFunction(number);
    const doubleNumber= useMemo(() => slowFunction(number), [number])

    /*
     * Referential equality demo for themeStyles.
     * Keep ONLY ONE option active at a time (comment out the other two).
     * Watch the console while typing in the textbox and while clicking "Change Theme".
     */

    /* ---------- Option A: PROBLEM ----------
     * themeStyles is a new object on every render, so the effect runs on every render,
     * even when only the textbox value changes.
     *
    const themeStyles= {
        backgroundColor: dark ? 'black' : 'white',
        color: dark ? 'white': 'black' 
    };

    useEffect(() => {
      console.log('useEffect for themeStyles ');
    }, [themeStyles])
    */

    /* ---------- Option B: depend on a primitive instead of the object ----------
     * themeStyles.color is a string, and strings are compared by value.
     * The effect runs only when the color really changes (on theme toggle).
     * themeStyles itself is still a new object on every render.
     *
    const themeStyles= {
        backgroundColor: dark ? 'black' : 'white',
        color: dark ? 'white': 'black' 
    };

    useEffect(() => {
      console.log('useEffect for themeStyles ');
    }, [themeStyles.color])
    */

    /* ---------- Option C: memoize the object with useMemo (active) ----------
     * themeStyles keeps the same reference until "dark" changes,
     * so it is safe to use the whole object as a dependency.
     */
    const themeStyles= useMemo(() => (
      {
        backgroundColor: dark ? 'black' : 'white',
        color: dark ? 'white': 'black' 
      }
    ), [dark])

    useEffect(() => {
      console.log('useEffect for themeStyles ');
    }, [themeStyles])
    

  return (
    <div className='container'>
        <h1>Demo_UseMemo Explore Further-  Referencial Equality</h1>
        <div>
            <input type="number" value={number} onChange={e => setNumber(parseInt(e.target.value))} /> 
            <button onClick={() => setDark(prevDark => !prevDark)}> Change Theme </button>
            <div style={themeStyles}> {doubleNumber}</div>
        </div>
    </div>
    
  )
}

export default Demo_UseMemo_ExploreFurther;
