import { useEffect, useState } from 'react';
import { SectionCard } from '@/components/SectionCard';

type SqlProblem = {
  id: number;
  title: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  description: string;
  sample_schema: Record<string, any[]>;
  initial_query: string;
  solution_query: string;
  explanation: string;
  company_tags: string[];
};

type SqlExecutionResult = {
  success: boolean;
  columns: string[];
  results: any[];
  row_count: number;
  error: string | null;
};

export function SqlPracticePage() {
  const [problems, setProblems] = useState<SqlProblem[]>([]);
  const [selectedProblem, setSelectedProblem] = useState<SqlProblem | null>(null);
  const [userQuery, setUserQuery] = useState('');
  const [executionResult, setExecutionResult] = useState<SqlExecutionResult | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);

  useEffect(() => {
    fetchSqlProblems();
  }, []);

  const fetchSqlProblems = async () => {
    try {
      const res = await fetch('http://127.0.0.1:8000/api/sql/problems');
      const data = await res.json();
      setProblems(data || []);
      if (data && data.length > 0) {
        setSelectedProblem(data[0]);
        setUserQuery(data[0].initial_query);
      }
    } catch (err) {
      console.error('Failed to load SQL problems:', err);
    }
  };

  const handleSelectProblem = (prob: SqlProblem) => {
    setSelectedProblem(prob);
    setUserQuery(prob.initial_query);
    setExecutionResult(null);
  };

  const handleExecuteQuery = async () => {
    if (!selectedProblem) return;
    setIsExecuting(true);
    try {
      const res = await fetch('http://127.0.0.1:8000/api/sql/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          problem_id: selectedProblem.id,
          query: userQuery,
        }),
      });

      const data = await res.json();
      setExecutionResult(data);
    } catch (err) {
      console.error('Failed to execute SQL query:', err);
    } finally {
      setIsExecuting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Banner */}
      <div className="rounded-3xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-400 border border-cyan-500/20">
                SQL Execution Engine
              </span>
              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/20">
                Sandboxed Relational Database
              </span>
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold text-white">Interactive SQL Practice Engine</h2>
            <p className="mt-1 text-sm text-slate-300">
              Practice SELECT, GROUP BY, HAVING, INNER/LEFT Joins, Subqueries, and Window Functions with real relational tables.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Problem Catalog */}
        <div className="lg:col-span-1 space-y-4">
          <SectionCard title="SQL Challenge Catalog" eyebrow="Problems List">
            <div className="space-y-2">
              {problems.map((prob) => {
                const isSelected = selectedProblem?.id === prob.id;
                return (
                  <button
                    key={prob.id}
                    onClick={() => handleSelectProblem(prob)}
                    type="button"
                    className={`w-full rounded-2xl border p-4 text-left transition ${
                      isSelected
                        ? 'border-cyan-500 bg-cyan-500/10 text-white shadow-lg'
                        : 'border-slate-800 bg-slate-950 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-sm text-white">{prob.title}</span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          prob.difficulty === 'Hard'
                            ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                            : prob.difficulty === 'Medium'
                            ? 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                            : 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                        }`}
                      >
                        {prob.difficulty}
                      </span>
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1">
                      {prob.company_tags.map((c) => (
                        <span key={c} className="text-[10px] text-slate-400 bg-slate-900 px-2 py-0.5 rounded-full">
                          {c}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </SectionCard>
        </div>

        {/* Right Column: SQL Editor & Results */}
        <div className="lg:col-span-2 space-y-6">
          {selectedProblem && (
            <>
              <SectionCard title={selectedProblem.title} eyebrow={`Problem #${selectedProblem.id}`}>
                <p className="text-sm text-slate-300 mb-4">{selectedProblem.description}</p>

                {/* Schema Viewer */}
                <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 mb-4">
                  <p className="text-xs uppercase tracking-wider text-cyan-400 font-bold mb-2">Relational Table Schemas</p>
                  <div className="space-y-3">
                    {Object.entries(selectedProblem.sample_schema).map(([tableName, rows]) => (
                      <div key={tableName}>
                        <p className="text-xs font-bold text-emerald-400 font-mono">TABLE: {tableName}</p>
                        <p className="text-[11px] text-slate-400 font-mono">
                          Columns: ({rows.length > 0 ? Object.keys(rows[0]).join(', ') : 'Empty'})
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Query Editor */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs uppercase tracking-wider text-slate-400 font-semibold">SQL Query Editor</label>
                    <button
                      onClick={() => setUserQuery(selectedProblem.initial_query)}
                      type="button"
                      className="text-xs font-bold text-cyan-400 hover:underline"
                    >
                      Reset Query
                    </button>
                  </div>

                  <textarea
                    rows={5}
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    className="w-full rounded-2xl border border-slate-800 bg-slate-950 p-4 text-xs font-mono text-cyan-300 outline-none focus:border-cyan-400 leading-relaxed"
                  />

                  <button
                    onClick={handleExecuteQuery}
                    disabled={isExecuting}
                    type="button"
                    className="rounded-2xl bg-cyan-500 px-6 py-2.5 text-xs font-bold text-slate-950 hover:bg-cyan-400 transition shadow-lg shadow-cyan-500/20"
                  >
                    {isExecuting ? 'Executing Query...' : '▶ Execute SQL Query'}
                  </button>
                </div>
              </SectionCard>

              {/* Execution Results Output */}
              {executionResult && (
                <SectionCard title="Query Execution Results" eyebrow="Engine Output">
                  {executionResult.error ? (
                    <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300 font-mono">
                      SQL Execution Error: {executionResult.error}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs text-slate-400">
                        <span className="font-bold text-emerald-400">✓ Query Executed Successfully</span>
                        <span>{executionResult.row_count} Rows Returned</span>
                      </div>

                      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-950">
                        <table className="w-full text-left text-xs font-mono">
                          <thead className="bg-slate-900 border-b border-slate-800 text-cyan-400">
                            <tr>
                              {executionResult.columns.map((col) => (
                                <th key={col} className="p-3 uppercase tracking-wider font-bold">
                                  {col}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-800/60 text-slate-300">
                            {executionResult.results.map((row, rowIdx) => (
                              <tr key={rowIdx} className="hover:bg-slate-900/50">
                                {executionResult.columns.map((col) => (
                                  <td key={col} className="p-3">
                                    {String(row[col])}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      <div className="rounded-2xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-300">
                        <span className="font-bold text-cyan-400">Explanation: </span>
                        {selectedProblem.explanation}
                      </div>
                    </div>
                  )}
                </SectionCard>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
