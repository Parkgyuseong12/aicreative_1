import { useState } from 'react';
import type { GenerateTitleRequest, GenerateTitleResponse } from '../types/blog';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001';

export function BlogTitleGenerator() {
  const [keyword, setKeyword] = useState('');
  const [category, setCategory] = useState<'fashion' | 'beauty'>('fashion');
  const [count, setCount] = useState(10);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<GenerateTitleResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleGenerate = async () => {
    if (!keyword.trim()) {
      setError('키워드를 입력해주세요');
      return;
    }

    setLoading(true);
    setError(null);
    setResponse(null);

    try {
      const requestBody: GenerateTitleRequest = {
        keyword: keyword.trim(),
        category,
        count,
      };

      const res = await fetch(`${API_BASE_URL}/api/titles/generate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || '제목 생성에 실패했습니다');
      }

      const data: GenerateTitleResponse = await res.json();
      setResponse(data);
    } catch (err: any) {
      setError(err.message || '제목 생성 중 오류가 발생했습니다');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('복사 실패:', err);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleGenerate();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-12 px-4">
      <div className="max-w-5xl mx-auto">
        {/* 헤더 */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            네이버 블로그 제목 생성기
          </h1>
          <p className="text-gray-600 text-lg">
            AI가 현재 네이버 메인에 노출된 인기 제목 스타일을 분석해서 최적화된 제목을 만들어드립니다
          </p>
        </div>

        {/* 입력 폼 */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          {/* 카테고리 선택 */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-3">
              카테고리
            </label>
            <div className="flex gap-4">
              <button
                className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
                  category === 'fashion'
                    ? 'bg-blue-500 text-white shadow-md scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                onClick={() => setCategory('fashion')}
              >
                👗 패션
              </button>
              <button
                className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
                  category === 'beauty'
                    ? 'bg-pink-500 text-white shadow-md scale-105'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                onClick={() => setCategory('beauty')}
              >
                💄 뷰티
              </button>
            </div>
          </div>

          {/* 키워드 입력 */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-3">
              키워드
            </label>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="예: 겨울 코디, 립스틱 추천, 스킨케어 루틴"
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none text-lg"
            />
          </div>

          {/* 생성 개수 */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-3">
              생성 개수: {count}개
            </label>
            <input
              type="range"
              min="5"
              max="15"
              step="1"
              value={count}
              onChange={(e) => setCount(parseInt(e.target.value))}
              className="w-full"
            />
            <div className="flex justify-between text-sm text-gray-500 mt-1">
              <span>5개</span>
              <span>15개</span>
            </div>
          </div>

          {/* 생성 버튼 */}
          <button
            onClick={handleGenerate}
            disabled={!keyword.trim() || loading}
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 text-white py-4 rounded-lg font-bold text-lg hover:from-blue-600 hover:to-purple-700 disabled:from-gray-300 disabled:to-gray-400 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
          >
            {loading ? '생성 중...' : '제목 생성하기'}
          </button>

          {/* 에러 메시지 */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* 생성된 제목 결과 */}
        {response && response.titles.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">
                생성된 제목 ({response.titles.length}개)
              </h2>
              <span className="text-sm text-gray-500">
                클릭하여 복사
              </span>
            </div>

            {/* 제목 목록 */}
            <div className="space-y-3">
              {response.titles.map((title, index) => (
                <div
                  key={index}
                  className="group relative p-4 border-2 border-gray-100 rounded-lg hover:border-blue-300 hover:bg-blue-50 cursor-pointer transition-all"
                  onClick={() => handleCopy(title.text, index)}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="flex items-center justify-center w-7 h-7 bg-blue-500 text-white rounded-full text-sm font-bold">
                          {index + 1}
                        </span>
                        <span className="text-lg font-medium text-gray-800">
                          {title.text}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-500 ml-9">
                        <span className="px-2 py-1 bg-gray-100 rounded">
                          {title.pattern}
                        </span>
                        <span>신뢰도: {(title.confidence * 100).toFixed(0)}%</span>
                      </div>
                    </div>

                    {/* 복사 아이콘 */}
                    <div className="ml-4">
                      {copiedIndex === index ? (
                        <span className="text-green-500 font-medium">✓ 복사됨</span>
                      ) : (
                        <span className="text-gray-400 group-hover:text-blue-500">
                          📋
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 패턴 분석 정보 */}
            <div className="mt-8 p-6 bg-gray-50 rounded-lg">
              <h3 className="font-bold text-gray-700 mb-3">
                현재 인기 제목 패턴 분석
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="text-gray-600">평균 길이</div>
                  <div className="font-bold text-lg">{response.sourcePatterns.averageLength}자</div>
                </div>
                <div>
                  <div className="text-gray-600">이모지 사용률</div>
                  <div className="font-bold text-lg">
                    {(response.sourcePatterns.emojiUsageRate * 100).toFixed(0)}%
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">감탄문 비율</div>
                  <div className="font-bold text-lg">
                    {(response.sourcePatterns.structureTypes.exclamation * 100).toFixed(0)}%
                  </div>
                </div>
                <div>
                  <div className="text-gray-600">숫자 포함 비율</div>
                  <div className="font-bold text-lg">
                    {(response.sourcePatterns.structureTypes.numbers * 100).toFixed(0)}%
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="text-gray-600 mb-2">자주 사용되는 단어</div>
                <div className="flex flex-wrap gap-2">
                  {response.sourcePatterns.popularWords.map((word, i) => (
                    <span
                      key={i}
                      className="px-3 py-1 bg-white rounded-full text-sm font-medium"
                    >
                      {word}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
