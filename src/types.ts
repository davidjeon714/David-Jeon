export interface RFIEntry {
  질의ID: string;
  접수일: string | Date;
  회신기한: string | Date;
  고객코드: string;
  국가: string;
  대상체계: string;
  질의유형: string;
  담당부서: string;
  처리상태: string; // '완료', '처리중', '대기' 등
  EL검토여부: string; // 'Y', 'N'
  보안등급: string;
  소요일수: number;
  수정횟수: number;
}

export interface DashboardMetrics {
  totalCount: number;
  completionRate: number;
  avgProcessingDays: number;
  dueSoonCount: number; // 3일 이내 미회신
  elReviewCount: number;
}

export interface ChartData {
  name: string;
  value: number;
}
