import { RFIEntry, DashboardMetrics } from "./types";
import { differenceInDays, isBefore, addDays, startOfDay } from "date-fns";

export function processRawData(rawData: any[]): RFIEntry[] {
  return rawData.map((item) => {
    // Excel date handling (Excel serial number to Date)
    const parseExcelDate = (val: any) => {
      if (typeof val === 'number') {
        // Excel base date is Dec 30, 1899
        return new Date((val - 25569) * 86400 * 1000);
      }
      return val ? new Date(val) : new Date();
    };

    return {
      질의ID: String(item.질의ID || ''),
      접수일: parseExcelDate(item.접수일),
      회신기한: parseExcelDate(item.회신기한),
      고객코드: String(item.고객코드 || ''),
      국가: String(item.국가 || '기타'),
      대상체계: String(item.대상체계 || '미지정'),
      질의유형: String(item.질의유형 || ''),
      담당부서: String(item.담당부서 || ''),
      처리상태: String(item.처리상태 || ''),
      EL검토여부: String(item.EL검토여부 || 'N'),
      보안등급: String(item.보안등급 || ''),
      소요일수: Number(item.소요일수 || 0),
      수정횟수: Number(item.수정횟수 || 0),
    };
  });
}

export function calculateMetrics(data: RFIEntry[]): DashboardMetrics {
  const totalCount = data.length;
  if (totalCount === 0) {
    return {
      totalCount: 0,
      completionRate: 0,
      avgProcessingDays: 0,
      dueSoonCount: 0,
      elReviewCount: 0,
    };
  }

  const completedCount = data.filter(item => item.처리상태 === '완료').length;
  const completionRate = (completedCount / totalCount) * 100;

  const totalProcessingDays = data.reduce((acc, item) => acc + item.소요일수, 0);
  const avgProcessingDays = totalProcessingDays / totalCount;

  const today = startOfDay(new Date());
  const threeDaysLater = addDays(today, 3);
  const dueSoonCount = data.filter(item => {
    const isNotCompleted = item.처리상태 !== '완료';
    const dueDate = new Date(item.회신기한);
    return isNotCompleted && isBefore(dueDate, threeDaysLater);
  }).length;

  const elReviewCount = data.filter(item => item.EL검토여부 === 'Y').length;

  return {
    totalCount,
    completionRate,
    avgProcessingDays,
    dueSoonCount,
    elReviewCount,
  };
}

export function getCountryChartData(data: RFIEntry[]) {
  const countryMap = new Map<string, number>();
  data.forEach(item => {
    countryMap.set(item.국가, (countryMap.get(item.국가) || 0) + 1);
  });

  const sortedCountries = Array.from(countryMap.entries())
    .sort((a, b) => b[1] - a[1]);

  const top7 = sortedCountries.slice(0, 7).map(([name, value]) => ({ name, value }));
  const others = sortedCountries.slice(7).reduce((acc, [_, value]) => acc + value, 0);

  if (others > 0) {
    top7.push({ name: '기타', value: others });
  }

  return top7;
}

export function getSystemChartData(data: RFIEntry[]) {
  const systemMap = new Map<string, number>();
  data.forEach(item => {
    systemMap.set(item.대상체계, (systemMap.get(item.대상체계) || 0) + 1);
  });

  return Array.from(systemMap.entries()).map(([name, value]) => ({ name, value }));
}

export function getDailyInquiryData(data: RFIEntry[]) {
  const dailyMap = new Map<string, number>();
  data.forEach(item => {
    const dateStr = new Date(item.접수일).toISOString().split('T')[0];
    dailyMap.set(dateStr, (dailyMap.get(dateStr) || 0) + 1);
  });

  return Array.from(dailyMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([name, value]) => ({ name, value }));
}
