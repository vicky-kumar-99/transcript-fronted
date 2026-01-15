import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";

const socket = io("https://transcript-backend-1.onrender.com");

const Audio = () => {
  const canvasRef = useRef(null);
  const recognitionRef = useRef(null);
  const finalTextRef = useRef(""); 

  const [text, setText] = useState("");
  const [isRecording, setIsRecording] = useState(false);

  useEffect(() => {
    socket.on("saved-text", (msg) => {
      console.log("DB Saved:", msg);
    });

    return () => socket.off();
  }, []);

  const startRecording = async () => {
    if (isRecording) return;

    setIsRecording(true);
    setText("");
    finalTextRef.current = "";

    
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    const recognition = new SpeechRecognition();
    recognitionRef.current = recognition;

    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = "en-IN";

    recognition.onresult = (event) => {
      let combinedText = finalTextRef.current;

      for (let i = event.resultIndex; i < event.results.length; i++) {
        combinedText += " " + event.results[i][0].transcript;
      }

      finalTextRef.current = combinedText.trim(); 
      setText(finalTextRef.current);
    };

    recognition.start();

    
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const audioCtx = new AudioContext();
    const source = audioCtx.createMediaStreamSource(stream);
    const analyser = audioCtx.createAnalyser();
    source.connect(analyser);

    const ctx = canvasRef.current.getContext("2d");
    analyser.fftSize = 256;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const draw = () => {
      if (!isRecording) return;
      requestAnimationFrame(draw);

      analyser.getByteFrequencyData(dataArray);
      ctx.clearRect(0, 0, 350, 350);

      const cx = 175;
      const cy = 175;
      const radius = 70;

      dataArray.forEach((v, i) => {
        const angle = (i / dataArray.length) * Math.PI * 2;
        ctx.strokeStyle = `hsl(${i * 3},100%,50%)`;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius);
        ctx.lineTo(
          cx + Math.cos(angle) * (radius + v),
          cy + Math.sin(angle) * (radius + v)
        );
        ctx.stroke();
      });
    };

    draw();
  };

  const stopRecording = () => {
    recognitionRef.current?.stop();
    setIsRecording(false);

    
    socket.emit("final-text", finalTextRef.current);
  };

  return (
    <div className="app">
      <h1>Live Speech to Text</h1>

      <div className="controls">
        <button onClick={startRecording} disabled={isRecording}>
          Start
        </button>

        <button onClick={stopRecording} disabled={!isRecording}>
          Stop
        </button>
      </div>

      <canvas ref={canvasRef}  />

      <div className="output">
        {text || "Speak something..."}
      </div>
    </div>
  );
};

export default Audio;