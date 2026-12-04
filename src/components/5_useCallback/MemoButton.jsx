import { memo } from 'react'

// React.memo : re-render this component only when its props change (compared with ===)
const MemoButton = ({ onClick, label }) => {
  console.log(`MemoButton "${label}" rendered`);
  return <button onClick={onClick}>{label}</button>;
}

export default memo(MemoButton);
