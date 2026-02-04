import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, '../../data');

/**
 * 데이터 디렉토리가 존재하는지 확인하고 없으면 생성
 */
async function ensureDataDir() {
  try {
    await fs.access(DATA_DIR);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

/**
 * 파일에 데이터 저장
 */
export async function saveToFile<T>(filename: string, data: T): Promise<void> {
  await ensureDataDir();
  const filePath = path.join(DATA_DIR, filename);
  const json = JSON.stringify(data, null, 2);
  await fs.writeFile(filePath, json, 'utf-8');
  console.log(`💾 저장 완료: ${filename}`);
}

/**
 * 파일에서 데이터 로드
 */
export async function loadFromFile<T>(filename: string): Promise<T | null> {
  try {
    await ensureDataDir();
    const filePath = path.join(DATA_DIR, filename);
    const json = await fs.readFile(filePath, 'utf-8');
    return JSON.parse(json) as T;
  } catch (error) {
    console.log(`📂 파일 로드 실패 또는 존재하지 않음: ${filename}`);
    return null;
  }
}

/**
 * 파일 존재 여부 확인
 */
export async function fileExists(filename: string): Promise<boolean> {
  try {
    const filePath = path.join(DATA_DIR, filename);
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}
