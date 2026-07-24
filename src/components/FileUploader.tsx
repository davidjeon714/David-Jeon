import React, { useState, useCallback } from "react";
import { Upload, FileText, CheckCircle2 } from "lucide-react";
import * as XLSX from "xlsx";
import { processRawData } from "../utils";
import { RFIEntry } from "../types";

interface FileUploaderProps {
  onDataLoaded: (data: RFIEntry[]) => void;
}

export default function FileUploader({ onDataLoaded }: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [count, setCount] = useState<number | null>(null);

  const handleFile = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const bstr = e.target?.result;
      const workbook = XLSX.read(bstr, { type: "binary" });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const data = XLSX.utils.sheet_to_json(worksheet);
      
      const processed = processRawData(data);
      setFileName(file.name);
      setCount(processed.length);
      onDataLoaded(processed);
    };
    reader.readAsBinaryString(file);
  }, [onDataLoaded]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  return (
    <div className="bg-white p-8 rounded-xl shadow-sm border border-slate-100">
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={onDrop}
        className={`border-2 border-dashed rounded-lg p-10 flex flex-col items-center justify-center transition-colors ${
          isDragging ? "border-blue-500 bg-blue-50" : "border-slate-200 hover:border-blue-400"
        }`}
      >
        <div className="bg-blue-100 p-4 rounded-full mb-4">
          <Upload className="w-8 h-8 text-blue-600" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">Excel 파일을 업로드하세요</h3>
        <p className="text-slate-500 text-sm mb-6 text-center">
          파일을 이곳에 끌어다 놓거나 아래 버튼을 클릭하여 선택하세요
        </p>
        
        <label className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium cursor-pointer transition-colors">
          파일 선택
          <input
            type="file"
            className="hidden"
            accept=".xlsx, .xls"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
        </label>

        {fileName && (
          <div className="mt-8 flex items-center gap-3 p-4 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100 animate-in fade-in slide-in-from-top-2">
            <FileText className="w-5 h-5" />
            <div className="text-sm font-medium">
              <span className="font-bold">{fileName}</span> 업로드 완료
              <div className="flex items-center gap-1 text-xs opacity-80">
                <CheckCircle2 className="w-3 h-3" />
                총 {count}건의 질의 데이터가 로드되었습니다
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
