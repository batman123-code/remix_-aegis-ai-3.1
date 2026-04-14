import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload as UploadIcon, Image as ImageIcon, Video, Loader2 } from 'lucide-react';
import { analyzeImage } from '../lib/gemini';
import { uploadFileToStorage, saveAnalysisResult, saveSystemLog } from '../lib/firebase';

export function Intel() {
  const navigate = useNavigate();
  const [isDragging, setIsDragging] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [fileData, setFileData] = useState<{ file: File, base64: string, mimeType: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const compressImage = (file: File): Promise<{ base64: string, file: File, mimeType: string }> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          let width = img.width;
          let height = img.height;

          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }

          canvas.width = width;
          canvas.height = height;
          
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          
          canvas.toBlob((blob) => {
            if (!blob) {
              reject(new Error("Canvas to Blob failed"));
              return;
            }
            const compressedFile = new File([blob], file.name.replace(/\.[^/.]+$/, "") + ".jpg", {
              type: 'image/jpeg',
              lastModified: Date.now(),
            });
            
            const reader2 = new FileReader();
            reader2.readAsDataURL(compressedFile);
            reader2.onloadend = () => {
              const base64data = (reader2.result as string).split(',')[1];
              resolve({ base64: base64data, file: compressedFile, mimeType: 'image/jpeg' });
            };
          }, 'image/jpeg', 0.7);
        };
        img.onerror = (error) => reject(error);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const processFile = async (file: File) => {
    if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
      alert('Please upload an image or video file.');
      return;
    }

    // Show preview immediately from original file
    const previewReader = new FileReader();
    previewReader.onload = (e) => setPreviewUrl(e.target?.result as string);
    previewReader.readAsDataURL(file);
    
    let processedData = { file, base64: '', mimeType: file.type };

    if (file.type.startsWith('image/')) {
      try {
        processedData = await compressImage(file);
        console.log("Image compressed successfully.");
      } catch (err) {
        console.error("Compression failed", err);
        // Fallback to original if compression fails
        const reader = new FileReader();
        const base64 = await new Promise<string>((resolve) => {
          reader.onload = (e) => resolve((e.target?.result as string).split(',')[1]);
          reader.readAsDataURL(file);
        });
        processedData.base64 = base64;
      }
    } else {
      // For video, just get base64
      const reader = new FileReader();
      const base64 = await new Promise<string>((resolve) => {
        reader.onload = (e) => resolve((e.target?.result as string).split(',')[1]);
        reader.readAsDataURL(file);
      });
      processedData.base64 = base64;
    }
    
    setFileData(processedData);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!fileData) return;
    
    setIsAnalyzing(true);
    setLoadingMessage('INITIALIZING ANALYSIS...');
    
    let isTimedOut = false;
    // Hard timeout to prevent infinite loading UI
    const fallbackTimeout = setTimeout(() => {
      isTimedOut = true;
      setIsAnalyzing(false);
      setLoadingMessage('');
      alert('Analysis timeout. Please try again.');
    }, 3000);

    try {
      await saveSystemLog('INFO', `Starting analysis for file: ${fileData.file.name}`);
      
      if (isTimedOut) return;
      setLoadingMessage('ANALYZING THREAT VECTORS & SECURING DATA...');
      
      // Call Gemini API
      const result = await analyzeImage(fileData.base64, fileData.mimeType);

      if (isTimedOut) return;
      await saveSystemLog('INFO', `Gemini analysis complete. Threat Level: ${result.threatLevel}`);

      setLoadingMessage('SAVING INTEL TO DATABASE...');
      
      // Save to Firestore (do NOT save the base64 string as fileUrl to avoid 1MB limit)
      const docId = await saveAnalysisResult({
        ...result,
        fileUrl: 'local-preview',
        fileName: fileData.file.name,
        mimeType: fileData.mimeType
      }).catch(err => {
        console.error("Firestore save failed", err);
        return "local-only";
      });
      
      if (isTimedOut) return;
      await saveSystemLog('SYSTEM', `Analysis saved to database with ID: ${docId}`);

      clearTimeout(fallbackTimeout);
      navigate('/dashboard', { state: { result, previewUrl: previewUrl } });
    } catch (error) {
      if (isTimedOut) return;
      clearTimeout(fallbackTimeout);
      console.error(error);
      await saveSystemLog('ERROR', `Analysis failed: ${error}`);
      alert('Analysis failed. Please try again.');
      setIsAnalyzing(false);
      setLoadingMessage('');
    }
  };

  return (
    <div className="flex flex-col items-center justify-center p-8 h-full">
      {/* Header Section */}
      <div className="absolute top-8 left-1/2 -translate-x-1/2 text-center w-full px-4">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="h-[1px] w-12 bg-primary/30"></div>
          <span className="font-label text-[10px] tracking-[0.4em] text-primary/80 uppercase">Tactical Analysis Engine v4.0</span>
          <div className="h-[1px] w-12 bg-primary/30"></div>
        </div>
        <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tighter uppercase text-primary drop-shadow-[0_0_10px_rgba(59,130,246,0.5)]">Signal Intelligence</h1>
      </div>

      {/* Central Upload Module */}
      <div className="w-full max-w-4xl relative z-10 mt-24">
        {/* Technical Decal */}
        <div className="absolute -top-6 right-0 font-label text-[10px] text-outline opacity-50 tracking-widest uppercase">
          TRK-0092-B // LINK_STABLE
        </div>

        {/* Upload Card */}
        <div className="glass-panel border-l-2 border-primary/20 p-8 md:p-12 flex flex-col items-center justify-center transition-all duration-300 group hover:border-primary/50 hover:shadow-[0_0_40px_rgba(59,130,246,0.1)]">
          <div 
            className={`w-full aspect-video border-2 border-dashed rounded-md flex flex-col items-center justify-center relative cursor-pointer transition-all duration-500 overflow-hidden
              ${isDragging ? 'border-primary bg-primary/10' : 'border-white/20 group-hover:border-primary/60 group-hover:bg-primary/5'}
            `}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*,video/mp4" 
              onChange={handleFileInput}
            />

            {previewUrl ? (
              <div className="absolute inset-0 flex items-center justify-center bg-black/50">
                {fileData?.mimeType.startsWith('video/') ? (
                  <video src={previewUrl} className="max-w-full max-h-full object-contain" controls />
                ) : (
                  <img src={previewUrl} alt="Preview" className="max-w-full max-h-full object-contain" />
                )}
              </div>
            ) : (
              <>
                {/* Preview Placeholder State */}
                <div className="absolute inset-0 opacity-10 flex items-center justify-center">
                  <img 
                    alt="Preview Placeholder" 
                    className="w-full h-full object-cover grayscale brightness-50" 
                    src="https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=1000&auto=format&fit=crop" 
                  />
                </div>

                <div className="relative z-20 flex flex-col items-center text-center px-6">
                  <div className="w-20 h-20 mb-6 border border-primary/30 rounded-full flex items-center justify-center group-hover:scale-110 group-hover:border-primary transition-transform duration-500">
                    <UploadIcon className="w-10 h-10 text-primary" />
                  </div>
                  <h2 className="font-headline text-2xl font-bold text-primary tracking-tight mb-2 uppercase">Drop image or video here</h2>
                  <p className="font-body text-secondary text-sm max-w-xs opacity-70 mb-8 uppercase tracking-widest">or click to browse local encrypted storage</p>
                  
                  <div className="flex gap-4">
                    <div className="flex items-center gap-2 px-3 py-1 bg-surface-container-lowest border border-outline/20 rounded-md">
                      <ImageIcon className="w-4 h-4 text-outline" />
                      <span className="font-label text-[10px] text-outline uppercase tracking-wider">RAW_IMAGE</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1 bg-surface-container-lowest border border-outline/20 rounded-md">
                      <Video className="w-4 h-4 text-outline" />
                      <span className="font-label text-[10px] text-outline uppercase tracking-wider">SEC_VIDEO</span>
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Decorative Corner Brackets */}
            <div className="absolute top-4 left-4 w-4 h-4 border-t border-l border-primary/40 rounded-tl-md"></div>
            <div className="absolute top-4 right-4 w-4 h-4 border-t border-r border-primary/40 rounded-tr-md"></div>
            <div className="absolute bottom-4 left-4 w-4 h-4 border-b border-l border-primary/40 rounded-bl-md"></div>
            <div className="absolute bottom-4 right-4 w-4 h-4 border-b border-r border-primary/40 rounded-br-md"></div>
          </div>

          {/* Analysis Controls */}
          <div className="mt-10 flex flex-col items-center w-full">
            <button 
              onClick={handleAnalyze}
              disabled={!fileData || isAnalyzing}
              className={`neon-button group relative px-12 py-5 text-sm tracking-[0.4em] uppercase rounded-md overflow-hidden transition-all duration-300
                ${(!fileData || isAnalyzing) ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-[0_0_30px_rgba(59,130,246,0.6)] active:scale-95'}
              `}
            >
              <span className="relative z-10 flex items-center gap-2">
                {isAnalyzing ? <Loader2 className="w-5 h-5 animate-spin" /> : null}
                {isAnalyzing ? loadingMessage || 'ANALYZING...' : 'ANALYZE NOW'}
              </span>
              {!isAnalyzing && <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700 ease-in-out"></div>}
            </button>
            
            <div className="mt-6 flex items-center gap-8 opacity-40">
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${fileData ? 'bg-primary animate-pulse' : 'bg-outline'}`}></span>
                <span className="font-label text-[10px] uppercase tracking-tighter">AI Core Ready</span>
              </div>
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isAnalyzing ? 'bg-primary animate-pulse' : 'bg-outline'}`}></span>
                <span className="font-label text-[10px] uppercase tracking-tighter">Neural Link Active</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Metadata Readout */}
        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 px-4 pb-12">
          <div className="flex flex-col border-l border-outline/20 pl-4">
            <span className="font-label text-[9px] text-outline uppercase tracking-[0.2em] mb-1">Upload Speed</span>
            <span className="font-headline text-lg text-primary tracking-tight">842.1 MB/S</span>
          </div>
          <div className="flex flex-col border-l border-outline/20 pl-4">
            <span className="font-label text-[9px] text-outline uppercase tracking-[0.2em] mb-1">Latency</span>
            <span className="font-headline text-lg text-primary tracking-tight">14.02 MS</span>
          </div>
          <div className="flex flex-col border-l border-outline/20 pl-4">
            <span className="font-label text-[9px] text-outline uppercase tracking-[0.2em] mb-1">Queue Depth</span>
            <span className="font-headline text-lg text-primary tracking-tight">ZERO_STATE</span>
          </div>
          <div className="flex flex-col border-l border-outline/20 pl-4">
            <span className="font-label text-[9px] text-outline uppercase tracking-[0.2em] mb-1">Protocol</span>
            <span className="font-headline text-lg text-primary tracking-tight">X-AES-512</span>
          </div>
        </div>
      </div>
    </div>
  );
}
