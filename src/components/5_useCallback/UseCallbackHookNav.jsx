import { Link } from 'react-router-dom'
import {StyledUseCallbackHookNav} from './UseCallbackHookNav.style';
const UseCallbackHookNav = () => {
  return (
    <StyledUseCallbackHookNav>
    <nav className='use-callback--hook-nav'>
        <Link className="use-callback-hook-nav-link" to="/useCallback/problem"> Case 1: Problem (effect dependency) </Link>
        <Link className="use-callback-hook-nav-link" to="/useCallback/solution"> Case 1: Solution with UseCallback </Link>
        <Link className="use-callback-hook-nav-link" to="/useCallback/memoChildProblem"> Case 2: Problem (React.memo child) </Link>
        <Link className="use-callback-hook-nav-link" to="/useCallback/memoChildSolution"> Case 2: Solution with UseCallback </Link>
    </nav>
    </StyledUseCallbackHookNav>
  )
}
export default UseCallbackHookNav;