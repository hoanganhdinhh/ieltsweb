// src/pages/user/IeltsSpeaking.jsx
import React, { useState, useRef } from 'react';
import { db, storage } from '../../firebase'; 
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function IeltsSpeaking() {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState(null);
  const [audioBlob, setAudioBlob] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState(null);

  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

  // Mock data question question Part 2
  const currentTopic = {
    id: "speaking-p2-01",
    title: "Describe a beautiful place you visited in your country.",
    cueCards: [
      "Where this place is",
      "When you visited it",
      "What you did there",
      "And explain why you think it is beautiful."
    ]
  };

  // --- Ham start ghi am ---
  const startRecording = async () => {
    audioChunksRef.current = [];
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/wav' });
        setAudioBlob(audioBlob);
        setAudioUrl(URL.createObjectURL(audioBlob));
        // Tat tat ca cac track micro sau khi correct xong
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert("not the truy cap Microphone your. please please cap permission!");
      console.error(err);
    }
  };

  // --- Ham correct ghi am ---
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  // --- Ham nop bai & save file len Firebase Storage ---
  const handleSubmitRecording = async () => {
    if (!audioBlob) return alert("you not yet ghi am bai noi!");
    setIsUploading(true);

    try {
      // 1. Day file am bar len Firebase Storage
      const fileId = `${Date.now()}.wav`;
      const storageRef = ref(storage, `speaking_records/${fileId}`);
      await uploadBytes(storageRef, audioBlob);
      const downloadUrl = await getDownloadURL(storageRef);

      // 2. save information you ghi vao Firestore collection "speaking_results"
      await addDoc(collection(db, "speaking_results"), {
        userId: "user_logged_in", // Tich hop auth context o day
        topicId: currentTopic.id,
        audioUrl: downloadUrl,
        submittedAt: serverTimestamp()
      });

      alert("Da load bai noi len system successful!");

      // 3. Gia lap AI part tich bai noi (Sau nay you se fetch result tu Backend AI your)
      setAiFeedback({
        transcription: "This is a mock text converted from your audio speech...",
        fluency: "7.0 - Good pacing with minimal hesitation.",
        vocabulary: "6.5 - Try to use more collocations like 'breathtaking scenery' instead of 'beautiful place'.",
        grammar: "6.5 - Pay attention to past tense verbs (e.g., 'I go' -> 'I went')."
      });

    } catch (error) {
      console.error("error khi load file:", error);
      alert("Xay ra error trong qua trinh dong bo am bar.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-64px)] w-full overflow-hidden bg-white">
      {/* COT TRAI: question question (CUE CARD) */}
      <div className="w-1/2 p-6 overflow-y-auto border-r border-gray-200">
        <span className="bg-red-100 text-red-700 px-3 py-1 rounded text-xs font-bold uppercase tracking-wider">IELTS Speaking Part 2</span>
        <h1 className="text-2xl font-bold text-gray-900 mt-4 mb-4">{currentTopic.title}</h1>
        
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6 space-y-3">
          <p className="font-semibold text-gray-700">You should say:</p>
          <ul className="list-disc pl-5 space-y-2 text-gray-600">
            {currentTopic.cueCards.map((card, i) => (
              <li key={i}>{card}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* COT PHAI: TRINH GHI AM & receive XET AI */}
      <div className="w-1/2 p-6 overflow-y-auto bg-gray-50 flex flex-col justify-between">
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-gray-800 border-b pb-2">Recorder & Feedback</h2>
          
          {/* area Ghi am */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-100 flex flex-col items-center justify-center space-y-4">
            {isRecording ? (
              <div className="flex items-center space-x-2 text-red-600 animate-pulse">
                <span className="h-3 w-3 bg-red-600 rounded-full"></span>
                <span className="font-bold">currently ghi am bai noi...</span>
              </div>
            ) : (
              <span className="text-sm text-gray-500">receive nut ben duoi de start tra error</span>
            )}

            <div className="flex space-x-4">
              {!isRecording ? (
                <button onClick={startRecording} className="bg-red-600 text-white font-semibold px-6 py-3 rounded-full hover:bg-red-700 shadow-md transition">
                  🎤 Start Recording
                </button>
              ) : (
                <button onClick={stopRecording} className="bg-gray-800 text-white font-semibold px-6 py-3 rounded-full hover:bg-gray-900 shadow-md transition">
                  ⏹ Stop Recording
                </button>
              )}
            </div>

            {/* Trinh phat lai Audio da ghi */}
            {audioUrl && (
              <div className="w-full pt-4 border-t text-center space-y-2">
                <p className="text-xs font-semibold text-gray-500">Nghe lai bai noi your:</p>
                <audio src={audioUrl} controls className="w-full" />
                <button 
                  onClick={handleSubmitRecording} 
                  disabled={isUploading}
                  className="w-full bg-blue-600 text-white text-sm py-2 rounded hover:bg-blue-700 transition font-medium"
                >
                  {isUploading ? "currently load data am bar len Firebase..." : "Nop bai de cham score AI"}
                </button>
              </div>
            )}
          </div>

          {/* area Hien result part Tich (Mock AI Feedback) */}
          {aiFeedback && (
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-5 space-y-3">
              <h3 className="text-md font-bold text-blue-800 flex items-center">✨ AI Evaluation (Du kien)</h3>
              <div className="text-sm space-y-2">
                <p><strong className="text-gray-700">Bai dich van you (Transcription):</strong> <span className="text-gray-600 italic">"{aiFeedback.transcription}"</span></p>
                <p><strong className="text-gray-700">Do troi chay (Fluency & Coherence):</strong> {aiFeedback.fluency}</p>
                <p><strong className="text-gray-700">Von vocabulary (Lexical Resource):</strong> {aiFeedback.vocabulary}</p>
                <p><strong className="text-gray-700">Ngu phap (Grammar Range & Accuracy):</strong> {aiFeedback.grammar}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
