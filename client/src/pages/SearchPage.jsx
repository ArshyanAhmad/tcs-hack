import React, { useState } from 'react';
import { searchApplications } from '@/services/applications';
import { toast } from '@/components/ui/sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import AddApplicationDialog from '@/components/AddApplicationDialog';

const BRANCH_OPTIONS = [
  'Mechanical',
  'Civil',
  'Electrical',
  'Electronics',
  'Chemical',
  'CSE',
];

const EXAMPLE_CHIPS = [
  { topic: 'Heat Transfer', branch: 'Mechanical' },
  { topic: 'Structural Analysis', branch: 'Civil' },
  { topic: 'Signal Processing', branch: 'Electronics' },
  { topic: 'Reaction Kinetics', branch: 'Chemical' },
];

export const SearchPage = () => {
  const [branch, setBranch] = useState('Mechanical');
  const [topic, setTopic] = useState('Heat Transfer');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchResult, setSearchResult] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Modal for adding a new application live
  const [addDialogOpen, setAddDialogOpen] = useState(false);

  const handleSearch = async (e) => {
    if (e) e.preventDefault();
    if (!topic.trim()) {
      toast.error('Please enter a syllabus topic');
      return;
    }

    setLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      const res = await searchApplications({
        branch,
        topic: topic.trim(),
      });

      if (res && res.success) {
        setSearchResult(res.data);
      } else {
        setError(res?.error || 'Failed to search applications');
      }
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.message ||
          'Unable to connect to semantic search engine'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChipClick = (chip) => {
    setBranch(chip.branch);
    setTopic(chip.topic);
  };

  return (
    <div className="space-y-8">
      {/* Hero Header */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-200 mb-2">
            ✨ Semantic RAG & Vector Mapper
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
            Syllabus to Solutions
          </h1>
          <p className="text-sm text-slate-500 mt-1 max-w-2xl">
            Bridge university theory and industrial reality. Discover how your
            engineering syllabus connects to real-world AI applications, and
            generate buildable student projects.
          </p>
        </div>

        <Button
          onClick={() => setAddDialogOpen(true)}
          variant="outline"
          className="shrink-0 gap-1.5 border-slate-300 shadow-xs hover:bg-slate-50"
        >
          <span>+</span> Add Live Application
        </Button>
      </div>

      {/* Search Input Card */}
      <Card className="border-slate-200 shadow-sm bg-white overflow-hidden">
        <CardContent className="p-6 space-y-4">
          <form onSubmit={handleSearch} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {/* Branch Selector */}
              <div className="md:col-span-1">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Engineering Branch
                </label>
                <select
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full h-11 rounded-lg border border-slate-200 bg-slate-50/50 px-3 text-sm font-medium text-slate-900 shadow-xs focus:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950"
                >
                  {BRANCH_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b} Engineering
                    </option>
                  ))}
                </select>
              </div>

              {/* Topic Input */}
              <div className="md:col-span-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Syllabus Topic or Course Concept
                </label>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. Heat Transfer, Structural Analysis, Signal Processing..."
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="h-11 text-sm bg-slate-50/50 focus:bg-white text-slate-900"
                    required
                  />
                  <Button
                    type="submit"
                    disabled={loading}
                    className="h-11 px-6 bg-slate-900 hover:bg-slate-800 text-white font-medium shrink-0 shadow-sm"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <span className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Analyzing...
                      </span>
                    ) : (
                      'Find AI Opportunities'
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Example Chips */}
            <div className="flex items-center flex-wrap gap-2 pt-1 text-xs text-slate-500">
              <span className="font-medium text-slate-400">Quick examples:</span>
              {EXAMPLE_CHIPS.map((chip) => (
                <button
                  key={chip.topic}
                  type="button"
                  onClick={() => handleChipClick(chip)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border transition-colors cursor-pointer ${
                    topic === chip.topic && branch === chip.branch
                      ? 'bg-slate-900 text-white border-slate-900 font-medium'
                      : 'bg-slate-100/80 hover:bg-slate-200/80 text-slate-700 border-slate-200'
                  }`}
                >
                  <span>{chip.topic}</span>
                  <span className="text-[10px] opacity-70">({chip.branch})</span>
                </button>
              ))}
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-4">
          <Card className="animate-pulse p-6">
            <div className="h-4 w-48 bg-slate-200 rounded mb-3" />
            <div className="h-6 w-3/4 bg-slate-200 rounded mb-2" />
            <div className="h-4 w-full bg-slate-100 rounded" />
          </Card>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse p-5">
                <div className="h-4 w-24 bg-slate-200 rounded mb-2" />
                <div className="h-5 w-full bg-slate-200 rounded mb-2" />
                <div className="h-3 w-1/2 bg-slate-100 rounded" />
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Error Banner */}
      {!loading && error && (
        <Card className="border-red-200 bg-red-50/70 p-6 text-center space-y-3">
          <div className="text-3xl">⚠️</div>
          <h3 className="text-base font-semibold text-red-900">
            Error Performing Semantic Search
          </h3>
          <p className="text-sm text-red-700 max-w-md mx-auto">{error}</p>
          <Button
            variant="outline"
            size="sm"
            onClick={handleSearch}
            className="border-red-300 text-red-800 hover:bg-red-100"
          >
            Retry Search
          </Button>
        </Card>
      )}

      {/* Initial Empty State (Before search) */}
      {!loading && !error && !hasSearched && (
        <Card className="border-dashed border-slate-200 bg-white/50 text-center py-16">
          <CardContent className="space-y-3">
            <div className="text-4xl">🎯</div>
            <h3 className="text-lg font-semibold text-slate-800">
              Ready to Map Your Syllabus to AI
            </h3>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Select your engineering branch, type any course topic, and our
              vector embedding engine will find the closest industrial AI
              counterpart with buildable project ideas.
            </p>
          </CardContent>
        </Card>
      )}

      {/* Search Results */}
      {!loading && !error && hasSearched && searchResult && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* CASE A: No Match Found (Honest Threshold Trigger) */}
          {!searchResult.matched ? (
            <Card className="border-amber-200 bg-amber-50/60 p-8 text-center space-y-3">
              <div className="text-3xl">🔍</div>
              <h3 className="text-lg font-bold text-amber-900">
                No Good Match Found in Knowledge Base
              </h3>
              <p className="text-sm text-amber-800 max-w-lg mx-auto">
                {searchResult.message ||
                  'The entered topic fell below our semantic relevance threshold.'}
              </p>
              <p className="text-xs text-amber-700 max-w-md mx-auto pt-1">
                Our AI avoids inventing unsupported facts. If this is an emerging
                topic, you can contribute it directly using the "Add Live
                Application" button above!
              </p>
              <div className="pt-2 flex justify-center gap-2">
                <Button
                  size="sm"
                  onClick={() => setAddDialogOpen(true)}
                  className="bg-amber-800 hover:bg-amber-900 text-white"
                >
                  + Add Application to Knowledge Base
                </Button>
              </div>
            </Card>
          ) : (
            /* CASE B: Match Found (Semantic Match + Grounded LLM Output) */
            <>
              {/* Top Industrial AI Matches */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span>Industrial AI Match</span>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Top Similarity: {(searchResult.best_score * 100).toFixed(1)}%
                    </span>
                  </h2>
                  <span className="text-xs text-slate-400">
                    Grounded in Database Knowledge
                  </span>
                </div>

                <div className="space-y-3">
                  {searchResult.matches?.slice(0, 2).map((match, idx) => (
                    <Card
                      key={match.id || idx}
                      className="border-slate-200 bg-white hover:border-slate-300 transition-all shadow-xs"
                    >
                      <CardContent className="p-5">
                        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                          <div className="space-y-1.5 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-slate-900 text-white">
                                {match.branch}
                              </span>
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-violet-50 text-violet-700 border border-violet-200">
                                ⚡ {match.ai_technique}
                              </span>
                              <span className="text-xs font-mono text-slate-400">
                                Match: {(match.score * 100).toFixed(1)}%
                              </span>
                            </div>
                            <h3 className="text-base font-bold text-slate-900">
                              {match.title}
                            </h3>
                            <p className="text-sm text-slate-600 leading-relaxed">
                              {match.description}
                            </p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Why This Matches Syllabus (Grounded Explanation) */}
              <Card className="border-indigo-100 bg-gradient-to-br from-indigo-50/50 via-white to-slate-50 shadow-xs">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-indigo-600 animate-pulse" />
                    <CardTitle className="text-base font-bold text-indigo-950">
                      Why This Matches "{topic}" ({branch})
                    </CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  {searchResult.explanation ? (
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {searchResult.explanation}
                    </p>
                  ) : (
                    <p className="text-xs text-slate-500 italic">
                      AI connection explanation is currently unavailable.
                      Semantic vector matches displayed above.
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Student Project Ideas */}
              <div>
                <h3 className="text-base font-bold text-slate-900 mb-3 flex items-center gap-2">
                  <span>🛠️ Recommended Student Project Ideas</span>
                  <span className="text-xs font-normal text-slate-500">
                    (Practical, buildable scope)
                  </span>
                </h3>

                {searchResult.project_ideas &&
                searchResult.project_ideas.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {searchResult.project_ideas.map((proj, idx) => {
                      const diffColor =
                        proj.difficulty?.toLowerCase() === 'beginner'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : proj.difficulty?.toLowerCase() === 'advanced'
                          ? 'bg-violet-50 text-violet-700 border-violet-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200';

                      return (
                        <Card
                          key={idx}
                          className="border-slate-200 bg-white flex flex-col justify-between shadow-xs hover:shadow-sm transition-all"
                        >
                          <CardContent className="p-5 space-y-3">
                            <div className="flex items-center justify-between">
                              <span
                                className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${diffColor}`}
                              >
                                {proj.difficulty || 'Intermediate'}
                              </span>
                              <span className="text-xs font-mono text-slate-400">
                                #{idx + 1}
                              </span>
                            </div>

                            <h4 className="text-sm font-bold text-slate-900 leading-snug">
                              {proj.title}
                            </h4>

                            <div className="pt-2 border-t border-slate-100 text-xs">
                              <span className="font-semibold text-slate-500 block mb-0.5">
                                Recommended Stack / Tools:
                              </span>
                              <span className="font-mono text-slate-700 bg-slate-50 px-2 py-1 rounded block truncate">
                                {proj.tools}
                              </span>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                ) : (
                  <Card className="p-6 text-center text-sm text-slate-400 border-dashed">
                    No custom project ideas generated for this query.
                  </Card>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {/* Add Application Modal */}
      <AddApplicationDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        onSuccess={(newApp) => {
          // Pre-fill search with the newly added app's branch and title to test immediately!
          setBranch(newApp.branch);
          setTopic(newApp.title);
        }}
      />
    </div>
  );
};

export default SearchPage;
