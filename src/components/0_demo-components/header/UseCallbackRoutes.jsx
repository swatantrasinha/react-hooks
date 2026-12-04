import { Route,Outlet, Routes } from 'react-router-dom';
import UseCallbackHookNav from '../../5_useCallback/UseCallbackHookNav';
import Demo_Need_For_UseCallback from '../../5_useCallback/Demo_Need_For_UseCallback';
import { Demo_Solution_Using_UseCallback } from '../../5_useCallback/Demo_Solution_Using_UseCallback';
import Demo_Need_For_UseCallback_MemoChild from '../../5_useCallback/Demo_Need_For_UseCallback_MemoChild';
import Demo_Solution_UseCallback_MemoChild from '../../5_useCallback/Demo_Solution_UseCallback_MemoChild';


const UseCallbackRoutes = () => {
  return (
    <>

  <UseCallbackHookNav />

    <Routes>
        <Route index element={UseCallbackHookNav} />

        <Route path="problem" element={<Demo_Need_For_UseCallback/>} />
        <Route path="solution" element={<Demo_Solution_Using_UseCallback />} />
        <Route path="memoChildProblem" element={<Demo_Need_For_UseCallback_MemoChild />} />
        <Route path="memoChildSolution" element={<Demo_Solution_UseCallback_MemoChild />} />
      </Routes>   

      <Outlet />
    </>
  )
}

export default UseCallbackRoutes;