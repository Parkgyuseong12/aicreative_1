import express from 'express';
import type { GenerateTitleRequest, GenerateTitleResponse, TrendingTitlesResponse } from '../types.js';
import { getStoredTitles, shouldRefresh, crawlNaverBlog } from '../services/crawlerService.js';
import { generateTitles } from '../services/aiService.js';

const router = express.Router();

/**
 * POST /api/titles/generate
 * 키워드로 블로그 제목 생성
 */
router.post('/generate', async (req, res) => {
  try {
    const { keyword, count = 10, category = 'fashion' }: GenerateTitleRequest = req.body;

    // 유효성 검사
    if (!keyword || keyword.trim().length === 0) {
      return res.status(400).json({ error: '키워드를 입력해주세요' });
    }

    if (!['fashion', 'beauty'].includes(category)) {
      return res.status(400).json({ error: '카테고리는 fashion 또는 beauty여야 합니다' });
    }

    if (count < 1 || count > 20) {
      return res.status(400).json({ error: '생성 개수는 1~20 사이여야 합니다' });
    }

    console.log(`📝 제목 생성 요청: "${keyword}" (${category}, ${count}개)`);

    // 1. 최신 데이터가 필요한 경우 크롤링
    if (await shouldRefresh(category)) {
      console.log('🔄 데이터가 오래되었습니다. 크롤링 시작...');
      try {
        await crawlNaverBlog(category);
      } catch (error) {
        console.error('⚠️  크롤링 실패, 기존 데이터 사용:', error);
      }
    }

    // 2. 저장된 제목 데이터 로드
    const recentTitles = await getStoredTitles(category);

    if (recentTitles.length === 0) {
      return res.status(503).json({
        error: '제목 데이터를 가져올 수 없습니다. 잠시 후 다시 시도해주세요.',
      });
    }

    // 3. AI로 제목 생성
    const { titles, patterns } = await generateTitles(keyword, category, recentTitles, count);

    // 4. 응답
    const response: GenerateTitleResponse = {
      titles,
      generatedAt: new Date().toISOString(),
      sourcePatterns: patterns,
    };

    res.json(response);
  } catch (error: any) {
    console.error('❌ 제목 생성 실패:', error);
    res.status(500).json({
      error: '제목 생성 중 오류가 발생했습니다',
      message: error.message,
    });
  }
});

/**
 * GET /api/titles/trending
 * 현재 인기 있는 블로그 제목 조회
 */
router.get('/trending', async (req, res) => {
  try {
    const categoryParam = (req.query.category as string) || 'fashion';
    const limit = parseInt(req.query.limit as string) || 20;

    if (!['fashion', 'beauty'].includes(categoryParam)) {
      return res.status(400).json({ error: '카테고리는 fashion 또는 beauty여야 합니다' });
    }

    const category = categoryParam as 'fashion' | 'beauty';

    // 최신 데이터가 필요한 경우 크롤링
    if (await shouldRefresh(category)) {
      console.log('🔄 인기 제목 업데이트 중...');
      try {
        await crawlNaverBlog(category);
      } catch (error) {
        console.error('⚠️  크롤링 실패, 기존 데이터 사용:', error);
      }
    }

    const titles = await getStoredTitles(category);
    const limitedTitles = titles.slice(0, limit);

    const response: TrendingTitlesResponse = {
      titles: limitedTitles,
      totalCount: titles.length,
      lastCrawledAt: titles.length > 0 ? titles[0].crawledAt : null,
    };

    res.json(response);
  } catch (error: any) {
    console.error('❌ 인기 제목 조회 실패:', error);
    res.status(500).json({
      error: '인기 제목 조회 중 오류가 발생했습니다',
      message: error.message,
    });
  }
});

export default router;
