import { Routes, Route } from "react-router-dom";
import UploadVideo from "./components/UploadVideo";
import PlayerPage from "./pages/PlayerPage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<UploadVideo />} />
      <Route path="/player" element={<PlayerPage />} />
    </Routes>
  );
}

export default App;