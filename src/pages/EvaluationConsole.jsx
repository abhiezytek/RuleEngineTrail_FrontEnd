import React, { useState, useEffect, useCallback, useMemo, memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '../components/ui/select';
import { Switch } from '../components/ui/switch';
import { StatusBadge, CaseTypeBadge, CategoryBadge } from '../components/shared/StatusBadge';
import { PageLoader } from '../components/shared/LoadingSpinner';
import { evaluateProposal, getProducts } from '../lib/api';
import { PAYMENT_MODE, PRODUCT_TYPES, PRODUCT_CATEGORIES, MODEOFPURCHES, QUALIFICATIONS, MARITAL_STATUSES, NATIONALITY, IIB_STATUSES, LA_PROPOSER, NOMINEE_RELATION, GENDER } from '../lib/constants';
import { toast } from 'sonner';
import {
  Play,
  RotateCcw,
  ChevronDown,
  ChevronRight,
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  TrendingUp
} from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '../components/ui/collapsible';

// ============ HELPER COMPONENTS DEFINED OUTSIDE ============
// This prevents recreation on every render, fixing focus loss issues

const Section = memo(({ title, children, isOpen, onToggle }) => {
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden mb-4 shadow-sm">
      <button
        type="button"
        className="w-full flex items-center justify-between px-5 py-4 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
        onClick={onToggle}
      >
        <span className="font-semibold text-sm text-slate-700">{title}</span>
        {isOpen ? (
          <ChevronDown className="w-4 h-4 text-slate-500" />
        ) : (
          <ChevronRight className="w-4 h-4 text-slate-500" />
        )}
      </button>
      {isOpen && (
        <div className="p-5 bg-white border-t border-slate-100">
          {children}
        </div>
      )}
    </div>
  );
});

Section.displayName = 'Section';

// Initial proposal state factory
const getEmptyProposal = () => ({
  proposal_id: `PROP-${Date.now()}`,
  product_code: '',
  product_type: '',
  product_category: 'life',
  applicant_age: '',
  applicant_gender: '',
  applicant_income: '',
  sum_assured: '',
  premium: '',
  payment_mode: '',
  bmi: '',
  height: '',
  weight: '',
  qualification: '',
  occupation_code: '',
  occupation_risk: '',
  agent_code: '',
  agent_tier: '',
  pincode: '',
  is_smoker: false,
  is_alcoholic: false,
  is_narcotic: false,
  has_medical_history: false,
  is_adventurous: false,
  existing_coverage: '',
  purchase_mode: '',
  policy_term: '10',
  ppt: '5',
  policy_number: '0',
  proposer_income: 0,
  marital_status: '',
  nationality: '',
  has_term_rider: false,
  has_weight_changed: false,
  cigarettes_per_day: null,
  smoking_years: null,
  alcohol_type: null,
  alcohol_quantity: null,
  ailment_type: null,
  ailment_details: null,
  ailment_duration_years: null,
  is_ailment_ongoing: false,
  residential_country: '',
  business_age: '',
  occupation_class: '',
  family_meber_medical_history: false,
  is_pregnant: false,
  is_medical_report_generated: false,
});

// ============ MAIN COMPONENT ============
const EvaluationConsole = () => {
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState(null);
  const [products, setProducts] = useState([]);
  const [traceExpanded, setTraceExpanded] = useState({});
  const [proposal, setProposal] = useState(getEmptyProposal);
  const [openSections, setOpenSections] = useState(["section1"]);

  // BMI Calculation - FIXED: now correctly sets 'bmi' not 'calcbmi'
  useEffect(() => {
    const h = parseFloat(proposal.height);
    const w = parseFloat(proposal.weight);

    if (!isNaN(h) && !isNaN(w) && h > 0 && w > 0) {
      const calcbmi = (w / Math.pow(h / 100, 2)).toFixed(1);
      if (proposal.bmi !== calcbmi) {
        setProposal((prev) => ({ ...prev, bmi: calcbmi }));
      }
    }
  }, [proposal.height, proposal.weight, proposal.bmi]);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      const response = await getProducts();
      setProducts(response.data);
    } catch (error) {
      console.error('Failed to fetch products:', error);
    }
  };

  // Stable toggle handler using useCallback
  const toggleSection = useCallback((section) => {
    setOpenSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section)
        : [...prev, section]
    );
  }, []);

  // Stable field change handler
  const handleFieldChange = useCallback((field, value) => {
    setProposal((prev) => ({ ...prev, [field]: value }));
  }, []);

  // Handler for input onChange events
  const handleInputChange = useCallback((e) => {
    const { name, value, type, checked } = e.target;
    setProposal((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  }, []);

  // Validate required fields before submission
  const validateProposal = () => {
    const errors = [];
    if (!proposal.product_type) errors.push('Product Type is required');
    if (!proposal.product_code) errors.push('Product Code is required');
    if (!proposal.product_category) errors.push('Product Category is required');
    if (!proposal.applicant_age) errors.push('Applicant Age is required');
    if (!proposal.applicant_gender) errors.push('Gender is required');
    if (!proposal.applicant_income) errors.push('Annual Income is required');
    if (!proposal.proposer_income) errors.push('Proposer Income is required');
    if (!proposal.sum_assured) errors.push('Sum Assured is required');
    if (!proposal.premium) errors.push('Premium is required');
    if (!proposal.payment_mode) errors.push('Payment Mode is required');
    if (!proposal.existing_coverage) errors.push('Existing Coverage is required');
    if (!proposal.bmi) errors.push('BMI is required');
    if (!proposal.height) errors.push('Height is required');
    if (!proposal.weight) errors.push('Weight is required');
    if (!proposal.qualification) errors.push('Qualification is required');
    if (!proposal.marital_status) errors.push('Marital Status is required');
    if (!proposal.nationality) errors.push('Nationality is required');
    if (!proposal.occupation_risk) errors.push('Occupation Risk is required');
    if (!proposal.purchase_mode) errors.push('Purchase Mode is required');
    if (!proposal.policy_term) errors.push('Policy Term is required');
    if (!proposal.ppt) errors.push('PPT is required');
    if (!proposal.policy_number) errors.push('Policy Number is required');

    if (proposal.is_smoker) {
      if (!proposal.cigarettes_per_day) errors.push('Cigarettes per day is required for smokers');
      if (!proposal.smoking_years) errors.push('Smoking years is required for smokers');
    }
    if (proposal.is_alcoholic) {
      if (!proposal.alcohol_type) errors.push('Alcohol type is required for Alcoholic');
      if (!proposal.alcohol_quantity) errors.push('Alcohol quantity is required for Alcoholic');
    }

    if (proposal.has_medical_history) {
      if (!proposal.ailment_type) errors.push('Ailment type is required for medical history');
      if (!proposal.ailment_duration_years) errors.push('Ailment duration is required for medical history');
    }

    return errors;
  };

  const handleEvaluate = async () => {
    const validationErrors = validateProposal();
    if (validationErrors.length > 0) {
      validationErrors.forEach(err => toast.error(err));
      return;
    }

    try {
      setEvaluating(true);
      setResult(null);

      const proposalData = {
        proposal_id: proposal.proposal_id,
        product_code: proposal.product_code || proposal.product_type?.toUpperCase().replace('_', '_'),
        product_type: proposal.product_type,
        product_category: proposal.product_category,
        applicant_age: parseInt(proposal.applicant_age) || 0,
        applicant_gender: proposal.applicant_gender,
        applicant_income: parseInt(proposal.applicant_income) || 0,
        proposer_income: parseInt(proposal.proposer_income) || 0,
        sum_assured: parseInt(proposal.sum_assured) || 0,
        premium: parseInt(proposal.premium) || 0,
        payment_mode: proposal.payment_mode,
        bmi: parseFloat(proposal.bmi) || 0,
        height: parseFloat(proposal.height) || 0,
        weight: parseFloat(proposal.weight) || 0,
        qualification: proposal.qualification,
        marital_status: proposal.marital_status,
        nationality: proposal.nationality,
        occupation_code: proposal.occupation_code || 'DEFAULT',
        occupation_risk: proposal.occupation_risk,
        agent_code: proposal.agent_code || 'DEFAULT',
        agent_tier: proposal.agent_tier,
        pincode: proposal.pincode || '000000',
        is_smoker: proposal.is_smoker,
        is_alcoholic: proposal.is_alcoholic,
        is_narcotic: proposal.is_narcotic,
        has_medical_history: proposal.has_medical_history,
        is_adventurous: proposal.is_adventurous,
        existing_coverage: parseInt(proposal.existing_coverage) || 0,
        purchase_mode: proposal.purchase_mode,
        policy_term: proposal.policy_term,
        ppt: proposal.ppt,
        policy_number: proposal.policy_number,
        has_term_rider: proposal.has_term_rider,
        cigarettes_per_day: proposal.is_smoker ? (parseInt(proposal.cigarettes_per_day) || null) : null,
        smoking_years: proposal.is_smoker ? (parseInt(proposal.smoking_years) || null) : null,
        alcohol_type: proposal.is_alcoholic ? proposal.alcohol_type : null,
        alcohol_quantity: proposal.is_alcoholic ? (parseInt(proposal.alcohol_quantity) || null) : null,
        ailment_type: proposal.has_medical_history ? proposal.ailment_type : null,
        ailment_details: proposal.has_medical_history ? proposal.ailment_details : null,
        ailment_duration_years: proposal.has_medical_history ? (parseInt(proposal.ailment_duration_years) || null) : null,
        is_ailment_ongoing: proposal.has_medical_history ? proposal.is_ailment_ongoing : false
      };

      const response = await evaluateProposal(proposalData);
      setResult(response.data);

      if (response.data.stp_decision === 'PASS') {
        toast.success('Proposal passed STP');
      } else {
        toast.error('Proposal failed STP');
      }
    } catch (error) {
      console.error('Evaluation failed:', error);
      toast.error('Failed to evaluate proposal');
    } finally {
      setEvaluating(false);
    }
  };

  const handleReset = useCallback(() => {
    setProposal(getEmptyProposal());
    setResult(null);
  }, []);

  const toggleTrace = useCallback((ruleId) => {
    setTraceExpanded(prev => ({ ...prev, [ruleId]: !prev[ruleId] }));
  }, []);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  // Ailment options memoized
  const ailmentOptions = useMemo(() => [
    { value: "1", label: "Overweight" },
    { value: "2", label: "Underweight" },
    { value: "3", label: "Dwarfism" },
    { value: "4", label: "Gigantism" },
    { value: "5", label: "Elevated Blood Pressure" },
    { value: "6", label: "High Blood Pressure" },
    { value: "7", label: "ECG findings" },
    { value: "8", label: "Stress ECG findings" },
    { value: "9", label: "Hypertension" },
    { value: "10", label: "History of Heart Disease" },
    { value: "11", label: "Heart attack" },
    { value: "12", label: "Coronary Angioplasty/ CABG" },
    { value: "13", label: "High Blood Pressure and Protein" },
    { value: "14", label: "Elevated Blood Sugar" },
    { value: "15", label: "Glycosuria" },
    { value: "16", label: "Diabetes Mellitis" },
    { value: "17", label: "Diabetes Insipidus" },
    { value: "18", label: "Ele.Blood Sugar(DM)/Proteinuria" },
    { value: "19", label: "Gestational Diabetes" },
    { value: "20", label: "Diabetes & Blood Pressure" },
    { value: "21", label: "Asthma" },
    { value: "22", label: "Bronchitis" },
    { value: "23", label: "Chronic Obstructive Pulmonary" },
    { value: "24", label: "Respiratory disorder" },
    { value: "25", label: "Lung surgery" },
    { value: "26", label: "Pneumonia" },
    { value: "27", label: "Chest X ray findings" },
    { value: "28", label: "Serum Lipid Profile values" },
    { value: "29", label: "Blood profile test values" },
    { value: "30", label: "Anaemia" },
    { value: "31", label: "Low Haemoglobin" },
    { value: "32", label: "Lymphatic system disorder" },
    { value: "33", label: "Hormonal Disorder" },
    { value: "34", label: "Hyperthyroidism" },
    { value: "35", label: "Hypothyroidism" },
    { value: "36", label: "Neurological disorder" },
    { value: "37", label: "Meningitis" },
    { value: "38", label: "Psychological Disorder" },
    { value: "39", label: "Migraine Disorders" },
    { value: "40", label: "Epilepsy" },
    { value: "41", label: "Paralysis" },
    { value: "42", label: "Parkinsonian Disorders" },
    { value: "43", label: "Kidney disorder" },
    { value: "44", label: "Renal Function test values" },
    { value: "45", label: "Renal calculus" },
    { value: "46", label: "Renal failure" },
    { value: "47", label: "Urinary Tract Infection" },
    { value: "48", label: "Routine urine test findings" },
    { value: "49", label: "Proteinuria" },
    { value: "50", label: "Hematuria" },
    { value: "other", label: "Other" },
  ], []);

  return (
    <div className="min-h-screen bg-slate-50" data-testid="evaluation-console-page">
      <Header title="Evaluation Console" subtitle="Test proposals against the rule engine" />

      <div className="p-6 max-w-[1600px] mx-auto">
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
          {/* Input Form */}
          <div className="space-y-4">
            <Card className="border-slate-200 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between border-b border-slate-100 bg-white">
                <CardTitle className="text-lg font-semibold text-slate-800">Proposal Data</CardTitle>
                <Button variant="outline" size="sm" onClick={handleReset} data-testid="reset-btn" className="text-slate-600">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </CardHeader>
              <CardContent className="p-5 space-y-2 bg-slate-50/50">
                
                {/* SECTION 1: Basic Info */}
                <Section 
                  title="1 · Basic Info" 
                  isOpen={openSections.includes("section1")}
                  onToggle={() => toggleSection("section1")}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-slate-600 text-sm">Proposal ID</Label>
                      <Input
                        name="proposal_id"
                        value={proposal.proposal_id}
                        onChange={handleInputChange}
                        className="mt-1.5 font-mono text-sm"
                        data-testid="proposal-id-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Product Type <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.product_type}
                        onValueChange={(v) => handleFieldChange('product_type', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="product-type-select">
                          <SelectValue placeholder="Select product type" />
                        </SelectTrigger>
                        <SelectContent>
                          {PRODUCT_TYPES.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.parent ? `↳ ${p.label}` : p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Product Category <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.product_category}
                        onValueChange={(v) => handleFieldChange('product_category', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="product-category-select">
                          <SelectValue placeholder="Select product category" />
                        </SelectTrigger>
                        <SelectContent>
                          {PRODUCT_CATEGORIES.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.parent ? `↳ ${p.label}` : p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    {/* FIXED: product_code instead of proposal_code */}
                    <div>
                      <Label className="text-slate-600 text-sm">Product Code <span className="text-red-500">*</span></Label>
                      <Input
                        name="product_code"
                        value={proposal.product_code}
                        onChange={handleInputChange}
                        className="mt-1.5 font-mono text-sm"
                        data-testid="product-code-input"
                        placeholder="e.g. TL001"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Payment Mode <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.payment_mode}
                        onValueChange={(v) => handleFieldChange('payment_mode', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="payment-mode-select">
                          <SelectValue placeholder="Select payment mode" />
                        </SelectTrigger>
                        <SelectContent>
                          {PAYMENT_MODE.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.parent ? `↳ ${p.label}` : p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Mode of Purchase <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.purchase_mode}
                        onValueChange={(v) => handleFieldChange('purchase_mode', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="purchase-mode-select">
                          <SelectValue placeholder="Select purchase mode" />
                        </SelectTrigger>
                        <SelectContent>
                          {MODEOFPURCHES.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.parent ? `↳ ${p.label}` : p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Policy Term (yrs) <span className="text-red-500">*</span></Label>
                      <Input
                        name="policy_term"
                        value={proposal.policy_term}
                        onChange={handleInputChange}
                        className="mt-1.5 font-mono text-sm"
                        data-testid="policy-term-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">PPT (yrs) <span className="text-red-500">*</span></Label>
                      <Input
                        name="ppt"
                        value={proposal.ppt}
                        onChange={handleInputChange}
                        className="mt-1.5 font-mono text-sm"
                        data-testid="ppt-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Policy Number <span className="text-red-500">*</span></Label>
                      <Input
                        name="policy_number"
                        value={proposal.policy_number}
                        onChange={handleInputChange}
                        className="mt-1.5 font-mono text-sm"
                        data-testid="policy-number-input"
                      />
                    </div>
                  </div>
                </Section>

                {/* SECTION 2: Application Details */}
                <Section 
                  title="2 · Application Details" 
                  isOpen={openSections.includes("section2")}
                  onToggle={() => toggleSection("section2")}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-slate-600 text-sm">Age <span className="text-red-500">*</span></Label>
                      <Input
                        type="number"
                        name="applicant_age"
                        value={proposal.applicant_age}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g., 35"
                        data-testid="applicant-age-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Gender <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.applicant_gender}
                        onValueChange={(v) => handleFieldChange('applicant_gender', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="gender-select">
                          <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                          {GENDER.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.parent ? `↳ ${p.label}` : p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Annual Income (INR) <span className="text-red-500">*</span></Label>
                      <Input
                        type="number"
                        name="applicant_income"
                        value={proposal.applicant_income}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g., 50000"
                        data-testid="applicant-income-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Proposer Income (INR) <span className="text-red-500">*</span></Label>
                      <Input
                        type="number"
                        name="proposer_income"
                        value={proposal.proposer_income}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g., 50000"
                        data-testid="proposer-income-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Qualification <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.qualification}
                        onValueChange={(v) => handleFieldChange('qualification', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="qualification-select">
                          <SelectValue placeholder="Select qualification" />
                        </SelectTrigger>
                        <SelectContent>
                          {QUALIFICATIONS.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.parent ? `↳ ${p.label}` : p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Marital Status <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.marital_status}
                        onValueChange={(v) => handleFieldChange('marital_status', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="marital-status-select">
                          <SelectValue placeholder="Select marital status" />
                        </SelectTrigger>
                        <SelectContent>
                          {MARITAL_STATUSES.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.parent ? `↳ ${p.label}` : p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Nationality <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.nationality}
                        onValueChange={(v) => handleFieldChange('nationality', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="nationality-select">
                          <SelectValue placeholder="Select nationality" />
                        </SelectTrigger>
                        <SelectContent>
                          {NATIONALITY.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.parent ? `↳ ${p.label}` : p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Section>

                {/* SECTION 3: Coverage Details */}
                <Section 
                  title="3 · Coverage Details" 
                  isOpen={openSections.includes("section3")}
                  onToggle={() => toggleSection("section3")}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-slate-600 text-sm">Sum Assured (INR) <span className="text-red-500">*</span></Label>
                      <Input
                        type="number"
                        name="sum_assured"
                        value={proposal.sum_assured}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g., 5000000"
                        data-testid="sum-assured-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Premium (INR) <span className="text-red-500">*</span></Label>
                      <Input
                        type="number"
                        name="premium"
                        value={proposal.premium}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g., 25000"
                        data-testid="premium-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Existing Coverage (INR) <span className="text-red-500">*</span></Label>
                      <Input
                        type="number"
                        name="existing_coverage"
                        value={proposal.existing_coverage}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g., 1200000"
                        data-testid="existing-coverage-input"
                      />
                    </div>
                    <div className="flex items-center gap-3 pt-6">
                      <Switch
                        checked={proposal.has_term_rider}
                        onCheckedChange={(checked) => handleFieldChange('has_term_rider', checked)}
                        data-testid="has-term-rider-switch"
                      />
                      <Label className="text-slate-600 text-sm cursor-pointer">Has Term Rider</Label>
                    </div>
                  </div>
                </Section>

                {/* SECTION 4: Build (Physical Measurements) - BMI FIXED */}
                <Section 
                  title="4 · Build (Physical Measurements)" 
                  isOpen={openSections.includes("section4")}
                  onToggle={() => toggleSection("section4")}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <Label className="text-slate-600 text-sm">Height (cm) <span className="text-red-500">*</span></Label>
                      <Input
                        type="number"
                        step="0.1"
                        name="height"
                        value={proposal.height}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g., 170"
                        data-testid="height-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Weight (kg) <span className="text-red-500">*</span></Label>
                      <Input
                        type="number"
                        step="0.1"
                        name="weight"
                        value={proposal.weight}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g., 70"
                        data-testid="weight-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">BMI (auto-calculated)</Label>
                      <Input
                        type="text"
                        value={proposal.bmi ? `${proposal.bmi} kg/m²` : ""}
                        readOnly
                        className="mt-1.5 bg-slate-100 cursor-not-allowed"
                        placeholder="Enter height & weight"
                        data-testid="bmi-input"
                      />
                    </div>
                    <div className="flex items-center gap-3 pt-6">
                      <Switch
                        checked={proposal.has_weight_changed}
                        onCheckedChange={(checked) => handleFieldChange('has_weight_changed', checked)}
                        data-testid="has-weight-changed-switch"
                      />
                      <Label className="text-slate-600 text-sm cursor-pointer">Weight Changed?</Label>
                    </div>
                  </div>
                </Section>

                {/* SECTION 5: Residential Status */}
                <Section 
                  title="5 · Residential Status" 
                  isOpen={openSections.includes("section5")}
                  onToggle={() => toggleSection("section5")}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-slate-600 text-sm">Residential Country</Label>
                      <Select
                        value={proposal.residential_country}
                        onValueChange={(v) => handleFieldChange('residential_country', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="residential-country-select">
                          <SelectValue placeholder="Select residential country" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="India">India</SelectItem>
                          <SelectItem value="Standard">Standard</SelectItem>
                          <SelectItem value="Substandard">Substandard</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Business Country</Label>
                      <Input
                        type="text"
                        name="business_age"
                        value={proposal.business_age}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g. USA (optional)"
                        data-testid="business-country-input"
                      />
                    </div>
                  </div>
                </Section>

                {/* SECTION 6: Health & Medical History - FLICKER FIXED */}
                <Section 
                  title="6 · Health & Medical History" 
                  isOpen={openSections.includes("section6")}
                  onToggle={() => toggleSection("section6")}
                >
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={proposal.has_medical_history}
                          onCheckedChange={(checked) => {
                            setProposal(prev => ({
                              ...prev,
                              has_medical_history: checked,
                              ailment_type: checked ? prev.ailment_type || '' : null,
                              ailment_duration_years: checked ? prev.ailment_duration_years || '' : null,
                              is_ailment_ongoing: checked ? prev.is_ailment_ongoing : false
                            }));
                          }}
                          data-testid="has-medical-history-switch"
                        />
                        <Label className="text-slate-600 text-sm cursor-pointer">Has Medical History</Label>
                      </div>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={proposal.is_adventurous}
                          onCheckedChange={(checked) => handleFieldChange('is_adventurous', checked)}
                          data-testid="is-adventurous-switch"
                        />
                        <Label className="text-slate-600 text-sm cursor-pointer">Adventurous Activities</Label>
                      </div>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={proposal.family_meber_medical_history}
                          onCheckedChange={(checked) => handleFieldChange('family_meber_medical_history', checked)}
                          data-testid="family-meber-medical-history-switch"
                        />
                        <Label className="text-slate-600 text-sm cursor-pointer">2+ Family Members with Medical History</Label>
                      </div>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={proposal.is_pregnant}
                          onCheckedChange={(checked) => handleFieldChange('is_pregnant', checked)}
                          data-testid="is-pregnant-switch"
                        />
                        <Label className="text-slate-600 text-sm cursor-pointer">Is Pregnant</Label>
                      </div>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={proposal.is_medical_report_generated}
                          onCheckedChange={(checked) => handleFieldChange('is_medical_report_generated', checked)}
                          data-testid="is-medical-report-generated-switch"
                        />
                        <Label className="text-slate-600 text-sm cursor-pointer">Medical Report Generated</Label>
                      </div>
                    </div>

                    {/* Conditional: Medical History Details - min-height prevents layout shift */}
                    {proposal.has_medical_history && (
                      <div className="p-4 bg-rose-50 border border-rose-200 rounded-lg">
                        <h5 className="text-sm font-semibold text-rose-800 mb-3 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          Medical History Details (Required)
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label className="text-slate-600 text-sm">Ailment Type <span className="text-red-500">*</span></Label>
                            <Select
                              value={proposal.ailment_type || ''}
                              onValueChange={(v) => handleFieldChange('ailment_type', v)}
                            >
                              <SelectTrigger className="mt-1.5 bg-white" data-testid="ailment-type-select">
                                <SelectValue placeholder="Select ailment" />
                              </SelectTrigger>
                              <SelectContent>
                                {ailmentOptions.map(opt => (
                                  <SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label className="text-slate-600 text-sm">Duration (Years) <span className="text-red-500">*</span></Label>
                            <Input
                              type="number"
                              min="0"
                              name="ailment_duration_years"
                              value={proposal.ailment_duration_years || ''}
                              onChange={handleInputChange}
                              className="mt-1.5 bg-white"
                              placeholder="Years since diagnosis"
                              data-testid="ailment-duration-input"
                            />
                          </div>
                        </div>
                        <div className="mt-3 flex items-center gap-3">
                          <Switch
                            checked={proposal.is_ailment_ongoing}
                            onCheckedChange={(checked) => handleFieldChange('is_ailment_ongoing', checked)}
                            data-testid="is-ailment-ongoing-switch"
                          />
                          <Label className="text-slate-600 text-sm cursor-pointer">Is the condition ongoing/current?</Label>
                        </div>
                        {proposal.ailment_type === 'other' && (
                          <div className="mt-3">
                            <Label className="text-slate-600 text-sm">Ailment Details</Label>
                            <Input
                              name="ailment_details"
                              value={proposal.ailment_details || ''}
                              onChange={handleInputChange}
                              className="mt-1.5 bg-white"
                              placeholder="Please specify the ailment"
                              data-testid="ailment-details-input"
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Section>

                {/* SECTION 7: Lifestyle Habits */}
                <Section 
                  title="7 · Lifestyle Habits" 
                  isOpen={openSections.includes("section7")}
                  onToggle={() => toggleSection("section7")}
                >
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={proposal.is_smoker}
                          onCheckedChange={(checked) => {
                            setProposal(prev => ({
                              ...prev,
                              is_smoker: checked,
                              cigarettes_per_day: checked ? prev.cigarettes_per_day || '' : null,
                              smoking_years: checked ? prev.smoking_years || '' : null
                            }));
                          }}
                          data-testid="is-smoker-switch"
                        />
                        <Label className="text-slate-600 text-sm cursor-pointer">Smoker</Label>
                      </div>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={proposal.is_alcoholic}
                          onCheckedChange={(checked) => {
                            setProposal(prev => ({
                              ...prev,
                              is_alcoholic: checked,
                              alcohol_type: checked ? prev.alcohol_type || '' : null,
                              alcohol_quantity: checked ? prev.alcohol_quantity || '' : null
                            }));
                          }}
                          data-testid="is-alcoholic-switch"
                        />
                        <Label className="text-slate-600 text-sm cursor-pointer">Alcoholic</Label>
                      </div>
                      <div className="flex items-center gap-3">
                        <Switch
                          checked={proposal.is_narcotic}
                          onCheckedChange={(checked) => handleFieldChange('is_narcotic', checked)}
                          data-testid="is-narcotic-switch"
                        />
                        <Label className="text-slate-600 text-sm cursor-pointer">Narcotic</Label>
                      </div>
                    </div>

                    {/* Conditional: Smoker Details */}
                    {proposal.is_smoker && (
                      <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
                        <h5 className="text-sm font-semibold text-amber-800 mb-3 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          Smoking Details (Required)
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label className="text-slate-600 text-sm">Cigarettes per Day <span className="text-red-500">*</span></Label>
                            <Input
                              type="number"
                              min="1"
                              name="cigarettes_per_day"
                              value={proposal.cigarettes_per_day || ''}
                              onChange={handleInputChange}
                              className="mt-1.5 bg-white"
                              placeholder="e.g., 10"
                              data-testid="cigarettes-input"
                            />
                          </div>
                          <div>
                            <Label className="text-slate-600 text-sm">Years of Smoking <span className="text-red-500">*</span></Label>
                            <Input
                              type="number"
                              min="1"
                              name="smoking_years"
                              value={proposal.smoking_years || ''}
                              onChange={handleInputChange}
                              className="mt-1.5 bg-white"
                              placeholder="e.g., 5"
                              data-testid="smoking-years-input"
                            />
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Conditional: Alcoholic Details */}
                    {proposal.is_alcoholic && (
                      <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-lg">
                        <h5 className="text-sm font-semibold text-emerald-800 mb-3 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          Alcohol Details (Required)
                        </h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div>
                            <Label className="text-slate-600 text-sm">Alcohol Type <span className="text-red-500">*</span></Label>
                            <Select
                              value={proposal.alcohol_type || ''}
                              onValueChange={(v) => handleFieldChange('alcohol_type', v)}
                            >
                              <SelectTrigger className="mt-1.5 bg-white" data-testid="alcohol-type-select">
                                <SelectValue placeholder="Select alcohol type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="hardliquor">Hard Liquor</SelectItem>
                                <SelectItem value="wine">Wine</SelectItem>
                                <SelectItem value="beer">Beer</SelectItem>
                                <SelectItem value="other">Other</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div>
                            <Label className="text-slate-600 text-sm">Quantity (ml) <span className="text-red-500">*</span></Label>
                            <Input
                              type="number"
                              min="1"
                              name="alcohol_quantity"
                              value={proposal.alcohol_quantity || ''}
                              onChange={handleInputChange}
                              className="mt-1.5 bg-white"
                              placeholder="e.g., 60"
                              data-testid="alcohol-quantity-input"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </Section>

                {/* SECTION 8: Occupation & Risk */}
                <Section 
                  title="8 · Occupation & Risk" 
                  isOpen={openSections.includes("section8")}
                  onToggle={() => toggleSection("section8")}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-slate-600 text-sm">Occupation Code</Label>
                      <Input
                        type="text"
                        name="occupation_code"
                        value={proposal.occupation_code}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g. OCC001"
                        data-testid="occupation-code-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Occupation Class</Label>
                      <Select
                        value={proposal.occupation_class}
                        onValueChange={(v) => handleFieldChange('occupation_class', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="occupation-class-select">
                          <SelectValue placeholder="Select occupation class" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="class_1">Class 1 (Low Risk)</SelectItem>
                          <SelectItem value="class_2">Class 2</SelectItem>
                          <SelectItem value="class_3">Class 3</SelectItem>
                          <SelectItem value="class_4">Class 4 (High Risk)</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">PinCode</Label>
                      <Input
                        type="text"
                        name="pincode"
                        value={proposal.pincode}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g. 400001"
                        data-testid="pincode-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Occupation Risk <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.occupation_risk}
                        onValueChange={(v) => handleFieldChange('occupation_risk', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="occupation-risk-select">
                          <SelectValue placeholder="Select risk level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="low">Low</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="high">High</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Section>

                {/* SECTION 9: Agent Details */}
                <Section 
                  title="9 · Agent Details" 
                  isOpen={openSections.includes("section9")}
                  onToggle={() => toggleSection("section9")}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-slate-600 text-sm">Agent Code</Label>
                      <Input
                        type="text"
                        name="agent_code"
                        value={proposal.agent_code}
                        onChange={handleInputChange}
                        className="mt-1.5"
                        placeholder="e.g. AGT001"
                        data-testid="agent-code-input"
                      />
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Agent Tier</Label>
                      <Select
                        value={proposal.agent_tier}
                        onValueChange={(v) => handleFieldChange('agent_tier', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="agent-tier-select">
                          <SelectValue placeholder="Select agent tier" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="bronze">Bronze</SelectItem>
                          <SelectItem value="silver">Silver</SelectItem>
                          <SelectItem value="gold">Gold</SelectItem>
                          <SelectItem value="platinum">Platinum</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Section>

                {/* SECTION 10: IIB Check */}
                <Section 
                  title="10 · IIB Check" 
                  isOpen={openSections.includes("section10")}
                  onToggle={() => toggleSection("section10")}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-slate-600 text-sm">IIB Status</Label>
                      <Select
                        value={proposal.iib_status}
                        onValueChange={(v) => handleFieldChange('iib_status', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="iib-status-select">
                          <SelectValue placeholder="Select IIB status" />
                        </SelectTrigger>
                        <SelectContent>
                          {IIB_STATUSES && IIB_STATUSES.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Section>

                {/* SECTION 11: LA Proposer Relation */}
                <Section 
                  title="11 · LA Proposer Relation" 
                  isOpen={openSections.includes("section11")}
                  onToggle={() => toggleSection("section11")}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-slate-600 text-sm">LA Proposer Relation</Label>
                      <Select
                        value={proposal.la_proposer}
                        onValueChange={(v) => handleFieldChange('la_proposer', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="la-proposer-select">
                          <SelectValue placeholder="Select relation" />
                        </SelectTrigger>
                        <SelectContent>
                          {LA_PROPOSER && LA_PROPOSER.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-slate-600 text-sm">Nominee Relation</Label>
                      <Select
                        value={proposal.nominee_relation}
                        onValueChange={(v) => handleFieldChange('nominee_relation', v)}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="nominee-relation-select">
                          <SelectValue placeholder="Select nominee relation" />
                        </SelectTrigger>
                        <SelectContent>
                          {NOMINEE_RELATION && NOMINEE_RELATION.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Section>

                {/* Evaluate Button */}
                <div className="pt-4">
                  <Button
                    onClick={handleEvaluate}
                    disabled={evaluating}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 text-base font-medium"
                    data-testid="evaluate-btn"
                  >
                    {evaluating ? (
                      <>
                        <Clock className="w-5 h-5 mr-2 animate-spin" />
                        Evaluating...
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 mr-2" />
                        Evaluate Proposal
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Results Panel */}
          <div className="space-y-4">
            <Card className="border-slate-200 shadow-sm sticky top-6">
              <CardHeader className="border-b border-slate-100 bg-white">
                <CardTitle className="text-lg font-semibold text-slate-800 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-blue-500" />
                  Evaluation Results
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5">
                {!result ? (
                  <div className="text-center py-12 text-slate-400">
                    <Play className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">Run an evaluation to see results</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Decision Badge */}
                    <div className={`p-4 rounded-lg text-center ${
                      result.stp_decision === 'PASS' 
                        ? 'bg-green-50 border border-green-200' 
                        : 'bg-red-50 border border-red-200'
                    }`}>
                      {result.stp_decision === 'PASS' ? (
                        <CheckCircle2 className="w-10 h-10 mx-auto mb-2 text-green-500" />
                      ) : (
                        <XCircle className="w-10 h-10 mx-auto mb-2 text-red-500" />
                      )}
                      <p className={`text-lg font-bold ${
                        result.stp_decision === 'PASS' ? 'text-green-700' : 'text-red-700'
                      }`}>
                        {result.stp_decision}
                      </p>
                      <p className="text-sm text-slate-500 mt-1">
                        {result.stp_decision === 'PASS' ? 'Proposal approved' : 'Proposal needs review'}
                      </p>
                    </div>

                    {/* Stats */}
                    {result.rules_evaluated && (
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-50 rounded-lg p-3 text-center">
                          <p className="text-2xl font-bold text-slate-700">{result.rules_evaluated}</p>
                          <p className="text-xs text-slate-500">Rules Evaluated</p>
                        </div>
                        <div className="bg-slate-50 rounded-lg p-3 text-center">
                          <p className="text-2xl font-bold text-slate-700">{result.rules_failed || 0}</p>
                          <p className="text-xs text-slate-500">Rules Failed</p>
                        </div>
                      </div>
                    )}

                    {/* Failed Rules */}
                    {result.failed_rules && result.failed_rules.length > 0 && (
                      <div className="space-y-2">
                        <h4 className="text-sm font-semibold text-slate-700">Failed Rules</h4>
                        {result.failed_rules.map((rule, idx) => (
                          <div key={idx} className="bg-red-50 border border-red-100 rounded-lg p-3">
                            <div 
                              className="flex items-center justify-between cursor-pointer"
                              onClick={() => toggleTrace(rule.rule_id || idx)}
                            >
                              <span className="text-sm font-medium text-red-700">{rule.rule_name || rule.rule_id}</span>
                              {traceExpanded[rule.rule_id || idx] ? (
                                <ChevronDown className="w-4 h-4 text-red-400" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-red-400" />
                              )}
                            </div>
                            {traceExpanded[rule.rule_id || idx] && rule.message && (
                              <p className="mt-2 text-xs text-red-600 bg-red-100 p-2 rounded">
                                {rule.message}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EvaluationConsole;
