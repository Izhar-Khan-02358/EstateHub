import { BrowserRouter, Routes, Route} from "react-router-dom";
import Login from "./pages/Login";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";


function App() {
  return(
    <BrowserRouter>
      <Navbar/>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/properties" element={<h1>Properties Page</h1>} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<h1>Register Page</h1>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;