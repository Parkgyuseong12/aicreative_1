import express from 'express';
import { crawlNaverBlog, getLastCrawlTime } from '../services/crawlerService.js';
import { analyzePatterns } from '../services/analysisService.js';
import { getStoredTitles } from '../services/crawlerService.js';

const router = express.Router();

/**
 * POST /api/crawl/refresh
 * 크롤링 강제 실행
 */
router.post('/refresh', async (req, res) => {
  try {
    const { category = 'fashion' } = req.body;

    if (!['fashion', 'beauty'].includes(category)) {
      return res.status(400).json({ error: '카테고리는 fashion 또는 beauty여야 합니다' });
    }

    console.log(`🔄 수동 크롤링 시작: ${category}`);

    const titles = await crawlNaverBlog(category);

    res.json({
      success: true,
      message: `${category} 카테고리 크롤링 완료`,
      count: titles.length,
      crawledAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('❌ 크롤링 실패:', error);
    res.status(500).json({
      error: '크롤링 중 오류가 발생했습니다',
      message: error.message,
    });
  }
});

/**
 * GET /api/crawl/status
 * 크롤링 상태 조회
 */
router.get('/status', async (req, res) => {
  try {
    const fashionLastCrawl = await getLastCrawlTime('fashion');
    const beautyLastCrawl = await getLastCrawlTime('beauty');

    res.json({
      fashion: {
        lastCrawledAt: fashionLastCrawl,
        needsRefresh: !fashionLastCrawl ||
          (Date.now() - new Date(fashionLastCrawl).getTime()) / (1000 * 60 * 60) >= 1,
      },
      beauty: {
        lastCrawledAt: beautyLastCrawl,
        needsRefresh: !beautyLastCrawl ||
          (Date.now() - new Date(beautyLastCrawl).getTime()) / (1000 * 60 * 60) >= 1,
      },
    });
  } catch (error: any) {
    console.error('❌ 상태 조회 실패:', error);
    res.status(500).json({
      error: '상태 조회 중 오류가 발생했습니다',
      message: error.message,
    });
  }
});

/**
 * GET /api/patterns
 * 현재 제목 패턴 분석 결과 조회
 */
router.get('/patterns', async (req, res) => {
  try {
    const categoryParam = (req.query.category as string) || 'fashion';

    if (!['fashion', 'beauty'].includes(categoryParam)) {
      return res.status(400).json({ error: '카테고리는 fashion 또는 beauty여야 합니다' });
    }

    const category = categoryParam as 'fashion' | 'beauty';

    const titles = await getStoredTitles(category);
    const patterns = analyzePatterns(titles);

    res.json({
      category,
      patterns,
      sampleSize: titles.length,
      analyzedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error('❌ 패턴 분석 실패:', error);
    res.status(500).json({
      error: '패턴 분석 중 오류가 발생했습니다',
      message: error.message,
    });
  }
});

export default router;
