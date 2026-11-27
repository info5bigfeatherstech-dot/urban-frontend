import apiClient from "@/lib/axios";
import { Builder, Article, Testimonial, StatItem } from "@/types/content";
import { RecommendedInsight } from "@/types/insight";

async function safeGetList<T>(url: string): Promise<T[]> {
  try {
    const response = await apiClient.get<T[]>(url);
    return response.data;
  } catch {
    return [];
  }
}

export const contentService = {
  getFeaturedBuilders: () => safeGetList<Builder>("/content/builders"),
  getLatestArticles: () => safeGetList<Article>("/content/articles"),
  getTestimonials: () => safeGetList<Testimonial>("/content/testimonials"),
  getWhyUsStats: () => safeGetList<StatItem>("/content/stats"),
  getRecommendedInsights: () => safeGetList<RecommendedInsight>("/content/insights"),
};
