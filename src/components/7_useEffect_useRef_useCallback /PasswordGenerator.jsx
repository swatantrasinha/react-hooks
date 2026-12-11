import React, {useCallback, useState, useEffect, useRef} from 'react'

const PasswordGenerator = () => {
    const [len, setLen] = useState(8);
    const [numAllowed, setNumAllowed] = useState(false);
    const [specialCharAllowed, setSpecialCharAllowed] = useState(false);
    const [password, setPassword]= useState("");
    const passwordRef= useRef(null);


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

    const copyPasswordToClipBoardHandler =  useCallback(() => {
         passwordRef?.current?.select();
        window.navigator.clipboard.writeText(password);
    },[password])
    
    useEffect(() => {
        passwordGenerator();
    }, [passwordGenerator])
   // }, [len, numAllowed, specialCharAllowed])
    

  return (
    <div>
        <h1>PasswordGenerator</h1>
        <div>
            <input id="password" ref={passwordRef} type="text" placeholder='Password' value={password} readOnly style={{width:'750px',height:'25px'}}/>
            <button style={{width:'75px', height:'30px', marginLeft:'5px', background:'blue', color:'white'}}onClick={copyPasswordToClipBoardHandler}>Copy</button>
        </div>

        <div>
            <label htmlFor='pass-len'>Length: {len}</label>
            <input id="pass-len" type="range" min={5} max={75} value={len} onChange={(e) => setLen(Number(e.target.value))}/>
        </div>

         <div>
            <label htmlFor='num-allowed'>Number Allowed: {numAllowed ? 'Yes' : 'No'}</label>
            <input id="num-allowed" type="checkbox" defaultChecked={numAllowed} onChange={() => setNumAllowed(prev => !prev)} />
        </div>

         <div>
            <label htmlFor='special-char-allowed'>Special Char Allowed {specialCharAllowed ? 'Yes' : 'No'}</label>
            <input id="special-char-allowed" type="checkbox" defaultChecked={specialCharAllowed} onChange={() => setSpecialCharAllowed(prev => !prev)} />
        </div>


        
    </div>
  )
}

export default PasswordGenerator