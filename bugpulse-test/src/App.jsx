import "./App.css";

function App() {
  function crash() {
    throw new Error("BugPulse Test Error");
  }

  return (
    <div style={{ padding: "40px" }}>
      <h1>BugPulse SDK Test</h1>

      <button onClick={crash}>Crash App</button>
    </div>
  );
}

export default App;
