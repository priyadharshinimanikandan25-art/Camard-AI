import { useState } from 'react'

export default function TestPage() {
  const [count, setCount] = useState(0)
  
  return (
    <div style={{ padding: '20px', color: 'white', background: '#0f0f0f', fontFamily: 'Arial', minHeight: '100vh' }}>
      <h1>React is Working!</h1>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)} style={{ padding: '10px 20px', fontSize: '16px' }}>
        Click me
      </button>
    </div>
  )
}
