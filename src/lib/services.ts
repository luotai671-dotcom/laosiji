import servicesData from '../data/services.json';
import rankingOrderData from '../data/ranking-order.json';

export interface AirportService {
  id: string;
  slug: string;
  name: string;
  featured: boolean;
  tierLabel: string;
  affiliateUrl: string;
  inviteCode: string;
  coupon: string;
  startingPrice: string;
  priceNumeric: number;
  lineType: string;
  protocol: string;
  reviewUrl: string;
  summary: string;
  verificationStatus: string;
  speedTestStatus: string;
  stabilityStatus: string;
  experienceStatus: string;
}

export interface RankedService extends AirportService {
  rank: number;
  displayCoupon: string;
}

const serviceMap = new Map<string, AirportService>(
  (servicesData as AirportService[]).map((item) => [item.id, item])
);

export function getRankedServices(): RankedService[] {
  return rankingOrderData.order
    .map((id, index) => {
      const svc = serviceMap.get(id);
      if (!svc) return null;
      return {
        ...svc,
        rank: index + 1,
        displayCoupon: svc.coupon && svc.coupon.trim() !== '' ? svc.coupon : '暂无优惠码',
      };
    })
    .filter((item): item is RankedService => item !== null);
}

export function getServiceBySlug(slug: string): RankedService | undefined {
  return getRankedServices().find((s) => s.slug === slug);
}

export function getRankingPolicy(): string {
  return rankingOrderData.policy;
}
