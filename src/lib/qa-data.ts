import fs from 'fs';
import path from 'path';
import Papa from 'papaparse';

const DATA_DIR = path.join(process.cwd(), 'data');

export interface QAEntry {
  question: string;
  answer: string;
  source_act: string;
  section_number: string;
  circular_ref: string;
}

export interface Circular {
  circular_id: string;
  title: string;
  date: string;
  summary: string;
  supersedes: string;
  active: boolean;
}

export function getQADataset(): QAEntry[] {
  const filePath = path.join(DATA_DIR, 'compliance_qa_dataset.csv');
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const { data } = Papa.parse(fileContent, {
    header: true,
    skipEmptyLines: true,
  });
  return (data as QAEntry[]).slice(0, 10);
}

export function getGSTCirculars(): Circular[] {
  const filePath = path.join(DATA_DIR, 'gst_circulars_index.json');
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const circulars: Circular[] = JSON.parse(fileContent);

  // Handle supersession
  const supersededIds = new Set(
    circulars
      .map(c => c.supersedes)
      .filter(id => id && id.trim() !== '')
  );

  return circulars.map(c => ({
    ...c,
    active: !supersededIds.has(c.circular_id)
  }));
}
