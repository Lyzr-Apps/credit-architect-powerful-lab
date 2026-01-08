import { useState, useMemo } from 'react'
import {
  ChevronDown,
  ChevronUp,
  Loader2,
  DollarSign,
  Calculator,
  Download,
  RotateCcw,
  Trash2,
  AlertCircle,
  TrendingUp,
  Zap,
  Database,
  Code2,
  CheckCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { cn } from '@/lib/utils'
import { callAIAgent, NormalizedAgentResponse } from '@/utils/aiAgent'

// Agent IDs
const CREDIT_CALCULATOR_MANAGER_ID = '695f5e99566bcffb7aeb9b3b'
const ARCHITECTURE_DESIGNER_ID = '695f5e88566bcffb7aeb9b33'
const COST_ESTIMATOR_ID = '695f5e915dbd567753c06b69'

// Types
interface CostItem {
  category: string
  amount: number
  description?: string
}

interface CalculationResult {
  total_value: number
  breakdown: CostItem[]
  summary: string
  architecture_analysis?: {
    analysis: string
    findings: Array<{
      title: string
      description: string
      severity: 'low' | 'medium' | 'high'
    }>
    recommendations: string[]
  }
}

// Sample data for initial display
const SAMPLE_RESULT: CalculationResult = {
  total_value: 336,
  breakdown: [
    { category: 'Agent Creation', amount: 0.05, description: 'One-time agent setup cost' },
    { category: 'Knowledge Base Creation', amount: 1.0, description: 'One-time KB initialization' },
    { category: 'KB Retrieval (monthly)', amount: 25.0, description: 'Monthly retrieval operations (500 sessions × $0.05)' },
    { category: 'Input Tokens (GPT-5)', amount: 0.3, description: 'Estimated monthly input tokens (10K × $0.00003)' },
    { category: 'Output Tokens (GPT-5)', amount: 0.5, description: 'Estimated monthly output tokens (5K × $0.0001)' },
  ],
  summary: 'Single Agent with Knowledge Base architecture: 1 Agent, 1 KB, 500 sessions/month',
  architecture_analysis: {
    analysis: 'Optimized for medium-scale agentic applications with document retrieval capabilities',
    findings: [
      {
        title: 'Architecture Type Detected',
        description: 'Single agent with integrated knowledge base for retrieval-augmented operations',
        severity: 'low',
      },
      {
        title: 'Cost Optimization',
        description: 'Monthly retrieval costs dominate. Consider query optimization and caching strategies',
        severity: 'medium',
      },
      {
        title: 'Scalability Potential',
        description: 'Current architecture scales linearly with session count. Multi-agent systems may be beneficial at scale',
        severity: 'low',
      },
    ],
    recommendations: [
      'Implement query result caching to reduce retrieval costs by 30-40%',
      'Consider batch processing for high-volume sessions',
      'Monitor token usage and optimize prompt engineering',
      'Evaluate tier switching if session volume exceeds 2000/month',
    ],
  },
}

// Header Component
function Header() {
  return (
    <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white py-8 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center gap-3 mb-2">
          <Calculator className="h-8 w-8 text-blue-400" />
          <h1 className="text-3xl font-bold">LLM Credit Calculator</h1>
        </div>
        <p className="text-slate-300">Estimate Lyzr platform credits for your agentic application architecture</p>
      </div>
    </div>
  )
}

// Input Section Component
function InputSection({
  problemStatement,
  setProblemStatement,
  selectedModel,
  setSelectedModel,
  monthlySessions,
  setMonthlySessions,
  hasKB,
  setHasKB,
  kbDocs,
  setKbDocs,
  onCalculate,
  isLoading,
}: {
  problemStatement: string
  setProblemStatement: (value: string) => void
  selectedModel: string
  setSelectedModel: (value: string) => void
  monthlySessions: number
  setMonthlySessions: (value: number) => void
  hasKB: boolean
  setHasKB: (value: boolean) => void
  kbDocs: string
  setKbDocs: (value: string) => void
  onCalculate: () => void
  isLoading: boolean
}) {
  const charCount = problemStatement.length
  const isValid = charCount >= 50

  return (
    <div className="space-y-6">
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code2 className="h-5 w-5 text-blue-500" />
            Problem Statement
          </CardTitle>
          <CardDescription>Describe your agentic application idea</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Textarea
              placeholder="Describe your agentic app idea... (minimum 50 characters)"
              value={problemStatement}
              onChange={(e) => setProblemStatement(e.target.value)}
              className="min-h-32 resize-none border-slate-300 focus:border-blue-500 focus:ring-blue-500"
            />
            <div className="flex justify-between items-center">
              <span className={cn('text-sm font-medium', isValid ? 'text-green-600' : 'text-red-600')}>
                {charCount} / 50 characters minimum
              </span>
              {isValid && <CheckCircle className="h-4 w-4 text-green-600" />}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-blue-500" />
            Configuration
          </CardTitle>
          <CardDescription>Set up your application parameters</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Model Selection */}
          <div className="space-y-2">
            <Label htmlFor="model-select" className="text-slate-700 font-semibold">
              Model Tier
            </Label>
            <Select value={selectedModel} onValueChange={setSelectedModel}>
              <SelectTrigger id="model-select" className="border-slate-300">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="gpt5">GPT-5</SelectItem>
                <SelectItem value="gpt5-mini">GPT-5 Mini</SelectItem>
                <SelectItem value="gpt5-nano">GPT-5 Nano</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Monthly Sessions Slider */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label className="text-slate-700 font-semibold">Monthly Sessions</Label>
              <Badge variant="outline" className="text-base font-semibold px-3 py-1 bg-blue-50 border-blue-200 text-blue-700">
                {monthlySessions.toLocaleString()}
              </Badge>
            </div>
            <Slider
              value={[monthlySessions]}
              onValueChange={(value) => setMonthlySessions(value[0])}
              min={100}
              max={10000}
              step={100}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-slate-500">
              <span>100</span>
              <span>10,000</span>
            </div>
          </div>

          {/* Knowledge Base Toggle */}
          <div className="space-y-3 p-4 bg-slate-50 rounded-lg border border-slate-200">
            <div className="flex items-center justify-between">
              <Label htmlFor="kb-toggle" className="text-slate-700 font-semibold cursor-pointer flex-1">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-blue-500" />
                  Enable Knowledge Base
                </div>
              </Label>
              <Switch id="kb-toggle" checked={hasKB} onCheckedChange={setHasKB} />
            </div>

            {hasKB && (
              <div className="space-y-2 mt-3 pt-3 border-t border-slate-200">
                <Label htmlFor="kb-docs" className="text-slate-700 font-medium">
                  Documents in Knowledge Base
                </Label>
                <Input
                  id="kb-docs"
                  type="number"
                  placeholder="Number of documents"
                  value={kbDocs}
                  onChange={(e) => setKbDocs(e.target.value)}
                  min="1"
                  max="10000"
                  className="border-slate-300"
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Button
        onClick={onCalculate}
        disabled={!isValid || isLoading}
        className={cn(
          'w-full h-12 text-base font-semibold',
          isValid && !isLoading
            ? 'bg-blue-600 hover:bg-blue-700 text-white'
            : 'bg-slate-200 text-slate-500 cursor-not-allowed'
        )}
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Analyzing Architecture...
          </>
        ) : (
          <>
            <Calculator className="mr-2 h-4 w-4" />
            Calculate Credits
          </>
        )}
      </Button>
    </div>
  )
}

// Results Section Component
function ResultsSection({
  result,
  isLoading,
  showComparison,
  setShowComparison,
  onClear,
  onRecalculate,
}: {
  result: CalculationResult | null
  isLoading: boolean
  showComparison: boolean
  setShowComparison: (value: boolean) => void
  onClear: () => void
  onRecalculate: () => void
}) {
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    assumptions: false,
  })

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }))
  }

  if (!result) {
    return (
      <div className="space-y-6">
        <Card className="border-slate-200 border-dashed">
          <CardContent className="pt-12 pb-12 text-center">
            <DollarSign className="h-12 w-12 text-slate-300 mx-auto mb-4" />
            <p className="text-slate-500 font-medium">Results will appear here after calculation</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const monthlyTotal = result.breakdown.filter((item) => item.category.includes('monthly') || item.category.includes('Retrieval') || item.category.includes('Tokens')).reduce((sum, item) => sum + item.amount, 0)
  const oneTimeTotal = result.breakdown.filter((item) => !item.category.includes('monthly') && !item.category.includes('Retrieval') && !item.category.includes('Tokens')).reduce((sum, item) => sum + item.amount, 0)
  const annualTotal = oneTimeTotal + monthlyTotal * 12
  const perSessionAverage = monthlyTotal > 0 ? (monthlyTotal / 500).toFixed(2) : '0.00' // Using 500 sessions as example

  return (
    <div className="space-y-6">
      {/* Total Estimate Card */}
      <Card className="border-0 bg-gradient-to-br from-blue-600 to-blue-700 text-white shadow-lg">
        <CardContent className="pt-8 pb-8">
          <div className="text-center space-y-2">
            <p className="text-blue-100 font-medium">Total Estimate</p>
            <p className="text-5xl font-bold">${result.total_value.toFixed(2)}</p>
            <p className="text-blue-100 text-sm">Annual projection: ${annualTotal.toFixed(2)}</p>
            <p className="text-blue-100 text-sm mt-2">Per-session average: ${perSessionAverage}/session</p>
          </div>
        </CardContent>
      </Card>

      {/* Architecture Summary */}
      {result.architecture_analysis && (
        <Card className="border-slate-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-blue-500" />
              Architecture Summary
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-sm text-slate-600 mb-3">{result.summary}</p>
            </div>

            {result.architecture_analysis.findings.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-semibold text-slate-700">Key Findings</h4>
                <div className="space-y-2">
                  {result.architecture_analysis.findings.map((finding, idx) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                      <div className="flex items-start gap-3">
                        <div className={cn('rounded-full p-1 mt-0.5', finding.severity === 'high' ? 'bg-red-100' : finding.severity === 'medium' ? 'bg-yellow-100' : 'bg-green-100')}>
                          <AlertCircle className={cn('h-4 w-4', finding.severity === 'high' ? 'text-red-600' : finding.severity === 'medium' ? 'text-yellow-600' : 'text-green-600')} />
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-slate-700">{finding.title}</p>
                          <p className="text-sm text-slate-600 mt-1">{finding.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.architecture_analysis.recommendations.length > 0 && (
              <div className="space-y-3 pt-4 border-t border-slate-200">
                <h4 className="font-semibold text-slate-700">Recommendations</h4>
                <ul className="space-y-2">
                  {result.architecture_analysis.recommendations.map((rec, idx) => (
                    <li key={idx} className="text-sm text-slate-600 flex gap-2">
                      <span className="text-blue-500 mt-0.5">•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Cost Breakdown */}
      <Card className="border-slate-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="h-5 w-5 text-blue-500" />
            Cost Breakdown
          </CardTitle>
          <CardDescription>Itemized credit costs by category</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 hover:bg-slate-50">
                  <TableHead className="font-semibold text-slate-700">Category</TableHead>
                  <TableHead className="text-right font-semibold text-slate-700">Amount</TableHead>
                  <TableHead className="text-slate-700 hidden sm:table-cell">Description</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.breakdown.map((item, idx) => (
                  <TableRow key={idx} className="border-slate-200 hover:bg-slate-50">
                    <TableCell className="font-medium text-slate-900">{item.category}</TableCell>
                    <TableCell className="text-right font-semibold text-slate-900">${item.amount.toFixed(4)}</TableCell>
                    <TableCell className="text-sm text-slate-600 hidden sm:table-cell">{item.description || '-'}</TableCell>
                  </TableRow>
                ))}
                <TableRow className="bg-blue-50 border-slate-200 font-bold">
                  <TableCell className="text-slate-900">Total</TableCell>
                  <TableCell className="text-right text-blue-600">${result.total_value.toFixed(2)}</TableCell>
                  <TableCell className="hidden sm:table-cell"></TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Assumptions Panel */}
      <Collapsible>
        <Card className="border-slate-200">
          <CardHeader className="cursor-pointer" onClick={() => toggleSection('assumptions')}>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-base">
                <AlertCircle className="h-5 w-5 text-slate-400" />
                Assumptions & Methodology
              </CardTitle>
              <ChevronDown
                className={cn('h-5 w-5 text-slate-400 transition-transform', expandedSections.assumptions && 'rotate-180')}
              />
            </div>
          </CardHeader>
          <CollapsibleContent>
            <CardContent className="text-sm text-slate-600 space-y-2">
              <p>• Monthly session estimate based on your configured throughput</p>
              <p>• Token costs estimated using {selectedModel || 'GPT-5'} pricing model</p>
              <p>• Knowledge base costs assume standard indexing and retrieval patterns</p>
              <p>• One-time costs amortized over first month</p>
              <p>• Actual costs may vary based on usage patterns and optimization</p>
            </CardContent>
          </CollapsibleContent>
        </Card>
      </Collapsible>

      {/* Action Bar */}
      <div className="flex flex-wrap gap-3 pt-4">
        <Button variant="outline" onClick={onRecalculate} className="flex-1 sm:flex-none border-slate-300 text-slate-700 hover:bg-slate-50">
          <RotateCcw className="mr-2 h-4 w-4" />
          Recalculate
        </Button>
        <Button variant="outline" onClick={onClear} className="flex-1 sm:flex-none border-slate-300 text-slate-700 hover:bg-slate-50">
          <Trash2 className="mr-2 h-4 w-4" />
          Clear
        </Button>
        <Button variant="outline" className="flex-1 sm:flex-none border-slate-300 text-blue-600 hover:bg-blue-50">
          <Download className="mr-2 h-4 w-4" />
          Export PDF
        </Button>
      </div>
    </div>
  )
}

// Main Home Component
export default function Home() {
  const [problemStatement, setProblemStatement] = useState('')
  const [selectedModel, setSelectedModel] = useState('gpt5')
  const [monthlySessions, setMonthlySessions] = useState(500)
  const [hasKB, setHasKB] = useState(true)
  const [kbDocs, setKbDocs] = useState('500')
  const [result, setResult] = useState<CalculationResult | null>(SAMPLE_RESULT)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showComparison, setShowComparison] = useState(false)

  const handleCalculate = async () => {
    if (problemStatement.length < 50) {
      setError('Problem statement must be at least 50 characters')
      return
    }

    setIsLoading(true)
    setError(null)

    try {
      const message = `
        Analyze and estimate credits for this agentic application:

        Problem Statement: ${problemStatement}

        Configuration:
        - Model Tier: ${selectedModel}
        - Monthly Sessions: ${monthlySessions}
        - Has Knowledge Base: ${hasKB}
        ${hasKB ? `- Knowledge Base Documents: ${kbDocs}` : ''}

        Please provide:
        1. Architecture analysis and design recommendations
        2. Detailed cost breakdown with itemized credits
        3. Summary and optimization suggestions
      `

      const apiResult = await callAIAgent(message, CREDIT_CALCULATOR_MANAGER_ID)

      if (apiResult.success) {
        // Extract and process the response
        const resultData = apiResult.response.result
        const processedResult: CalculationResult = {
          total_value: resultData.total_value || resultData.total_credits || 0,
          breakdown: resultData.breakdown || resultData.line_items || [],
          summary: resultData.summary || 'Calculation completed successfully',
          architecture_analysis: resultData.architecture_analysis,
        }
        setResult(processedResult)
      } else {
        setError(apiResult.response.message || 'Failed to calculate credits')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setIsLoading(false)
    }
  }

  const handleClear = () => {
    setProblemStatement('')
    setSelectedModel('gpt5')
    setMonthlySessions(500)
    setHasKB(true)
    setKbDocs('500')
    setResult(null)
    setError(null)
  }

  const handleRecalculate = () => {
    setProblemStatement('')
    handleCalculate()
  }

  return (
    <div className="min-h-screen bg-white">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <Alert className="mb-6 border-red-200 bg-red-50">
            <AlertCircle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-800">{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Input Section */}
          <div>
            <InputSection
              problemStatement={problemStatement}
              setProblemStatement={setProblemStatement}
              selectedModel={selectedModel}
              setSelectedModel={setSelectedModel}
              monthlySessions={monthlySessions}
              setMonthlySessions={setMonthlySessions}
              hasKB={hasKB}
              setHasKB={setHasKB}
              kbDocs={kbDocs}
              setKbDocs={setKbDocs}
              onCalculate={handleCalculate}
              isLoading={isLoading}
            />
          </div>

          {/* Right Column - Results Section */}
          <div>
            <ResultsSection
              result={result}
              isLoading={isLoading}
              showComparison={showComparison}
              setShowComparison={setShowComparison}
              onClear={handleClear}
              onRecalculate={handleRecalculate}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
