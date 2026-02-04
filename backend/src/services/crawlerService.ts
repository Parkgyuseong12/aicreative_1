import { chromium } from 'playwright';
import type { BlogTitle } from '../types.js';
import { saveToFile, loadFromFile } from '../utils/fileStorage.js';

const CATEGORY_MAP = {
  fashion: 7,
  beauty: 12,
} as const;

/**
 * 네이버 블로그 패션/뷰티 메인 페이지 크롤링
 */
export async function crawlNaverBlog(
  category: 'fashion' | 'beauty',
  limit: number = 50
): Promise<BlogTitle[]> {
  const categoryNo = CATEGORY_MAP[category];
  const url = `https://m.blog.naver.com/prologue/PrologueList.naver?categoryNo=${categoryNo}`;

  console.log(`🕷️  크롤링 시작: ${category} (${url})`);

  const browser = await chromium.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage({
      userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_6 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.6 Mobile/15E148 Safari/604.1',
    });

    await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

    // 페이지 로딩 대기
    await page.waitForTimeout(2000);

    // 블로그 제목 크롤링
    // 실제 선택자는 네이버 블로그 페이지 구조에 따라 조정 필요
    // @ts-ignore - Playwright evaluate runs in browser context
    const titles = await page.evaluate((maxLimit) => {
      const results: Array<{ text: string; url: string }> = [];

      // 여러 가능한 선택자 시도
      const selectors = [
        'a.list_subject',
        '.item_list a',
        '.list_title',
        'a[href*="/PostView"]',
        '.post_title a',
      ];

      for (const selector of selectors) {
        const elements = document.querySelectorAll(selector);
        if (elements.length > 0) {
          console.log(`Found ${elements.length} elements with selector: ${selector}`);

          elements.forEach((el) => {
            const text = el.textContent?.trim();
            const href = el.getAttribute('href');

            if (text && text.length > 5 && results.length < maxLimit) {
              results.push({
                text: text,
                url: href ? (href.startsWith('http') ? href : `https://m.blog.naver.com${href}`) : '',
              });
            }
          });

          if (results.length > 0) break;
        }
      }

      return results;
    }, limit);

    console.log(`✅ 크롤링 완료: ${titles.length}개 제목 수집`);

    const blogTitles: BlogTitle[] = titles.map((title) => ({
      text: title.text,
      url: title.url,
      crawledAt: new Date().toISOString(),
      category,
    }));

    // 파일에 저장
    await saveToFile(`${category}-titles.json`, blogTitles);

    return blogTitles;
  } catch (error) {
    console.error(`❌ 크롤링 실패 (${category}):`, error);

    // 에러 발생 시 기존 캐시 데이터 로드 시도
    const cached = await loadFromFile<BlogTitle[]>(`${category}-titles.json`);
    if (cached && cached.length > 0) {
      console.log(`📦 캐시된 데이터 반환: ${cached.length}개`);
      return cached;
    }

    throw error;
  } finally {
    await browser.close();
  }
}

/**
 * 저장된 제목 데이터 로드
 */
export async function getStoredTitles(category: 'fashion' | 'beauty'): Promise<BlogTitle[]> {
  const titles = await loadFromFile<BlogTitle[]>(`${category}-titles.json`);
  return titles || [];
}

/**
 * 최근 크롤링 시간 확인
 */
export async function getLastCrawlTime(category: 'fashion' | 'beauty'): Promise<string | null> {
  const titles = await getStoredTitles(category);
  if (titles.length === 0) return null;
  return titles[0].crawledAt;
}

/**
 * 크롤링이 필요한지 확인 (1시간 이상 경과 시)
 */
export async function shouldRefresh(category: 'fashion' | 'beauty'): Promise<boolean> {
  const lastCrawl = await getLastCrawlTime(category);
  if (!lastCrawl) return true;

  const hoursSinceLastCrawl = (Date.now() - new Date(lastCrawl).getTime()) / (1000 * 60 * 60);
  return hoursSinceLastCrawl >= 1;
}
