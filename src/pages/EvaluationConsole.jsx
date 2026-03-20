import React, { useState, useEffect, useRef } from 'react';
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

const EvaluationConsole = () => {
  const [evaluating, setEvaluating] = useState(false);
  const [result, setResult] = useState(null);
  const [products, setProducts] = useState([]);
  const [traceExpanded, setTraceExpanded] = useState({});

  // Initial proposal state with empty/default values - users must fill in actual values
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
    // is_hazardous: false, 
    // family_meber_medical_history: null,
    // Conditional fields
    cigarettes_per_day: null,
    smoking_years: null,
    alcohol_type: null,
    alcohol_quantity: null,
    ailment_type: null,
    ailment_details: null,
    ailment_duration_years: null,
    is_ailment_ongoing: false,

  });

  const [proposal, setProposal] = useState(getEmptyProposal());
  useEffect(() => {
    const h = parseFloat(proposal.height)
    const w = parseFloat(proposal.weight)

    if (!isNaN(h) && !isNaN(w) && h > 0 && w > 0) {
      const calcbmi = (w / Math.pow(h / 100, 2)).toFixed(1)

      if (proposal.bmi !== calcbmi) {
        setProposal((prev) => ({ ...prev, calcbmi }))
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


    // if (!proposal.agent_tier) errors.push('Agent Tier is required');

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
    // Validate before submission
    const validationErrors = validateProposal();
    if (validationErrors.length > 0) {
      validationErrors.forEach(err => toast.error(err));
      return;
    }

    try {
      setEvaluating(true);
      setResult(null);

      // Build the proposal data with properly typed values from form inputs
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

  const handleReset = () => {
    setProposal(getEmptyProposal());
    setResult(null);
  };

  const toggleTrace = (ruleId) => {
    setTraceExpanded(prev => ({ ...prev, [ruleId]: !prev[ruleId] }));
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  // Accordion section wrapper
  // function Section({ title, children, defaultOpen = false }) {
  //   const [open, setOpen] = useState(defaultOpen);
  //   return (
  //     <div className="border border-gray-200 rounded-lg overflow-hidden mb-3">
  //       <button
  //         type="button"
  //         className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
  //         onClick={() => setOpen((o) => !o)}
  //       >
  //         <span className="font-medium text-sm text-gray-700">{title}</span>
  //         {open ? (
  //           <ChevronDown className="w-4 h-4 text-gray-400" />
  //         ) : (
  //           <ChevronRight className="w-4 h-4 text-gray-400" />
  //         )}
  //       </button>
  //       {open && <div>{children}</div>}
  //     </div>
  //   );
  // }
  const [openSections, setOpenSections] = useState(["section1"])
  const toggleSection = (section) => {
    setOpenSections((prev) =>
      prev.includes(section)
        ? prev.filter((s) => s !== section) // close
        : [...prev, section] // open
    )
  }

  function Section({ title, children, isOpen, onToggle }) {
    // const [open, setOpen] = useState(defaultOpen);
    const ref = useRef(null);
    // ref.current?.scrollIntoView({
    //   behavior: "smooth",
    //   block: "nearest",
    // });
    // useEffect(() => {
    //   if (isOpen) {
    //     ref.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    //   }
    // }, [isOpen]);


    return (
      <div ref={ref} className="border border-gray-200 rounded-lg overflow-hidden mb-3">
        <button
          type="button"
          className="w-full flex items-center justify-between px-4 py-3 bg-gray-50 hover:bg-gray-100 text-left"
          onClick={onToggle}
        >
          <span className="font-medium text-sm text-gray-700">
            {title}
          </span>

          {isOpen ? (
            <ChevronDown className="w-4 h-4 text-gray-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-gray-400" />
          )}
        </button>

        {isOpen && <div className="p-4">{children}</div>}
      </div>
    );
  }

  function Field({ label, children, span = 1 }) {
    const colClass = span === 2 ? 'col-span-2' : span === 3 ? 'col-span-3' : 'col-span-1';
    return (
      <div className={colClass}>
        <label className="label">{label}</label>
        {children}
      </div>
    );
  }

  // ? Text Input
  function TextInput({ name, value, onChange, readOnly, type = "text", placeholder, min, max, step, }) {
    return (
      <Input
        className="input"
        type={type}
        name={name}
        value={value ?? ""}
        onChange={onChange}
        readOnly={readOnly}
        placeholder={placeholder}
        min={min}
        max={max}
        step={step}
      />
    )
  }

  // ? Select Input (IMPORTANT FIX)
  function SelectInput({ name, value, onChange, children }) {
    return (
      <Select
        value={value ?? ""}
        onValueChange={(val) =>
          onChange({ target: { name, value: val } })
        }
      >
        <SelectTrigger>
          <SelectValue placeholder="Select..." />
        </SelectTrigger>

        <SelectContent>
          {children}
        </SelectContent>
      </Select>
    )
  }

  // ? Checkbox Input (IMPORTANT FIX)
  function CheckboxInput({ name, checked, onChange, label }) {
    return (
      <label className="flex items-center gap-2 cursor-pointer">
        <Checkbox
          checked={checked}
          onCheckedChange={(val) =>
            onChange({ target: { name, checked: !!val, type: "checkbox" } })
          }
        />
        <span className="text-sm">{label}</span>
      </label>
    )
  }



  return (
    <div className="min-h-screen" data-testid="evaluation-console-page">
      <Header title="Evaluation Console" subtitle="Test proposals against the rule engine" />

      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-[70%_30%] gap-6">
          {/* Input Form */}
          <div className="space-y-6">
            <Card className="border-slate-200">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle>Proposal Data</CardTitle>
                <Button variant="ghost" size="sm" onClick={handleReset} data-testid="reset-btn">
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reset
                </Button>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* // ================= SECTION 1: Basic Info ================= */}
                <Section title="1 · Basic Info" isOpen={openSections.includes("section1")}
                  onToggle={() => toggleSection("section1")} >
                  <div className="p-4 grid grid-cols-3 gap-4">
                    <div>
                      <Label>Proposal ID</Label>
                      <Input
                        value={proposal.proposal_id}
                        onChange={(e) => setProposal({ ...proposal, proposal_id: e.target.value })}
                        className="mt-1.5 font-mono text-sm"
                        data-testid="proposal-id-input"
                      />
                    </div>
                    <div>
                      <Label>Product Type <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.product_type}
                        onValueChange={(v) => {
                          const product = PRODUCT_TYPES.find(p => p.value === v);
                          setProposal({
                            ...proposal,
                            product_type: v,
                            // product_code: v.toUpperCase().replace('_', '_')
                          });
                        }}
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
                      <Label>Product Category <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.product_category}
                        onValueChange={(v) => {
                          const product = PRODUCT_CATEGORIES.find(p => p.value === v);
                          setProposal({
                            ...proposal,
                            product_category: v,
                            // product_code: v.toUpperCase().replace('_', '_')
                          });
                        }}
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
                    <div>
                      <Label>Product Code <span className="text-red-500">*</span></Label>
                      <Input
                        value={proposal.product_code}
                        onChange={(e) => setProposal({ ...proposal, proposal_code: e.target.value })}
                        className="mt-1.5 font-mono text-sm"
                        data-testid="product-code-input"
                        placeholder="e.g. TL001"
                      />
                    </div>
                    <div>
                      <Label>Payment Mode <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.payment_mode}
                        onValueChange={(v) => {
                          const product = PAYMENT_MODE.find(p => p.value === v);
                          setProposal({
                            ...proposal,
                            payment_mode: v,
                            // product_code: v.toUpperCase().replace('_', '_')
                          });
                        }}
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
                      <Label>Mode of Purchase <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.purchase_mode}
                        onValueChange={(v) => {
                          const product = MODEOFPURCHES.find(p => p.value === v);
                          setProposal({
                            ...proposal,
                            purchase_mode: v,
                            // product_code: v.toUpperCase().replace('_', '_')
                          });
                        }}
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
                      <Label>Policy Term(yrs) <span className="text-red-500">*</span></Label>
                      <Input
                        value={proposal.policy_term}
                        onChange={(e) => setProposal({ ...proposal, policy_term: e.target.value })}
                        className="mt-1.5 font-mono text-sm"
                        data-testid="policy-term-input"
                      />
                    </div>
                    <div>
                      <Label>PPT(yrs) <span className="text-red-500">*</span></Label>
                      <Input
                        value={proposal.ppt}
                        onChange={(e) => setProposal({ ...proposal, ppt: e.target.value })}
                        className="mt-1.5 font-mono text-sm"
                        data-testid="ppt-input"
                      />
                    </div>
                    <div>
                      <Label>Policy Number <span className="text-red-500">*</span></Label>
                      <Input
                        value={proposal.policy_number}
                        onChange={(e) => setProposal({ ...proposal, policy_number: e.target.value })}
                        className="mt-1.5 font-mono text-sm"
                        data-testid="policy-number-input"
                      />
                    </div>
                  </div>
                </Section>
                {/* // ================= SECTION 2: Application Details ================= */}
                <Section title="2 · Application Details" isOpen={openSections.includes("section2")}
                  onToggle={() => toggleSection("section2")}>
                  <div className="pt-4 border-t border-slate-200">
                    <div className="p-4 grid grid-cols-3 gap-4">
                      <div>
                        <Label>Age <span className="text-red-500">*</span></Label>
                        <Input
                          type="number"
                          value={proposal.applicant_age}
                          onChange={(e) => setProposal({ ...proposal, applicant_age: e.target.value })}
                          className="mt-1.5"
                          placeholder="e.g., 35"
                          data-testid="applicant-age-input"
                        />
                      </div>
                      <div>
                        <Label>Gender <span className="text-red-500">*</span></Label>
                        <Select
                          value={proposal.applicant_gender}
                          onValueChange={(v) => {
                            const product = GENDER.find(p => p.value === v);
                            setProposal({
                              ...proposal,
                              applicant_gender: v,
                              // product_code: v.toUpperCase().replace('_', '_')
                            });
                          }}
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
                        <Label>Annual Income (₹) <span className="text-red-500">*</span></Label>
                        <Input
                          type="number"
                          value={proposal.applicant_income}
                          onChange={(e) => setProposal({ ...proposal, applicant_income: e.target.value })}
                          className="mt-1.5"
                          placeholder="e.g., 50000"
                          data-testid="applicant-income-input"
                        />
                      </div>
                      <div>
                        <Label>Proposer Income (₹) <span className="text-red-500">*</span></Label>
                        <Input
                          type="number"
                          value={proposal.proposer_income}
                          onChange={(e) => setProposal({ ...proposal, proposer_income: e.target.value })}
                          className="mt-1.5"
                          placeholder="e.g., 50000"
                          data-testid="proposer-income-input"
                        />
                      </div>
                      <div>
                        <Label>Qualification <span className="text-red-500">*</span></Label>
                        <Select
                          value={proposal.qualification}
                          onValueChange={(v) => {
                            const product = QUALIFICATIONS.find(p => p.value === v);
                            setProposal({
                              ...proposal,
                              qualification: v,
                              // product_code: v.toUpperCase().replace('_', '_')
                            });
                          }}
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
                        <Label>Marital Status <span className="text-red-500">*</span></Label>
                        <Select
                          value={proposal.marital_status}
                          onValueChange={(v) => {
                            const product = MARITAL_STATUSES.find(p => p.value === v);
                            setProposal({
                              ...proposal,
                              marital_status: v,
                              // product_code: v.toUpperCase().replace('_', '_')
                            });
                          }}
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
                        <Label>Nationality <span className="text-red-500">*</span></Label>
                        <Select
                          value={proposal.nationality}
                          onValueChange={(v) => {
                            const product = NATIONALITY.find(p => p.value === v);
                            setProposal({
                              ...proposal,
                              nationality: v,
                              // product_code: v.toUpperCase().replace('_', '_')
                            });
                          }}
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
                  </div>
                </Section>

                {/* // ================= SECTION 3: Coverage Details ================= */}

                <Section title="3 · Coverage Details" isOpen={openSections.includes("section3")}
                  onToggle={() => toggleSection("section3")}>
                  {/* <div className="pt-4 border-t border-slate-200"> */}
                  <div className="p-4 grid grid-cols-3 gap-4">
                    <div>
                      <Label>Sum Assured (₹) <span className="text-red-500">*</span></Label>
                      <Input
                        type="number"
                        value={proposal.sum_assured}
                        onChange={(e) => setProposal({ ...proposal, sum_assured: e.target.value })}
                        className="mt-1.5"
                        placeholder="e.g., 5000000"
                        data-testid="sum-assured-input"
                      />
                    </div>
                    <div>
                      <Label>Premium (₹) <span className="text-red-500">*</span></Label>
                      <Input
                        type="number"
                        value={proposal.premium}
                        onChange={(e) => setProposal({ ...proposal, premium: e.target.value })}
                        className="mt-1.5"
                        placeholder="e.g., 25000"
                        data-testid="premium-input"
                      />
                    </div>
                    <div>
                      <Label>Existing Coverage (₹) <span className="text-red-500">*</span></Label>
                      <Input
                        type="number"
                        value={proposal.existing_coverage}
                        onChange={(e) => setProposal({ ...proposal, existing_coverage: e.target.value })}
                        className="mt-1.5"
                        placeholder="e.g., 1200000"
                        data-testid="existing-coverage-input"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={proposal.has_term_rider}
                        onCheckedChange={(checked) =>
                          setProposal({
                            ...proposal,
                            has_term_rider: checked,
                          })
                        }
                        data-testid="has-term-rider-switch"
                      />
                      <Label>Has Term Rider</Label>
                    </div>
                    {/* <div className="flex items-center space-x-2">
                      <Switch
                        id="term-rider"
                        checked={proposal.has_term_rider}
                        onCheckedChange={(val) =>
                          setProposal({
                            ...proposal,
                            has_term_rider: val,
                          })
                        }
                      />
                      <Label htmlFor="term-rider">Has Term Rider</Label>
                    </div> */}
                    {/* <div >
                      <Switch
                        checked={proposal.has_term_rider}
                        data-testid="has-term-rider-switch"
                      />
                      <Label>Has Term Rider</Label>
                    </div> */}

                  </div>
                  {/* </div> */}
                </Section>

                {/* // ================= SECTION 4 : Build (Physical Measurements) ================= */}
                <Section title="4 · Build (Physical Measurements)" isOpen={openSections.includes("section4")}
                  onToggle={() => toggleSection("section4")} >
                  <div className="pt-4 border-t border-slate-200">
                    <div className="p-4 grid grid-cols-3 gap-4">
                      <div>
                        <Label>Height (cm) <span className="text-red-500">*</span></Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={proposal.height}
                          onChange={(e) => setProposal({ ...proposal, height: e.target.value })}
                          className="mt-1.5"
                          placeholder="e.g., 24.5"
                          data-testid="height-input"
                        />
                      </div>
                      <div>
                        <Label>Weight (kg) <span className="text-red-500">*</span></Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={proposal.weight}
                          onChange={(e) => setProposal({ ...proposal, weight: e.target.value })}
                          className="mt-1.5"
                          placeholder="e.g., 24.5"
                          data-testid="weight-input"
                        />
                      </div>
                      <div>
                        <Label>BMI (auto-calculated)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={proposal.bmi ? `${proposal.bmi} kg/m²` : ""}
                          onChange={(e) => setProposal({ ...proposal, bmi: e.target.value })}
                          readOnly
                          className="mt-1.5"
                          placeholder="e.g., 24.5"
                          data-testid="bmi-input"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={proposal.has_weight_changed}
                          onCheckedChange={(checked) =>
                            setProposal({
                              ...proposal,
                              has_weight_changed: checked,
                            })
                          }
                          data-testid="has-weight-changed-switch"
                        />
                        <Label>Weight Changed?</Label>
                      </div>
                    </div>
                  </div>
                </Section>
                {/* // ================= SECTION 5 : Residential Status ================= */}
                <Section title="5 · Residential Status" isOpen={openSections.includes("section5")}
                  onToggle={() => toggleSection("section5")}>
                  <div className="pt-4 border-t border-slate-200">
                    <div className="p-4 grid grid-cols-3 gap-4">
                      <div>
                        <Label>Residential Country <span className="text-red-500">*</span></Label>
                        <Select
                          value={proposal.residential_country}
                          onValueChange={(v) => setProposal({ ...proposal, residential_country: v })}
                        >
                          <SelectTrigger className="mt-1.5" data-testid="gender-select">
                            <SelectValue placeholder="Select residential country" />
                          </SelectTrigger>
                          <SelectContent>
                            <option value="India">India</option>
                            <option value="Standard">Standard</option>
                            <option value="Substandard">Substandard</option>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Business Country <span className="text-red-500">*</span></Label>
                        <Input
                          type="string"
                          value={proposal.business_age}
                          onChange={(e) => setProposal({ ...proposal, business_age: e.target.value })}
                          className="mt-1.5"
                          placeholder="e.g. USA (optional)"
                          data-testid="applicant-age-input"
                        />
                      </div>
                    </div>
                  </div>
                </Section>

                {/* // ================= SECTION 6 : Health & Medical History ================= */}
                <Section title="6 · Health & Medical History" isOpen={openSections.includes("section6")}
                  onToggle={() => toggleSection("section6")} >
                  <div className="pt-4 border-t border-slate-200">
                    <div className="p-4 grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-6 mt-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={proposal.has_medical_history}
                            onCheckedChange={(checked) => setProposal({
                              ...proposal,
                              has_medical_history: checked,
                              ailment_type: checked ? '' : null,
                              ailment_duration_years: checked ? '' : null,
                              is_ailment_ongoing: checked ? false : false
                            })}
                            data-testid="has-medical-history-switch"
                          />
                          <Label>Has Medical History</Label>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 mt-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={proposal.is_adventurous}
                            onCheckedChange={(checked) =>
                              setProposal({
                                ...proposal,
                                is_adventurous: checked,
                              })
                            }
                            data-testid="is-adventurous-switch"
                          />
                          <Label>Adventurous Activies</Label>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 mt-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={proposal.family_meber_medical_history}
                            onCheckedChange={(checked) =>
                              setProposal({
                                ...proposal,
                                family_meber_medical_history: checked,
                              })
                            }
                            data-testid="family-meber-medical-history-switch"
                          />
                          <Label>2+ Family Members with Medical History</Label>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 mt-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={proposal.is_pregnant}
                            onCheckedChange={(checked) =>
                              setProposal({
                                ...proposal,
                                is_pregnant: checked,
                              })
                            }
                            data-testid="is-pregnant-switch"
                          />
                          <Label>Is Pregnant</Label>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 mt-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={proposal.is_medical_report_generated}
                            onCheckedChange={(checked) =>
                              setProposal({
                                ...proposal,
                                is_medical_report_generated: checked,
                              })
                            }
                            data-testid="is-medical-report-generated-switch"
                          />
                          <Label>Medical Report Generated</Label>
                        </div>
                      </div>

                    </div>
                    <div className="p-4 grid grid-cols-[100%] gap-4">
                      {/* Conditional: Medical History Details */}
                      {proposal.has_medical_history && (
                        <div className="mt-4 p-4 bg-rose-50 border border-rose-200 rounded-lg animate-in slide-in-from-top-2 duration-200">
                          <h5 className="text-sm font-semibold text-rose-800 mb-3 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4" />
                            Medical History Details (Required)
                          </h5>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Ailment Type <span className="text-red-500">*</span></Label>
                              <Select
                                value={proposal.ailment_type || ''}
                                onValueChange={(v) => setProposal({ ...proposal, ailment_type: v })}
                              >
                                <SelectTrigger className="mt-1.5 bg-white" data-testid="ailment-type-select">
                                  <SelectValue placeholder="Select ailment" />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="1">Overweight</SelectItem>
                                  <SelectItem value="2">Underweight</SelectItem>
                                  <SelectItem value="3">Dwarfism</SelectItem>
                                  <SelectItem value="4">Gigantism</SelectItem>
                                  <SelectItem value="5">Elevated Blood Pressure</SelectItem>
                                  <SelectItem value="6">High Blood Pressure</SelectItem>
                                  <SelectItem value="7">ECG findings</SelectItem>
                                  <SelectItem value="8">Stress ECG findings</SelectItem>
                                  <SelectItem value="9">Hypertension</SelectItem>
                                  <SelectItem value="10">History of Heart Disease</SelectItem>
                                  <SelectItem value="11">Heart attack</SelectItem>
                                  <SelectItem value="12">Coronary Angioplasty/ CABG</SelectItem>
                                  <SelectItem value="13">High Blood Pressure and Protei</SelectItem>
                                  <SelectItem value="14">Elevated Blood Suger</SelectItem>
                                  <SelectItem value="15">Glycosuria</SelectItem>
                                  <SelectItem value="16">Diabetes Mellitis</SelectItem>
                                  <SelectItem value="17">Diabetes Insipidus</SelectItem>
                                  <SelectItem value="18">Ele.Blood Suger(DM)/Proteinuri</SelectItem>
                                  <SelectItem value="19">Gestational Diabetes</SelectItem>
                                  <SelectItem value="20">Diabetes & Blood Pressure</SelectItem>
                                  <SelectItem value="21">Asthma</SelectItem>
                                  <SelectItem value="22">Bronchitis</SelectItem>
                                  <SelectItem value="23">Chronic Obstructive Pulmonary</SelectItem>
                                  <SelectItem value="24">Respiratory disorder</SelectItem>
                                  <SelectItem value="25">Lung surgery</SelectItem>
                                  <SelectItem value="26">Pneumonia</SelectItem>
                                  <SelectItem value="27">Chest X ray findings</SelectItem>
                                  <SelectItem value="28">Serum Lipid Profile values</SelectItem>
                                  <SelectItem value="29">Blood profile test values</SelectItem>
                                  <SelectItem value="30">Anaemia</SelectItem>
                                  <SelectItem value="31">Low Haemoglobin</SelectItem>
                                  <SelectItem value="32">Lymphatic system disorder</SelectItem>
                                  <SelectItem value="33">Harmonal Disorder</SelectItem>
                                  <SelectItem value="34">Hyperthyroidism</SelectItem>
                                  <SelectItem value="35">Hypothyroidism</SelectItem>
                                  <SelectItem value="36">Neurological disorder</SelectItem>
                                  <SelectItem value="37">Meningitis</SelectItem>
                                  <SelectItem value="38">Psychological Disorder</SelectItem>
                                  <SelectItem value="39">Migraine Disorders</SelectItem>
                                  <SelectItem value="40">Epilepsy</SelectItem>
                                  <SelectItem value="41">Paralysis</SelectItem>
                                  <SelectItem value="42">Parkinsonian Disorders</SelectItem>
                                  <SelectItem value="43">Kidney disorder</SelectItem>
                                  <SelectItem value="44">Renal Function test values</SelectItem>
                                  <SelectItem value="45">Renal calculus</SelectItem>
                                  <SelectItem value="46">Renal failure</SelectItem>
                                  <SelectItem value="47">Urinary Tract Infection</SelectItem>
                                  <SelectItem value="48">Routine urine test findings</SelectItem>
                                  <SelectItem value="49">Proteinuria</SelectItem>
                                  <SelectItem value="50">Hematuria</SelectItem>
                                  <SelectItem value="51">Pyuria</SelectItem>
                                  <SelectItem value="52">Liver Function test values</SelectItem>
                                  <SelectItem value="53">Hepatitis</SelectItem>
                                  <SelectItem value="54">Liver disease</SelectItem>
                                  <SelectItem value="55">Gastrointestinal Disorder</SelectItem>
                                  <SelectItem value="56">Pancreatic Disease</SelectItem>
                                  <SelectItem value="57">Ulcer</SelectItem>
                                  <SelectItem value="58">Gallstone</SelectItem>
                                  <SelectItem value="59">Musculoskeletal Disorder</SelectItem>
                                  <SelectItem value="60">Ankylosing Spondylitis</SelectItem>
                                  <SelectItem value="61">Osteoarthritis</SelectItem>
                                  <SelectItem value="62">Rheumatoid Arthritis</SelectItem>
                                  <SelectItem value="63">Gout</SelectItem>
                                  <SelectItem value="64">Reproductive system disorder</SelectItem>
                                  <SelectItem value="65">Hysterectomy</SelectItem>
                                  <SelectItem value="66">AIDS/HIV</SelectItem>
                                  <SelectItem value="67">Tumor- Benign</SelectItem>
                                  <SelectItem value="68">Tumor- Malignant</SelectItem>
                                  <SelectItem value="69">Cancer</SelectItem>
                                  <SelectItem value="70">Cyst/ Growth/ Lump</SelectItem>
                                  <SelectItem value="71">Prostate cancer</SelectItem>
                                  <SelectItem value="72">Vision impairement</SelectItem>
                                  <SelectItem value="73">Cataract</SelectItem>
                                  <SelectItem value="74">Eye Disorder</SelectItem>
                                  <SelectItem value="75">Hearing Disorder</SelectItem>
                                  <SelectItem value="76">Speech Disorder</SelectItem>
                                  <SelectItem value="77">Physical deformity</SelectItem>
                                  <SelectItem value="78">Loss of limb/s</SelectItem>
                                  <SelectItem value="79">Poliomyelitis</SelectItem>
                                  <SelectItem value="80">Tobacco consumption</SelectItem>
                                  <SelectItem value="81">Alcohol consumption</SelectItem>
                                  <SelectItem value="82">Transplants like Bone marrow</SelectItem>
                                  <SelectItem value="83">Family History</SelectItem>
                                  <SelectItem value="84">Pregnancy</SelectItem>
                                  <SelectItem value="92">Hazardous occupation</SelectItem>
                                  <SelectItem value="93">Country of Residence/ National</SelectItem>
                                  <SelectItem value="94">Nationality</SelectItem>
                                  <SelectItem value="95">Hobbies and Pursuits</SelectItem>
                                  <SelectItem value="96">Life style and Personal habits</SelectItem>
                                  <SelectItem value="97">Ineligibility for applied plan</SelectItem>
                                  <SelectItem value="99">Others</SelectItem>
                                  <SelectItem value="N1">Build</SelectItem>
                                  <SelectItem value="N2">Medical History</SelectItem>
                                  <SelectItem value="N3">Financial reasons</SelectItem>
                                  <SelectItem value="N4">Moral hazard/ Non-insurable in</SelectItem>
                                  <SelectItem value="N5">Risky Habits/ Pursuits / Adven</SelectItem>
                                  <SelectItem value="N6">Other non-Medical Reason</SelectItem>
                                  <SelectItem value="NN">Non-Standard Age proof</SelectItem>
                                  <SelectItem value="OC">Occupational hazard</SelectItem>
                                  <SelectItem value="PR">Plan Conversion Rebate</SelectItem>
                                  <SelectItem value="RE">Country of Residence/ National</SelectItem>
                                  <SelectItem value="other">Other</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            <div>
                              <Label>Duration (Years) <span className="text-red-500">*</span></Label>
                              <Input
                                type="number"
                                min="0"
                                value={proposal.ailment_duration_years || ''}
                                onChange={(e) => setProposal({ ...proposal, ailment_duration_years: e.target.value })}
                                className="mt-1.5 bg-white"
                                placeholder="Years since diagnosis"
                                data-testid="ailment-duration-input"
                              />
                            </div>
                          </div>
                          <div className="mt-3 flex items-center gap-2">
                            <Switch
                              checked={proposal.is_ailment_ongoing}
                              onCheckedChange={(checked) => setProposal({ ...proposal, is_ailment_ongoing: checked })}
                              data-testid="is-ailment-ongoing-switch"
                            />
                            <Label>Is the condition ongoing/current?</Label>
                          </div>
                          {proposal.ailment_type === 'other' && (
                            <div className="mt-3">
                              <Label>Ailment Details</Label>
                              <Input
                                value={proposal.ailment_details || ''}
                                onChange={(e) => setProposal({ ...proposal, ailment_details: e.target.value })}
                                className="mt-1.5 bg-white"
                                placeholder="Please specify the ailment"
                                data-testid="ailment-details-input"
                              />
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </Section>
                {/* // ================= SECTION 7 : Lifestyle Habits ================= */}
                <Section title="7 · Lifestyle Habits" isOpen={openSections.includes("section7")}
                  onToggle={() => toggleSection("section7")}>
                  <div className="pt-4 border-t border-slate-200">
                    <div className="p-4 grid grid-cols-2 gap-4">
                      <div className="flex items-center gap-6 mt-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={proposal.is_smoker}
                            onCheckedChange={(checked) => setProposal({
                              ...proposal,
                              is_smoker: checked,
                              cigarettes_per_day: checked ? '' : null,
                              smoking_years: checked ? '' : null
                            })}
                            data-testid="is-smoker-switch"
                          />
                          <Label>Smoker</Label>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 mt-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={proposal.is_alcoholic}
                            onCheckedChange={(checked) => setProposal({
                              ...proposal,
                              is_alcoholic: checked,
                              alcohol_type: checked ? '' : null,
                              alcohol_quantity: checked ? '' : null
                            })}
                            data-testid="is-alcoholic-switch"
                          />
                          <Label>Alcoholic</Label>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 mt-4">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={proposal.is_narcotic}
                            onCheckedChange={(checked) =>
                              setProposal({
                                ...proposal,
                                is_narcotic: checked,
                              })
                            }
                            data-testid="is-narcotic-switch"
                          />
                          <Label>Narcotic</Label>
                        </div>
                      </div>
                    </div>
                    <div className="p-4 grid grid-cols-[100] gap-4">
                      {/* Conditional: Smoker Details */}
                      {proposal.is_smoker && (
                        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg animate-in slide-in-from-top-2 duration-200">
                          <h5 className="text-sm font-semibold text-amber-800 mb-3 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4" />
                            Smoking Details (Required)
                          </h5>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Cigarettes per Day <span className="text-red-500">*</span></Label>
                              <Input
                                type="number"
                                min="1"
                                value={proposal.cigarettes_per_day || ''}
                                onChange={(e) => setProposal({ ...proposal, cigarettes_per_day: e.target.value })}
                                className="mt-1.5 bg-white"
                                placeholder="e.g., 10"
                                data-testid="cigarettes-input"
                              />
                            </div>
                            <div>
                              <Label>Years of Smoking <span className="text-red-500">*</span></Label>
                              <Input
                                type="number"
                                min="1"
                                value={proposal.smoking_years || ''}
                                onChange={(e) => setProposal({ ...proposal, smoking_years: e.target.value })}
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
                        <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-lg animate-in slide-in-from-top-2 duration-200">
                          <h5 className="text-sm font-semibold text-emerald-800 mb-3 flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4" />
                            Alcohol Details (Required)
                          </h5>
                          <div className="grid grid-cols-2 gap-4">
                            <div>
                              <Label>Alcohol Type <span className="text-red-500">*</span></Label>
                              <Select
                                value={proposal.alcohol_type || ''}
                                onValueChange={(v) => setProposal({ ...proposal, alcohol_type: v })}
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
                              <Label>Quantity(ml) <span className="text-red-500">*</span></Label>
                              <Input
                                type="number"
                                min="1"
                                value={proposal.alcohol_quantity || ''}
                                onChange={(e) => setProposal({ ...proposal, alcohol_quantity: e.target.value })}
                                className="mt-1.5 bg-white"
                                placeholder="e.g., 5"
                                data-testid="alcohol-quantity-input"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                </Section>
                {/* // ================= SECTION 8 : Occupation & Risk ================= */}
                <Section title="8 · Occupation & Risk" isOpen={openSections.includes("section8")}
                  onToggle={() => toggleSection("section8")}>
                  {/* <div className="pt-4 border-t border-slate-200"> */}
                  <div className="p-4 grid grid-cols-3 gap-4">
                    <div>
                      <Label>Occupation Code <span className="text-red-500">*</span></Label>
                      <Input
                        type="string"
                        value={proposal.occupation_code}
                        onChange={(e) => setProposal({ ...proposal, occupation_code: e.target.value })}
                        className="mt-1.5"
                        placeholder="e.g. OCC001"
                        data-testid="applicant-age-input"
                      />
                    </div>
                    <div>
                      <Label>Occupation Class <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.occupation_class}
                        onValueChange={(v) => setProposal({ ...proposal, occupation_class: v })}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="gender-select">
                          <SelectValue placeholder="Select occupation class" />
                        </SelectTrigger>
                        <SelectContent>
                          <option value="class_1">class 1 (Low Risk)</option>
                          <option value="class_2">class 2</option>
                          <option value="class_3">class 3</option>
                          <option value="class_4">class 4 (High Risk)</option>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>PinCode <span className="text-red-500">*</span></Label>
                      <Input
                        type="string"
                        value={proposal.pincode}
                        onChange={(e) => setProposal({ ...proposal, pincode: e.target.value })}
                        className="mt-1.5"
                        placeholder="6-digit pincode"
                        data-testid="pincode-input"
                      />
                    </div>
                    <div>
                      <Label>Risk Category <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.risk_category}
                        onValueChange={(v) => setProposal({ ...proposal, risk_category: v })}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="risk-category-select">
                          <SelectValue placeholder="Select risk category" />
                        </SelectTrigger>
                        <SelectContent>
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>AML Category <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.aml_category}
                        onValueChange={(v) => setProposal({ ...proposal, aml_category: v })}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="aml-category-select">
                          <SelectValue placeholder="Select aml category" />
                        </SelectTrigger>
                        <SelectContent>
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                        </SelectContent>
                      </Select>
                    </div>
                    <div></div>
                    <div >
                      <Switch
                        checked={proposal.is_hazardous}
                        onCheckedChange={(checked) =>
                          setProposal({
                            ...proposal,
                            is_hazardous: checked,
                          })
                        }
                        data-testid="is-hazardous-switch"
                      />
                      <Label>Is Hazardous</Label>
                    </div>
                    <div >
                      <Switch
                        checked={proposal.is_negative_pincode}
                        onCheckedChange={(checked) =>
                          setProposal({
                            ...proposal,
                            is_negative_pincode: checked,
                          })
                        }
                        data-testid="is-negativ-pincode-switch"
                      />
                      <Label>Is Negative Pincode</Label>
                    </div>
                  </div>
                </Section>
                {/* // ================= SECTION 9 : Compliance & Flags ================= */}
                <Section title="9 · Compliance & Flags" isOpen={openSections.includes("section9")}
                  onToggle={() => toggleSection("section9")}>
                  {/* <div className="pt-4 border-t border-slate-200"> */}
                  <div className="p-4 grid grid-cols-3 gap-4">
                    <div>
                      <Switch
                        checked={proposal.is_pep}
                        data-testid="is-pep-switch"
                      />
                      <Label>Is PEP</Label>
                    </div>
                    <div>
                      <Switch
                        checked={proposal.is_criminally_convicted}
                        data-testid="is-criminally-convicted-switch"
                      />
                      <Label>Is Criminally Convicted</Label>
                    </div>

                    <div>
                      <Switch
                        checked={proposal.is_ofac}
                        data-testid="is-ofac-switch"
                      />
                      <Label>OFAC Listed</Label>
                    </div>
                    <div>
                      <Label>Special Class <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.special_class}
                        onValueChange={(v) => setProposal({ ...proposal, special_class: v })}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="special-class-select">
                          <SelectValue placeholder="Select special class" />
                        </SelectTrigger>
                        <SelectContent>
                          <option value="">None</option>
                          <option value="huf">HUF</option>
                          <option value="mwp">MWP</option>
                          <option value="employer_employee">Employer-Employee</option>
                          <option value="keyman">Keyman</option>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Section>
                {/* // ================= SECTION 10 : IIB / Previous Policy ================= */}
                <Section title="10 · IIB / Previous Policy" isOpen={openSections.includes("section10")}
                  onToggle={() => toggleSection("section10")}>
                  {/* <div className="pt-4 border-t border-slate-200"> */}
                  <div className="p-4 grid grid-cols-3 gap-4">
                    <div>
                      <Label>IIB Status <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.iib_status}
                        onValueChange={(v) => {
                          const product = IIB_STATUSES.find(p => p.value === v);
                          setProposal({
                            ...proposal,
                            iib_status: v,
                            // product_code: v.toUpperCase().replace('_', '_')
                          });
                        }}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="iib-status-select">
                          <SelectValue placeholder="Select iib status" />
                        </SelectTrigger>
                        <SelectContent>
                          {IIB_STATUSES.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.parent ? `↳ ${p.label}` : p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>IIB Score <span className="text-red-500">*</span></Label>
                      <Input
                        type="string"
                        value={proposal.iib_score}
                        onChange={(e) => setProposal({ ...proposal, iib_score: e.target.value })}
                        className="mt-1.5"
                        placeholder="score"
                        data-testid="iib-score-input"
                      />
                    </div>
                    <div></div>
                    <div>
                      <Switch
                        checked={proposal.is_iib_negative}
                        data-testid="is-iib-negative-switch"
                      />
                      <Label>Is IIB Negative</Label>
                    </div>
                    <div>
                      <Switch
                        checked={proposal.is_la_new_to_iib}
                        data-testid="is-la-new-to-iib-switch"
                      />
                      <Label>Is LA New to IIB</Label>
                    </div>
                    <div></div>

                  </div>
                  <div className="p-4 grid grid-cols-[100%] gap-4">
                    <Label>FGLI Policy Statuses <span className="text-red-500">*</span></Label>
                    <Input
                      type="string"
                      value={proposal.fgli_policy_statuses}
                      onChange={(e) => setProposal({ ...proposal, fgli_policy_statuses: e.target.value })}
                      className="mt-1.5"
                      placeholder="Comma-separated statuses e.g. active,lapsed"
                      data-testid="fgli-policy-statuses-input"
                    />
                  </div>
                </Section>
                {/* // ================= SECTION 11 : Relationship & Proposer ================= */}
                <Section title="11 · Relationship & Proposer" isOpen={openSections.includes("section11")}
                  onToggle={() => toggleSection("section11")}>
                  {/* <div className="pt-4 border-t border-slate-200"> */}
                  <div className="p-4 grid grid-cols-3 gap-4">
                    <div>
                      <Switch
                        checked={proposal.is_la_proposer_same}
                        data-testid="is-la-proposer-same-switch"
                      />
                      <Label>Is LA same as Proposer</Label>
                    </div>
                    <div>
                      <Switch
                        checked={proposal.is_proposer_corporate}
                        data-testid="is-proposer-corporate-switch"
                      />
                      <Label>Is Proposer Corporate</Label>
                    </div>
                    <div></div>
                    <div>
                      <Label>LA-Proposer Relation <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.la_proposer_relation}
                        onValueChange={(v) => {
                          const product = LA_PROPOSER.find(p => p.value === v);
                          setProposal({
                            ...proposal,
                            la_proposer_relation: v,
                            // product_code: v.toUpperCase().replace('_', '_')
                          });
                        }}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="la-proposer-relation-select">
                          <SelectValue placeholder="Select la-proposer relation" />
                        </SelectTrigger>
                        <SelectContent>
                          {LA_PROPOSER.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.parent ? `↳ ${p.label}` : p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Nominee Relation <span className="text-red-500">*</span></Label>
                      <Select
                        value={proposal.nominee_relation}
                        onValueChange={(v) => {
                          const product = NOMINEE_RELATION.find(p => p.value === v);
                          setProposal({
                            ...proposal,
                            nominee_relation: v,
                            // product_code: v.toUpperCase().replace('_', '_')
                          });
                        }}
                      >
                        <SelectTrigger className="mt-1.5" data-testid="nominee-relation-select">
                          <SelectValue placeholder="Select nominee relation" />
                        </SelectTrigger>
                        <SelectContent>
                          {NOMINEE_RELATION.filter(p => !p.isParent).map(p => (
                            <SelectItem key={p.value} value={p.value}>
                              {p.parent ? `↳ ${p.label}` : p.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                </Section>

                {/* Submit */}
                <Button
                  className="w-full mt-4"
                  onClick={handleEvaluate}
                  disabled={evaluating}
                  data-testid="evaluate-btn"
                >
                  <Play className="w-4 h-4 mr-2" />
                  {evaluating ? 'Evaluating...' : 'Evaluate Proposal'}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Results */}
          <div className="space-y-6">
            {result ? (
              <>
                {/* Decision Summary */}
                <Card className={`border-2 ${result.stp_decision === 'PASS' ? 'border-emerald-200 bg-emerald-50' : 'border-red-200 bg-red-50'}`}>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium text-slate-500 uppercase">STP Decision</p>
                        <div className="flex items-center gap-3 mt-2">
                          {result.stp_decision === 'PASS' ? (
                            <CheckCircle2 className="w-10 h-10 text-emerald-600" />
                          ) : (
                            <XCircle className="w-10 h-10 text-red-600" />
                          )}
                          <span className={`text-4xl font-bold ${result.stp_decision === 'PASS' ? 'text-emerald-700' : 'text-red-700'}`}>
                            {result.stp_decision}
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-slate-500 flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {result.evaluation_time_ms?.toFixed(2)} ms
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Details */}
                <Card className="border-slate-200" data-testid="result-details-card">
                  <CardHeader>
                    <CardTitle>Evaluation Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-500">Case Type</p>
                        <div className="mt-1">
                          <CaseTypeBadge caseType={result.case_type} label={result.case_type_label} />
                        </div>
                      </div>
                      <div className="p-4 bg-slate-50 rounded-lg">
                        <p className="text-sm text-slate-500">Scorecard Value</p>
                        <p className="text-2xl font-bold text-slate-900 mt-1">{result.scorecard_value}</p>
                      </div>
                    </div>

                    {/* Risk Loading / Premium Adjustment */}
                    {result.risk_loading && (
                      <Card className="border-purple-200 bg-purple-50/50" data-testid="risk-loading-card">
                        <CardHeader className="pb-2">
                          <CardTitle className="text-base flex items-center gap-2 text-purple-800">
                            <TrendingUp className="w-5 h-5" />
                            Premium Loading Calculation
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="p-3 bg-white rounded-lg border border-purple-200">
                              <p className="text-xs text-purple-600">Base Premium</p>
                              <p className="text-lg font-bold text-slate-900">
                                {formatCurrency(result.risk_loading.base_premium)}
                              </p>
                            </div>
                            <div className="p-3 bg-white rounded-lg border border-purple-200">
                              <p className="text-xs text-purple-600">Loaded Premium</p>
                              <p className="text-lg font-bold text-purple-700">
                                {formatCurrency(result.risk_loading.loaded_premium)}
                                {result.risk_loading.total_loading_percentage !== 0 && (
                                  <span className={`ml-2 text-sm font-normal ${result.risk_loading.total_loading_percentage > 0 ? 'text-red-600' : 'text-green-600'
                                    }`}>
                                    ({result.risk_loading.total_loading_percentage > 0 ? '+' : ''}{result.risk_loading.total_loading_percentage}%)
                                  </span>
                                )}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-sm mb-3">
                            <span className="text-purple-700">Total Risk Score</span>
                            <span className="font-semibold">{result.risk_loading.total_risk_score} pts</span>
                          </div>

                          {result.risk_loading.applied_bands?.length > 0 && (
                            <div className="space-y-2">
                              <p className="text-xs font-medium text-purple-700 uppercase tracking-wide">Applied Risk Bands</p>
                              <div className="max-h-40 overflow-y-auto space-y-1">
                                {result.risk_loading.applied_bands.map((band, idx) => (
                                  <div
                                    key={idx}
                                    className="flex items-center justify-between py-1.5 px-2 bg-white rounded border border-purple-100 text-sm"
                                  >
                                    <div className="flex items-center gap-2">
                                      <span className={`px-1.5 py-0.5 rounded text-xs font-medium ${band.category === 'age' ? 'bg-blue-100 text-blue-700' :
                                        band.category === 'smoking' ? 'bg-amber-100 text-amber-700' :
                                          band.category === 'medical' ? 'bg-rose-100 text-rose-700' :
                                            band.category === 'bmi' ? 'bg-green-100 text-green-700' :
                                              band.category === 'height' ? 'bg-blue-100 text-blue-700' :
                                                band.category === 'weight' ? 'bg-amber-100 text-amber-700' :
                                                  'bg-slate-100 text-slate-700'
                                        }`}>
                                        {band.category}
                                      </span>
                                      <span className="text-slate-700">{band.band_name}</span>
                                    </div>
                                    <span className={`font-medium ${band.loading_percentage > 0 ? 'text-red-600' :
                                      band.loading_percentage < 0 ? 'text-green-600' : 'text-slate-600'
                                      }`}>
                                      {band.loading_percentage > 0 ? '+' : ''}{band.loading_percentage}%
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    {/* Triggered Rules */}
                    <div>
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">
                        Triggered Rules ({result.triggered_rules?.length || 0})
                      </h4>
                      {result.triggered_rules?.length > 0 ? (
                        <div className="flex flex-wrap gap-2">
                          {result.triggered_rules.map((rule, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 bg-amber-100 text-amber-700 text-xs rounded-full"
                            >
                              {rule}
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-slate-500">No rules triggered</p>
                      )}
                    </div>

                    {/* Validation Errors */}
                    {result.validation_errors?.length > 0 && (
                      <div className="p-3 bg-red-50 rounded-lg border border-red-200">
                        <h4 className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4" />
                          Validation Errors
                        </h4>
                        <ul className="text-sm text-red-600 list-disc list-inside">
                          {result.validation_errors.map((err, idx) => (
                            <li key={idx}>{err}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Reason Messages */}
                    {result.reason_messages?.length > 0 && (
                      <div className="p-3 bg-slate-50 rounded-lg border border-slate-200">
                        <h4 className="text-sm font-semibold text-slate-700 mb-2">Reason Messages</h4>
                        <ul className="text-sm text-slate-600 list-disc list-inside">
                          {result.reason_messages.map((msg, idx) => (
                            <li key={idx}>{msg}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Stage Execution Trace */}
                {result.stage_trace?.length > 0 && (
                  <Card className="border-slate-200" data-testid="stage-trace-card">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        Stage Execution Flow
                        <span className="text-sm font-normal text-slate-500">
                          ({result.stage_trace.length} stages)
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {result.stage_trace.map((stage, idx) => (
                          <div
                            key={stage.stage_id}
                            className={`relative p-4 rounded-lg border ${stage.status === 'passed' ? 'bg-emerald-50 border-emerald-200' :
                              stage.status === 'failed' ? 'bg-red-50 border-red-200' :
                                'bg-slate-50 border-slate-200 opacity-50'
                              }`}
                            data-testid={`stage-trace-${idx}`}
                          >
                            {/* Stage connector line */}
                            {idx < result.stage_trace.length - 1 && (
                              <div className="absolute left-8 top-full h-3 w-0.5 bg-slate-300 z-10" />
                            )}

                            <div className="flex items-start justify-between">
                              <div className="flex items-start gap-3">
                                {/* Status icon */}
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${stage.status === 'passed' ? 'bg-emerald-600' :
                                  stage.status === 'failed' ? 'bg-red-600' :
                                    'bg-slate-400'
                                  }`}>
                                  {stage.status === 'passed' && <CheckCircle2 className="w-4 h-4 text-white" />}
                                  {stage.status === 'failed' && <XCircle className="w-4 h-4 text-white" />}
                                  {stage.status === 'skipped' && <span className="text-white text-xs font-bold">-</span>}
                                </div>

                                <div>
                                  <h4 className="font-semibold text-slate-900">{stage.stage_name}</h4>
                                  <p className="text-sm text-slate-600 mt-0.5">
                                    {stage.rules_executed?.length || 0} rules evaluated
                                    {stage.triggered_rules_count > 0 && (
                                      <span className="text-amber-600 ml-2">
                                        ({stage.triggered_rules_count} triggered)
                                      </span>
                                    )}
                                  </p>
                                </div>
                              </div>

                              <div className="text-right">
                                <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium uppercase ${stage.status === 'passed' ? 'bg-emerald-200 text-emerald-800' :
                                  stage.status === 'failed' ? 'bg-red-200 text-red-800' :
                                    'bg-slate-200 text-slate-600'
                                  }`}>
                                  {stage.status}
                                </span>
                                <p className="text-xs text-slate-500 mt-1">
                                  {stage.execution_time_ms?.toFixed(2)} ms
                                </p>
                              </div>
                            </div>

                            {/* Show triggered rules in stage */}
                            {stage.triggered_rules_count > 0 && stage.rules_executed && (
                              <div className="mt-3 pl-9 border-l-2 border-slate-200">
                                {stage.rules_executed.filter(r => r.triggered).map((rule, rIdx) => (
                                  <div key={rIdx} className="flex items-center gap-2 py-1 text-sm">
                                    <CheckCircle2 className="w-3 h-3 text-amber-500" />
                                    <span className="font-medium text-slate-700">{rule.rule_name}</span>
                                    <CategoryBadge category={rule.category} />
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Rule Trace */}
                <Card className="border-slate-200" data-testid="rule-trace-card">
                  <CardHeader>
                    <CardTitle>Rule Execution Trace</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {result.rule_trace?.map((trace, idx) => (
                        <Collapsible key={idx} open={traceExpanded[trace.rule_id]}>
                          <CollapsibleTrigger
                            onClick={() => toggleTrace(trace.rule_id)}
                            className={`w-full p-3 rounded-lg border text-left transition-colors ${trace.triggered
                              ? 'bg-emerald-50 border-emerald-200 hover:bg-emerald-100'
                              : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                              }`}
                            data-testid={`trace-item-${idx}`}
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                {traceExpanded[trace.rule_id] ? (
                                  <ChevronDown className="w-4 h-4 text-slate-400" />
                                ) : (
                                  <ChevronRight className="w-4 h-4 text-slate-400" />
                                )}
                                <span className="font-medium text-slate-900">{trace.rule_name}</span>
                                <CategoryBadge category={trace.category} />
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-slate-500">
                                  {trace.execution_time_ms?.toFixed(2)} ms
                                </span>
                                {trace.triggered ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                ) : (
                                  <span className="w-4 h-4 rounded-full border-2 border-slate-300" />
                                )}
                              </div>
                            </div>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <div className="mt-2 p-3 bg-white rounded-lg border border-slate-200 text-sm">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <p className="text-xs text-slate-500 uppercase">Input Values</p>
                                  <pre className="mt-1 text-xs font-mono bg-slate-50 p-2 rounded overflow-x-auto">
                                    {JSON.stringify(trace.input_values, null, 2)}
                                  </pre>
                                </div>
                                {trace.action_applied && (
                                  <div>
                                    <p className="text-xs text-slate-500 uppercase">Action Applied</p>
                                    <pre className="mt-1 text-xs font-mono bg-slate-50 p-2 rounded overflow-x-auto">
                                      {JSON.stringify(trace.action_applied, null, 2)}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            </div>
                          </CollapsibleContent>
                        </Collapsible>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="border-slate-200 border-dashed">
                <CardContent className="py-16 text-center">
                  <div className="w-16 h-16 rounded-full bg-slate-100 flex items-center justify-center mx-auto mb-4">
                    <Play className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-700 mb-2">No Evaluation Yet</h3>
                  <p className="text-sm text-slate-500">
                    Fill in the proposal data and click "Evaluate Proposal" to see results
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div >
  );
};

export default EvaluationConsole;
