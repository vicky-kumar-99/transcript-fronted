import {BrowserRouter, Routes, Route} from "react-router-dom";

import Audio from "./Audio.jsx";
import "./App.css";

function App() {
  return (
     <>
          <BrowserRouter>
          
            <Routes>
              
                <Route path="/" element={<Audio />}/>    
                
            </Routes>
           
          </BrowserRouter>
      </>
  );
}

export default App;
