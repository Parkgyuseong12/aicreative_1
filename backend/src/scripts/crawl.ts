/**
 * 크롤링 테스트 스크립트
 *
 * 사용법:
 *   npm run crawl
 */
import dotenv from 'dotenv';
import { crawlNaverBlog } from '../services/crawlerService.js';
import { analyzePatterns } from '../services/analysisService.js';

dotenv.config();

async function main() {
  console.log('🚀 네이버 블로그 크롤링 시작\n');

  try {
    // 패션 카테고리 크롤링
    console.log('📌 패션 카테고리 크롤링 중...');
    const fashionTitles = await crawlNaverBlog('fashion', 30);
    console.log(`✅ 패션: ${fashionTitles.length}개 제목 수집\n`);

    // 패턴 분석
    console.log('📊 패션 제목 패턴 분석 중...');
    const fashionPatterns = analyzePatterns(fashionTitles);
    console.log('분석 결과:', JSON.stringify(fashionPatterns, null, 2));
    console.log('\n샘플 제목 (최대 5개):');
    fashionTitles.slice(0, 5).forEach((title, i) => {
      console.log(`  ${i + 1}. ${title.text}`);
    });

    console.log('\n---\n');

    // 뷰티 카테고리 크롤링
    console.log('📌 뷰티 카테고리 크롤링 중...');
    const beautyTitles = await crawlNaverBlog('beauty', 30);
    console.log(`✅ 뷰티: ${beautyTitles.length}개 제목 수집\n`);

    // 패턴 분석
    console.log('📊 뷰티 제목 패턴 분석 중...');
    const beautyPatterns = analyzePatterns(beautyTitles);
    console.log('분석 결과:', JSON.stringify(beautyPatterns, null, 2));
    console.log('\n샘플 제목 (최대 5개):');
    beautyTitles.slice(0, 5).forEach((title, i) => {
      console.log(`  ${i + 1}. ${title.text}`);
    });

    console.log('\n✅ 크롤링 완료!');
    console.log('\n데이터 저장 위치:');
    console.log('  - backend/data/fashion-titles.json');
    console.log('  - backend/data/beauty-titles.json');
  } catch (error) {
    console.error('❌ 크롤링 실패:', error);
    process.exit(1);
  }
}

main();
