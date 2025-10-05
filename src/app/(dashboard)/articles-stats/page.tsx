"use client";

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Eye, TrendingUp, FileText } from 'lucide-react';
import { Loader2 } from 'lucide-react';

interface ArticleViewStats {
  slug: string;
  articleId: number;
  viewCount: number;
}

interface ViewStats {
  totalViews: number;
  viewsByArticle: ArticleViewStats[];
}

export default function ArticlesStatsPage() {
  const [stats, setStats] = useState<ViewStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch('/api/articles/stats');
        if (response.ok) {
          const data = await response.json();
          setStats(data);
        }
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">آمار بازدید مقالات</h1>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              کل بازدیدها
            </CardTitle>
            <Eye className="w-5 h-5 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats?.totalViews.toLocaleString('fa-IR') || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              تعداد مقالات با بازدید
            </CardTitle>
            <FileText className="w-5 h-5 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats?.viewsByArticle.length.toLocaleString('fa-IR') || 0}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              میانگین بازدید
            </CardTitle>
            <TrendingUp className="w-5 h-5 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {stats && stats.viewsByArticle.length > 0
                ? Math.round(stats.totalViews / stats.viewsByArticle.length).toLocaleString('fa-IR')
                : 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Top Articles Table */}
      <Card>
        <CardHeader>
          <CardTitle>پربازدیدترین مقالات</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 dark:border-gray-700">
                  <th className="text-right py-3 px-4 font-semibold">رتبه</th>
                  <th className="text-right py-3 px-4 font-semibold">عنوان (slug)</th>
                  <th className="text-right py-3 px-4 font-semibold">تعداد بازدید</th>
                  <th className="text-right py-3 px-4 font-semibold">درصد کل</th>
                </tr>
              </thead>
              <tbody>
                {stats?.viewsByArticle.map((article, index) => (
                  <tr
                    key={article.slug}
                    className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                  >
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold">
                        {index + 1}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <a
                        href={`/articles/${article.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline"
                      >
                        {article.slug}
                      </a>
                    </td>
                    <td className="py-3 px-4 font-semibold">
                      {article.viewCount.toLocaleString('fa-IR')}
                    </td>
                    <td className="py-3 px-4">
                      {stats?.totalViews
                        ? ((article.viewCount / stats.totalViews) * 100).toFixed(1)
                        : 0}%
                    </td>
                  </tr>
                ))}
                {(!stats?.viewsByArticle || stats.viewsByArticle.length === 0) && (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-gray-500">
                      هنوز بازدیدی ثبت نشده است
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
