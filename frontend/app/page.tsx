'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AlertCircle, CheckCircle2, AlertTriangle, Zap } from 'lucide-react';

interface AnalysisResult {
  risk: 'high' | 'medium' | 'low';
  score: number;
  reasons: string[];
}

export default function PhishingDetector() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const analyze = async () => {
    if (!text.trim()) {
      setError('Please enter email, message or URL to analyze');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('http://localhost:5000/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      if (!res.ok) {
        throw new Error('Failed to analyze content');
      }

      const data = await res.json();
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during analysis');
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'high':
        return 'bg-red-900/20 border-red-800 text-red-200';
      case 'medium':
        return 'bg-yellow-900/20 border-yellow-800 text-yellow-200';
      case 'low':
        return 'bg-green-900/20 border-green-800 text-green-200';
      default:
        return 'bg-slate-900/20 border-slate-800 text-slate-200';
    }
  };

  const getRiskBadge = (risk: string) => {
    switch (risk) {
      case 'high':
        return (
          <div className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-red-500" />
            <span className="font-semibold text-red-400">HIGH RISK</span>
          </div>
        );
      case 'medium':
        return (
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            <span className="font-semibold text-yellow-400">MEDIUM RISK</span>
          </div>
        );
      case 'low':
        return (
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-green-500" />
            <span className="font-semibold text-green-400">LOW RISK</span>
          </div>
        );
      default:
        return null;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 70) return 'text-red-400';
    if (score >= 40) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 70) return 'bg-red-900/20';
    if (score >= 40) return 'bg-yellow-900/20';
    return 'bg-green-900/20';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 py-8 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        {/* Header */}
        <div className="mb-8 space-y-2">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-600/10 border border-red-600/20">
              <Zap className="h-6 w-6 text-red-500" />
            </div>
            <h1 className="text-4xl font-bold text-white">Phishing Detector</h1>
          </div>
          <p className="text-slate-400">Advanced AI-powered security analysis for emails, messages, and URLs</p>
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6">
          {/* Input Section */}
          <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
            <CardHeader>
              <CardTitle className="text-white">Analyze Content</CardTitle>
              <CardDescription>Paste your email, message, or URL below for instant phishing detection</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Paste suspicious email content, message, or URL here..."
                className="w-full rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3 text-white placeholder-slate-500 focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 transition-all resize-none"
                rows={8}
              />

              {error && (
                <div className="flex items-center gap-2 rounded-lg bg-red-900/20 border border-red-800/50 px-4 py-3 text-red-300">
                  <AlertCircle className="h-5 w-5 flex-shrink-0" />
                  <span className="text-sm">{error}</span>
                </div>
              )}

              <div className="flex gap-3">
                <Button
                  onClick={analyze}
                  disabled={loading || !text.trim()}
                  className="flex-1 bg-red-600 hover:bg-red-700 text-white font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                >
                  {loading ? 'Analyzing...' : 'Analyze Now'}
                </Button>
                <Button
                  onClick={() => {
                    setText('');
                    setResult(null);
                    setError(null);
                  }}
                  variant="outline"
                  className="px-6 border-slate-700 text-slate-300 hover:bg-slate-800 hover:text-white"
                >
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Results Section */}
          {result && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-300">
              {/* Risk Level Card */}
              <Card className={`border-2 ${getRiskColor(result.risk)} bg-slate-900/50 backdrop-blur-sm`}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Detection Result</span>
                    {getRiskBadge(result.risk)}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                    <div className="space-y-1">
                      <p className="text-sm text-slate-400">Risk Level</p>
                      <p className="text-lg font-bold capitalize text-slate-100">{result.risk}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-slate-400">Threat Score</p>
                      <div className={`text-3xl font-bold ${getScoreColor(result.score)}`}>
                        {result.score}
                        <span className="text-lg text-slate-400">%</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-slate-400">Status</p>
                      <div className="flex items-center gap-2">
                        <div className="h-3 w-3 rounded-full bg-red-500 animate-pulse"></div>
                        <span className="font-semibold text-slate-200">Analyzed</span>
                      </div>
                    </div>
                  </div>

                  {/* Score Progress Bar */}
                  <div className="mt-6 space-y-2">
                    <div className="flex justify-between text-xs text-slate-400">
                      <span>Low</span>
                      <span>High</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full transition-all duration-500 ${
                          result.score >= 70
                            ? 'bg-gradient-to-r from-red-600 to-red-500'
                            : result.score >= 40
                              ? 'bg-gradient-to-r from-yellow-600 to-yellow-500'
                              : 'bg-gradient-to-r from-green-600 to-green-500'
                        }`}
                        style={{ width: `${result.score}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Detailed Findings */}
              <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Risk Indicators</CardTitle>
                  <CardDescription>Detected phishing patterns and threats</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {result.reasons.length > 0 ? (
                      result.reasons.map((reason, index) => (
                        <div
                          key={index}
                          className="flex items-start gap-3 rounded-lg bg-slate-800/50 border border-slate-700 p-3 transition-all hover:border-slate-600"
                        >
                          <div className="mt-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-600/20 flex-shrink-0">
                            <div className="h-2 w-2 rounded-full bg-red-500"></div>
                          </div>
                          <p className="text-sm text-slate-300 leading-relaxed">{reason}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-400 text-center py-4">No specific risk indicators found</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recommendations */}
              <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
                <CardHeader>
                  <CardTitle className="text-white">Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm text-slate-300">
                    {result.risk === 'high' && (
                      <>
                        <p>🛑 <span className="font-semibold">Do not click any links or download attachments</span></p>
                        <p>🛑 <span className="font-semibold">Do not provide personal or financial information</span></p>
                        <p>🛑 <span className="font-semibold">Report this message to your security team immediately</span></p>
                      </>
                    )}
                    {result.risk === 'medium' && (
                      <>
                        <p>⚠️ <span className="font-semibold">Verify sender through an independent channel</span></p>
                        <p>⚠️ <span className="font-semibold">Check for suspicious links or attachments</span></p>
                        <p>⚠️ <span className="font-semibold">Be cautious before sharing any sensitive information</span></p>
                      </>
                    )}
                    {result.risk === 'low' && (
                      <>
                        <p>✅ <span className="font-semibold">This content appears legitimate</span></p>
                        <p>✅ <span className="font-semibold">Normal email security practices apply</span></p>
                        <p>✅ <span className="font-semibold">Stay alert for any unusual behavior</span></p>
                      </>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Empty State */}
          {!result && !loading && (
            <Card className="border-slate-800 bg-slate-900/50 backdrop-blur-sm">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <div className="mb-4 h-16 w-16 rounded-full bg-slate-800/50 flex items-center justify-center">
                  <AlertCircle className="h-8 w-8 text-slate-500" />
                </div>
                <h3 className="text-lg font-semibold text-slate-300 mb-2">Ready to analyze</h3>
                <p className="text-sm text-slate-500 max-w-sm">
                  Paste any email, message, or URL above to scan for phishing attempts and security threats
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Footer */}
        <div className="mt-12 border-t border-slate-800 pt-8 text-center text-sm text-slate-500">
          <p>Advanced phishing detection powered by machine learning • Results are for informational purposes only</p>
        </div>
      </div>
    </div>
  );
}
