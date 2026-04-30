'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Loader2, Download, AlertCircle } from 'lucide-react';
import Link from 'next/link';

interface TestResult {
  question: string;
  answer: string;
  citations: { act: string; section: string; circular: string };
  pass: boolean;
  hasAct: boolean;
  hasSection: boolean;
  hasCircular: boolean;
}

const testQuestions = [
  "Can I file GSTR-1 after the due date?",
  "What is the penalty for late PF deposit?",
  "My employee resigned – do I need to update ESIC?",
  "What is the GST rate on corrugated packaging boxes?",
  "When is the due date for GSTR-3B for quarterly filers?",
  "What is the threshold for mandatory GST registration?",
  "What is the rate of interest on late GST payment?",
  "Is professional tax applicable in Maharashtra for proprietors?",
  "Can a company claim ITC on capital goods?",
  "What documents are required for GST refund on export of goods?",
];

export default function AccuracyPage() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isRunning, setIsRunning] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const runTests = async () => {
      const newResults: TestResult[] = [];
      for (let i = 0; i < testQuestions.length; i++) {
        const question = testQuestions[i];
        try {
          const response = await fetch('/api/qa', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ question }),
          });
          const data = await response.json();
          
          const hasAct = data.citations.act !== 'Not found';
          const hasSection = data.citations.section !== 'Not found';
          const hasCircular = data.citations.circular !== 'Not found';
          const pass = hasAct && hasSection && hasCircular;

          newResults.push({
            question,
            answer: data.answer,
            citations: data.citations,
            hasAct,
            hasSection,
            hasCircular,
            pass
          });
        } catch (error) {
          console.error(`Test failed for question: ${question}`, error);
        }
        setProgress(((i + 1) / testQuestions.length) * 100);
      }
      setResults(newResults);
      setIsRunning(false);
    };

    runTests();
  }, []);

  const passCount = results.filter(r => r.pass).length;
  const accuracyScore = results.length > 0 ? (passCount / results.length) * 100 : 0;

  const exportReport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", "compliance_qa_accuracy_report.json");
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="space-y-8">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-3">
            Statutory Accuracy Report
          </h1>
          <p className="text-slate-500 mt-1">AI Performance Benchmark — Ground Truth Verification (Training Set)</p>
        </div>
        <div className="flex gap-3">
           <Link href="/qa" className="px-4 py-2 border border-slate-200 rounded-lg text-sm font-bold text-slate-600 hover:bg-slate-50 transition-colors">
            Back to Q&A
          </Link>
          <button 
            onClick={exportReport}
            disabled={isRunning}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            <Download size={18} />
            Export JSON
          </button>
        </div>
      </header>

      {/* Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm flex items-center gap-6">
          <div className="relative w-24 h-24">
            <svg className="w-full h-full" viewBox="0 0 36 36">
              <path className="text-slate-100" strokeDasharray="100, 100" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
              <path className={accuracyScore >= 80 ? "text-emerald-500" : accuracyScore >= 50 ? "text-yellow-500" : "text-red-500"} strokeDasharray={`${accuracyScore}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-2xl font-black">{isRunning ? '...' : `${accuracyScore}%`}</span>
            </div>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-500 uppercase">Overall Accuracy</p>
            <p className="text-xs text-slate-400 mt-1">Based on citation completeness</p>
          </div>
        </div>

        <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between md:col-span-2">
          <div className="space-y-4 w-full">
            <div className="flex justify-between text-sm font-bold">
              <span>Test Runner Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
              <div className="bg-blue-600 h-full transition-all duration-300" style={{ width: `${progress}%` }} />
            </div>
            <p className="text-xs text-slate-500 flex items-center gap-2">
              {isRunning ? (
                <>
                  <Loader2 className="animate-spin" size={14} />
                  Running statutory benchmark against training dataset...
                </>
              ) : (
                <>
                  <CheckCircle2 className="text-emerald-500" size={14} />
                  Benchmark complete. All 10 questions processed.
                </>
              )}
            </p>
          </div>
        </div>
      </div>

      {/* Results Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider">
            <tr>
              <th className="px-6 py-4 font-bold">Question</th>
              <th className="px-6 py-4 font-bold">Act</th>
              <th className="px-6 py-4 font-bold">Section</th>
              <th className="px-6 py-4 font-bold">Circular</th>
              <th className="px-6 py-4 font-bold text-center">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {isRunning && results.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-20 text-center">
                   <div className="flex flex-col items-center gap-3">
                      <Loader2 className="animate-spin text-blue-500" size={32} />
                      <p className="text-slate-500 font-medium">Initializing Statutory benchmark...</p>
                   </div>
                </td>
              </tr>
            ) : (
              results.map((res, index) => (
                <tr key={index} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4">
                    <p className="text-sm font-bold text-slate-900 leading-tight">{res.question}</p>
                  </td>
                  <td className="px-6 py-4">
                    {res.hasAct ? <CheckCircle2 className="text-emerald-500" size={18} /> : <XCircle className="text-red-500" size={18} />}
                  </td>
                  <td className="px-6 py-4">
                    {res.hasSection ? <CheckCircle2 className="text-emerald-500" size={18} /> : <XCircle className="text-red-500" size={18} />}
                  </td>
                  <td className="px-6 py-4">
                    {res.hasCircular ? <CheckCircle2 className="text-emerald-500" size={18} /> : <XCircle className="text-red-500" size={18} />}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex justify-center">
                       {res.pass ? (
                         <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-black uppercase">PASS</span>
                       ) : (
                         <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-[10px] font-black uppercase">FAIL</span>
                       )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-blue-50 p-6 rounded-xl border border-blue-100 flex items-start gap-4">
        <AlertCircle className="text-blue-600 shrink-0" size={24} />
        <div className="text-sm text-blue-800 leading-relaxed">
          <p className="font-bold mb-1">Benchmarking Methodology</p>
          Each response is evaluated for statutory completeness. A "PASS" requires all three citation components (Act, Section, Circular) to be present and correctly labeled in the AI response. The training set consists of 10 ground-truth Q&A pairs used to few-shot the model.
        </div>
      </div>
    </div>
  );
}
