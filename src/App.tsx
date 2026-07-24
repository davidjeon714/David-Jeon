import { useState, useMemo, useEffect } from "react";
import { 
  Users, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  FileSearch,
  LayoutDashboard,
  BarChart3,
  Globe2,
  FileSpreadsheet,
  FileText
} from "lucide-react";
import { RFIEntry } from "./types";
import { 
  calculateMetrics, 
  getCountryChartData, 
  getSystemChartData, 
  getDailyInquiryData 
} from "./utils";
import MetricCard from "./components/MetricCard";
import FileUploader from "./components/FileUploader";
import { 
  DailyInquiryChart, 
  CountryInquiryChart, 
  SystemInquiryChart 
} from "./components/InquiryCharts";
import AIInsight from "./components/AIInsight";
import WeeklyReport from "./components/WeeklyReport";

export default function App() {
  const [data, setData] = useState<RFIEntry[]>([]);
  const [showReport, setShowReport] = useState(false);
  const [insight, setInsight] = useState<string | null>(null);
  const [insightLoading, setInsightLoading] = useState(false);
  const [insightError, setInsightError] = useState<string | null>(null);

  const metrics = useMemo(() => calculateMetrics(data), [data]);
  const countryData = useMemo(() => getCountryChartData(data), [data]);
  const systemData = useMemo(() => getSystemChartData(data), [data]);
  const dailyData = useMemo(() => getDailyInquiryData(data), [data]);

  const aiSummary = useMemo(() => {
    if (data.length === 0) return "";
    return `
      총 질의 건수: ${metrics.totalCount}건
      회신 완료율: ${metrics.completionRate.toFixed(1)}%
      평균 소요일수: ${metrics.avgProcessingDays.toFixed(1)}일
      기한 임박(3일내): ${metrics.dueSoonCount}건
      EL검토 대상: ${metrics.elReviewCount}건
      주요 국가: ${countryData.slice(0, 3).map(c => `${c.name}(${c.value})`).join(", ")}
    `;
  }, [data, metrics, countryData]);

  useEffect(() => {
    if (!aiSummary) {
      setInsight(null);
      return;
    }

    const fetchInsight = async () => {
      setInsightLoading(true);
      setInsightError(null);
      try {
        const response = await fetch("/api/ai-insight", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ summary: aiSummary }),
        });

        if (!response.ok) throw new Error("AI 인사이트 생성 실패");
        const resData = await response.json();
        setInsight(resData.insight);
      } catch (err: any) {
        setInsightError(err.message);
      } finally {
        setInsightLoading(false);
      }
    };

    fetchInsight();
  }, [aiSummary]);

  return (
    <div className="min-h-screen bg-slate-50 font-['Malgun_Gothic',_sans-serif]">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-900 to-blue-800 text-white py-8 px-6 shadow-lg no-print">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="bg-white/10 p-3 rounded-xl backdrop-blur-sm">
              <LayoutDashboard className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">해외 기술질의(RFI) 대응 현황</h1>
              <p className="text-blue-100 text-sm opacity-80">해외사업관리팀 업무 보고용 대시보드</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs uppercase tracking-widest text-blue-200 opacity-60">System Status</p>
            <p className="text-sm font-medium">데이터 실시간 분석 모드 활성</p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto py-8 px-6 no-print">
        {data.length === 0 ? (
          <div className="max-w-2xl mx-auto pt-12">
            <FileUploader onDataLoaded={setData} />
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in duration-700">
            {/* Action Bar */}
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-blue-600" />
                종합 분석 현황
              </h2>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setShowReport(true)}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-bold transition-all shadow-md"
                >
                  <FileText className="w-4 h-4" />
                  🚀 주간 보고서 생성하기
                </button>
                <button 
                  onClick={() => setData([])}
                  className="flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600 transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  새 데이터 업로드
                </button>
              </div>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <MetricCard 
                title="전체 질의 건수" 
                value={metrics.totalCount} 
                unit="건"
                icon={FileSearch} 
                color="bg-slate-800"
              />
              <MetricCard 
                title="회신 완료율" 
                value={metrics.completionRate.toFixed(1)} 
                unit="%"
                icon={CheckCircle} 
                color="bg-blue-600"
              />
              <MetricCard 
                title="평균 소요일수" 
                value={metrics.avgProcessingDays.toFixed(1)} 
                unit="일"
                icon={Clock} 
                color="bg-emerald-600"
              />
              <MetricCard 
                title="기한 임박 미회신" 
                value={metrics.dueSoonCount} 
                unit="건"
                icon={AlertTriangle} 
                color="bg-rose-600"
              />
              <MetricCard 
                title="EL검토 대상" 
                value={metrics.elReviewCount} 
                unit="건"
                icon={Users} 
                color="bg-indigo-600"
              />
            </div>

            {/* AI Insight Section */}
            <AIInsight insight={insight} loading={insightLoading} error={insightError} />

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="lg:col-span-2">
                <DailyInquiryChart data={dailyData} />
              </div>
              <CountryInquiryChart data={countryData} />
              <SystemInquiryChart data={systemData} />
            </div>

            {/* Raw Data Preview (Optional but helpful for reports) */}
            <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-100 flex items-center justify-between">
                <h3 className="font-bold text-slate-800 flex items-center gap-2">
                  <Globe2 className="w-5 h-5 text-blue-600" />
                  최근 질의 리스트 (상위 10건)
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-500 font-medium">
                    <tr>
                      <th className="px-6 py-3">ID</th>
                      <th className="px-6 py-3">국가</th>
                      <th className="px-6 py-3">대상체계</th>
                      <th className="px-6 py-3">처리상태</th>
                      <th className="px-6 py-3 text-right">소요일수</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.slice(0, 10).map((item, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 transition-colors">
                        <td className="px-6 py-4 font-medium text-slate-900">{item.질의ID}</td>
                        <td className="px-6 py-4">{item.국가}</td>
                        <td className="px-6 py-4">{item.대상체계}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            item.처리상태 === '완료' 
                              ? 'bg-emerald-100 text-emerald-700' 
                              : 'bg-amber-100 text-amber-700'
                          }`}>
                            {item.처리상태}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">{item.소요일수}일</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="py-12 text-center text-slate-400 text-sm no-print">
        <p>© 2024 Overseas Business Management Team. All Rights Reserved.</p>
        <p className="mt-1">AI-Powered Business Intelligence Dashboard</p>
      </footer>

      {showReport && (
        <WeeklyReport 
          data={data}
          metrics={metrics}
          countryData={countryData}
          systemData={systemData}
          aiInsight={insight}
          onClose={() => setShowReport(false)}
        />
      )}
    </div>
  );
}
