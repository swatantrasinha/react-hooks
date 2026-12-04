import {useState,useRef, useEffect} from 'react'

const StorePrevState = () => {
  const [username, setUsername] = useState('')
  const prevUserName = useRef('')

  useEffect( () => {
    console.log("inside useEffect - username is : ", username);
    console.log("inside useEffect - before update prevUserName is : ", prevUserName?.current);
    prevUserName.current=username;
    console.log("inside useEffect - after update prevUserName is : ", prevUserName?.current);
  }, [username])
  console.log('username - ', username);
  console.log('prevUserName - ', prevUserName?.current);
  

  return (
    <>
    <h3>Store Prev Value of Username state</h3>
   <div>
     <label htmlFor='user-name'>Username</label>
     <input 
         type='text' 
         id='user-name' 
         value={username}  
         onChange={(event) => setUsername(event.target.value)}
         />
   </div>
   <div>
     <h3>My name is : {username} , earlier it was : {prevUserName?.current}</h3>
   </div>
   </>
   )
}

export default StorePrevState