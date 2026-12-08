import Navbar from "./components/Navbar";
import SessionWatcher from "./components/SessionWatcher";
import AppRoutes from "./routes/AppRoutes";

function App() {
  return (
    <>
      <SessionWatcher />
      <Navbar />
      <main>
        <AppRoutes />
      </main>
    </>
  );
}

export default App;
