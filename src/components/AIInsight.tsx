import { useState, useEffect } from "react";
import { Sparkles, Loader2, AlertCircle } from "lucide-react";
import { motion } from "motion/react";

interface AIInsightProps {
  insight: string | null;
  loading: boolean;
  error: string | null;
}

export default function AIInsight({ insight, loading, error }: AIInsightProps) {
  if (loading) {
    return (
      <div className="bg-blue-50/50 p-6 rounded-xl border border-blue-100 flex items-center justify-center gap-3">
        <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
        <span className="text-blue-700 font-medium">AI 분석 생성 중...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 p-6 rounded-xl border border-red-100 flex items-center gap-3">
        <AlertCircle className="w-5 h-5 text-red-600" />
        <span className="text-red-700">{error}</span>
      </div>
    );
  }

  if (!insight) return null;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-xl border border-blue-100 shadow-sm"
    >
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-blue-600" />
        <h3 className="text-lg font-bold text-slate-900">AI 현황 분석 인사이트</h3>
      </div>
      <div className="prose prose-blue max-w-none text-slate-700 whitespace-pre-wrap leading-relaxed">
        {insight}
      </div>
    </motion.div>
  );
}
