import React from "react";
import { RFIEntry, DashboardMetrics, ChartData } from "../types";
import { Printer, Download, X } from "lucide-react";
import { format } from "date-fns";

interface WeeklyReportProps {
  data: RFIEntry[];
  metrics: DashboardMetrics;
  countryData: ChartData[];
  systemData: ChartData[];
  aiInsight: string | null;
  onClose: () => void;
}

export default function WeeklyReport({ 
  data, 
  metrics, 
  countryData, 
  systemData, 
  aiInsight,
  onClose 
}: WeeklyReportProps) {
  const today = format(new Date(), "yyyy-MM-dd");
  
  const handlePrint = () => {
    window.print();
  };

  const top3Countries = countryData.slice(0, 3);
  const top5Systems = systemData.slice(0, 5);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 overflow-y-auto py-10 no-print">
      <div className="max-w-5xl mx-auto px-6">
        <div className="bg-white rounded-t-xl p-4 flex items-center justify-between border-b border-slate-100 shadow-xl">
          <div className="flex items-center gap-3">
            <span className="font-bold text-slate-800">주간 RFI 대응 보고서 프리뷰</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-md"
            >
              <Printer className="w-4 h-4" />
              인쇄 / PDF 저장
            </button>
            <button
              onClick={onClose}
              className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* A4 Report Content */}
        <div className="report-container p-[20mm] print-only bg-white text-slate-900 shadow-2xl">
          <div className="text-center mb-10">
            <h1 className="text-3xl font-black text-slate-900 mb-2 border-b-4 border-slate-900 inline-block px-4 pb-2">
              주간 RFI 대응 현황 보고서
            </h1>
            <div className="flex justify-center gap-4 text-sm text-slate-500 mt-4 font-medium">
              <span>분석 기간: 상시 데이터 기준</span>
              <span>|</span>
              <span>작성일: {today}</span>
            </div>
          </div>

          <section className="mb-8">
            <h2 className="text-lg font-bold border-l-4 border-blue-800 pl-3 mb-4 flex items-center gap-2">
              1. 핵심 지표 요약
            </h2>
            <table className="w-full border-collapse border border-slate-300 text-sm">
              <thead className="bg-[#1B365D] text-white">
                <tr>
                  <th className="border border-slate-300 p-3 font-bold">전체 질의</th>
                  <th className="border border-slate-300 p-3 font-bold">회신 완료율</th>
                  <th className="border border-slate-300 p-3 font-bold">평균 소요일수</th>
                  <th className="border border-slate-300 p-3 font-bold">기한임박 건수</th>
                </tr>
              </thead>
              <tbody className="text-center">
                <tr className="bg-slate-50 font-bold text-lg">
                  <td className="border border-slate-300 p-4">{metrics.totalCount}건</td>
                  <td className="border border-slate-300 p-4">{metrics.completionRate.toFixed(1)}%</td>
                  <td className="border border-slate-300 p-4">{metrics.avgProcessingDays.toFixed(1)}일</td>
                  <td className="border border-slate-300 p-4 text-rose-600">{metrics.dueSoonCount}건</td>
                </tr>
              </tbody>
            </table>
          </section>

          <div className="grid grid-cols-2 gap-8 mb-8">
            <section>
              <h2 className="text-lg font-bold border-l-4 border-blue-800 pl-3 mb-4">
                2. 국가별 질의 상위 3개국
              </h2>
              <table className="w-full border-collapse border border-slate-300 text-sm">
                <thead className="bg-[#1B365D] text-white">
                  <tr>
                    <th className="border border-slate-300 p-2">국가명</th>
                    <th className="border border-slate-300 p-2">건수</th>
                    <th className="border border-slate-300 p-2">비율</th>
                  </tr>
                </thead>
                <tbody className="text-center">
                  {top3Countries.map((c, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                      <td className="border border-slate-300 p-2">{c.name}</td>
                      <td className="border border-slate-300 p-2">{c.value}건</td>
                      <td className="border border-slate-300 p-2">{((c.value / metrics.totalCount) * 100).toFixed(1)}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>

            <section>
              <h2 className="text-lg font-bold border-l-4 border-blue-800 pl-3 mb-4">
                3. 대상체계별 상위 5개
              </h2>
              <table className="w-full border-collapse border border-slate-300 text-sm">
                <thead className="bg-[#1B365D] text-white">
                  <tr>
                    <th className="border border-slate-300 p-2">순위</th>
                    <th className="border border-slate-300 p-2">체계명</th>
                    <th className="border border-slate-300 p-2">건수</th>
                  </tr>
                </thead>
                <tbody className="text-center">
                  {top5Systems.map((s, i) => (
                    <tr key={i} className={i % 2 === 0 ? "bg-white" : "bg-slate-50"}>
                      <td className="border border-slate-300 p-2">{i + 1}위</td>
                      <td className="border border-slate-300 p-2">{s.name}</td>
                      <td className="border border-slate-300 p-2">{s.value}건</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          </div>

          <section className="mb-8">
            <h2 className="text-lg font-bold border-l-4 border-blue-800 pl-3 mb-4">
              4. EL·보안 검토 및 소요 기간 현황
            </h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-slate-50 p-4 border border-slate-200 rounded text-center">
                <p className="text-xs text-slate-500 mb-1">EL검토 대상</p>
                <p className="text-xl font-bold">{metrics.elReviewCount}건</p>
              </div>
              <div className="bg-slate-50 p-4 border border-slate-200 rounded text-center">
                <p className="text-xs text-slate-500 mb-1">기한 임박 미회신</p>
                <p className="text-xl font-bold text-rose-600">{metrics.dueSoonCount}건</p>
              </div>
              <div className="bg-slate-50 p-4 border border-slate-200 rounded text-center">
                <p className="text-xs text-slate-500 mb-1">완료 평균 소요일</p>
                <p className="text-xl font-bold">{metrics.avgProcessingDays.toFixed(1)}일</p>
              </div>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-lg font-bold border-l-4 border-blue-800 pl-3 mb-4">
              5. 종합 분석 및 대응 전략
            </h2>
            <div className="bg-[#f0f4f8] border border-slate-300 p-6 rounded-lg font-medium text-slate-800 leading-relaxed whitespace-pre-wrap">
              {aiInsight || "분석 데이터 로딩 중..."}
            </div>
          </section>

          <div className="mt-20 pt-10 border-t border-slate-200 text-center text-slate-400 text-xs">
            본 보고서는 해외사업관리팀 시스템을 통해 자동 생성되었습니다.
          </div>
        </div>
      </div>
    </div>
  );
}
