import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Button } from './ui/button';
import { Alert, AlertDescription } from './ui/alert';
import { Separator } from './ui/separator';
import { Calculator, AlertCircle, Info } from 'lucide-react';
import onenesLogo from 'figma:asset/3841cc7fa9e84e3b8423870bd6ed97e58258253c.png';

interface HRAInputs {
  basicSalary: string;
  dearnessAllowance: string;
  hraReceived: string;
  rentPaid: string;
  city: string;
  salaryFrequency: 'monthly' | 'annual';
}

interface HRAResult {
  exemption: number;
  taxableHRA: number;
  calculation: {
    actualHRA: number;
    rentMinus10Percent: number;
    percentageOfSalary: number;
  };
}

const metroCities = ['Delhi', 'Mumbai', 'Kolkata', 'Chennai'];

export function HRACalculator() {
  const [inputs, setInputs] = useState<HRAInputs>({
    basicSalary: '',
    dearnessAllowance: '',
    hraReceived: '',
    rentPaid: '',
    city: '',
    salaryFrequency: 'monthly'
  });

  const [result, setResult] = useState<HRAResult | null>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const validateInputs = (): string[] => {
    const newErrors: string[] = [];
    
    if (!inputs.basicSalary || parseFloat(inputs.basicSalary) <= 0) {
      newErrors.push('Basic salary must be a positive number');
    }
    
    if (inputs.dearnessAllowance && parseFloat(inputs.dearnessAllowance) < 0) {
      newErrors.push('Dearness allowance cannot be negative');
    }
    
    if (!inputs.hraReceived || parseFloat(inputs.hraReceived) < 0) {
      newErrors.push('HRA received must be a non-negative number');
    }
    
    if (!inputs.rentPaid || parseFloat(inputs.rentPaid) <= 0) {
      newErrors.push('Rent paid must be a positive number');
    }
    
    if (!inputs.city) {
      newErrors.push('Please select a city');
    }

    return newErrors;
  };

  const calculateHRAExemption = (): HRAResult | null => {
    const validationErrors = validateInputs();
    setErrors(validationErrors);
    
    if (validationErrors.length > 0) {
      return null;
    }

    const basicSalary = parseFloat(inputs.basicSalary);
    const da = parseFloat(inputs.dearnessAllowance) || 0;
    const hraReceived = parseFloat(inputs.hraReceived);
    const rentPaid = parseFloat(inputs.rentPaid);
    
    // Convert to annual if monthly
    const multiplier = inputs.salaryFrequency === 'monthly' ? 12 : 1;
    const annualBasicSalary = basicSalary * multiplier;
    const annualDA = da * multiplier;
    const annualHRAReceived = hraReceived * multiplier;
    const annualRentPaid = rentPaid * multiplier;
    
    const totalSalary = annualBasicSalary + annualDA;
    
    // Calculate the three criteria
    const actualHRA = annualHRAReceived;
    const rentMinus10Percent = annualRentPaid - (totalSalary * 0.1);
    const isMetro = metroCities.includes(inputs.city);
    const percentageOfSalary = totalSalary * (isMetro ? 0.5 : 0.4);
    
    // HRA exemption is minimum of the three
    const exemption = Math.max(0, Math.min(actualHRA, rentMinus10Percent, percentageOfSalary));
    const taxableHRA = Math.max(0, actualHRA - exemption);
    
    return {
      exemption,
      taxableHRA,
      calculation: {
        actualHRA,
        rentMinus10Percent,
        percentageOfSalary
      }
    };
  };

  const handleCalculate = () => {
    const calculationResult = calculateHRAExemption();
    setResult(calculationResult);
  };

  const handleInputChange = (field: keyof HRAInputs, value: string) => {
    setInputs(prev => ({ ...prev, [field]: value }));
    // Clear results when inputs change
    if (result) {
      setResult(null);
    }
  };

  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header with Logo */}
      <div className="bg-primary text-primary-foreground py-6 px-4 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <img 
              src={onenesLogo} 
              alt="ONENESS Compliance Consulting India" 
              className="h-16 sm:h-20 w-auto object-contain"
            />
            <div className="text-center sm:text-left">
              <h1 className="text-2xl sm:text-3xl font-bold mb-1">HRA Exemption Calculator</h1>
              <p className="text-blue-100">Section 10(13A) Income Tax Act, 1961</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto p-6 space-y-6">
        <Card className="shadow-xl border-0">
          <CardHeader className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-t-lg">
            <CardTitle className="flex items-center gap-2">
              <Calculator className="h-6 w-6" />
              Calculate Your HRA Exemption
            </CardTitle>
            <CardDescription className="text-blue-100">
              Enter your salary details to calculate House Rent Allowance exemption as per tax regulations
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-6 p-6">
            {/* Input Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="salaryFrequency" className="text-blue-800">Salary Frequency</Label>
                <Select 
                  value={inputs.salaryFrequency} 
                  onValueChange={(value: 'monthly' | 'annual') => handleInputChange('salaryFrequency', value)}
                >
                  <SelectTrigger className="border-blue-200 focus:border-blue-500">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">Monthly</SelectItem>
                    <SelectItem value="annual">Annual</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="basicSalary" className="text-blue-800">
                  Basic Salary ({inputs.salaryFrequency})
                </Label>
                <Input
                  id="basicSalary"
                  type="number"
                  placeholder="Enter basic salary"
                  value={inputs.basicSalary}
                  onChange={(e) => handleInputChange('basicSalary', e.target.value)}
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dearnessAllowance" className="text-blue-800">
                  Dearness Allowance ({inputs.salaryFrequency}) - Optional
                </Label>
                <Input
                  id="dearnessAllowance"
                  type="number"
                  placeholder="Enter DA (if considered for retirement benefits)"
                  value={inputs.dearnessAllowance}
                  onChange={(e) => handleInputChange('dearnessAllowance', e.target.value)}
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hraReceived" className="text-blue-800">
                  HRA Received ({inputs.salaryFrequency})
                </Label>
                <Input
                  id="hraReceived"
                  type="number"
                  placeholder="Enter HRA received"
                  value={inputs.hraReceived}
                  onChange={(e) => handleInputChange('hraReceived', e.target.value)}
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="rentPaid" className="text-blue-800">
                  Rent Paid ({inputs.salaryFrequency})
                </Label>
                <Input
                  id="rentPaid"
                  type="number"
                  placeholder="Enter rent paid"
                  value={inputs.rentPaid}
                  onChange={(e) => handleInputChange('rentPaid', e.target.value)}
                  className="border-blue-200 focus:border-blue-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="city" className="text-blue-800">City of Residence</Label>
                <Select value={inputs.city} onValueChange={(value) => handleInputChange('city', value)}>
                  <SelectTrigger className="border-blue-200 focus:border-blue-500">
                    <SelectValue placeholder="Select your city" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Delhi">Delhi (Metro)</SelectItem>
                    <SelectItem value="Mumbai">Mumbai (Metro)</SelectItem>
                    <SelectItem value="Kolkata">Kolkata (Metro)</SelectItem>
                    <SelectItem value="Chennai">Chennai (Metro)</SelectItem>
                    <SelectItem value="Bangalore">Bangalore (Non-Metro)</SelectItem>
                    <SelectItem value="Hyderabad">Hyderabad (Non-Metro)</SelectItem>
                    <SelectItem value="Pune">Pune (Non-Metro)</SelectItem>
                    <SelectItem value="Ahmedabad">Ahmedabad (Non-Metro)</SelectItem>
                    <SelectItem value="Other">Other (Non-Metro)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Error Messages */}
            {errors.length > 0 && (
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <ul className="list-disc list-inside space-y-1">
                    {errors.map((error, index) => (
                      <li key={index}>{error}</li>
                    ))}
                  </ul>
                </AlertDescription>
              </Alert>
            )}

            {/* Calculate Button */}
            <Button 
              onClick={handleCalculate} 
              className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg"
            >
              <Calculator className="h-4 w-4 mr-2" />
              Calculate HRA Exemption
            </Button>

            {/* Results */}
            {result && (
              <div className="space-y-4">
                <Separator className="my-6" />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="border-green-200 shadow-lg">
                    <CardHeader className="pb-3 bg-green-50">
                      <CardTitle className="text-lg text-green-800">HRA Exemption</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="text-2xl font-bold text-green-600">
                        {formatCurrency(result.exemption)}
                      </div>
                      <p className="text-sm text-green-600 mt-1">
                        Annual exemption amount
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="border-orange-200 shadow-lg">
                    <CardHeader className="pb-3 bg-orange-50">
                      <CardTitle className="text-lg text-orange-800">Taxable HRA</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4">
                      <div className="text-2xl font-bold text-orange-600">
                        {formatCurrency(result.taxableHRA)}
                      </div>
                      <p className="text-sm text-orange-600 mt-1">
                        Annual taxable amount
                      </p>
                    </CardContent>
                  </Card>
                </div>

                {/* Calculation Breakdown */}
                <Card className="border-blue-200 shadow-lg">
                  <CardHeader className="bg-blue-50">
                    <CardTitle className="text-lg flex items-center gap-2 text-blue-800">
                      <Info className="h-5 w-5" />
                      Calculation Breakdown
                    </CardTitle>
                    <CardDescription className="text-blue-600">
                      HRA exemption is the minimum of these three amounts:
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border border-blue-100">
                        <span className="text-blue-800">1. Actual HRA received</span>
                        <span className="font-semibold text-blue-900">{formatCurrency(result.calculation.actualHRA)}</span>
                      </div>
                      
                      <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border border-blue-100">
                        <span className="text-blue-800">2. Rent paid minus 10% of salary</span>
                        <span className="font-semibold text-blue-900">{formatCurrency(Math.max(0, result.calculation.rentMinus10Percent))}</span>
                      </div>
                      
                      <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg border border-blue-100">
                        <span className="text-blue-800">
                          3. {metroCities.includes(inputs.city) ? '50%' : '40%'} of salary 
                          {metroCities.includes(inputs.city) ? ' (Metro city)' : ' (Non-metro city)'}
                        </span>
                        <span className="font-semibold text-blue-900">{formatCurrency(result.calculation.percentageOfSalary)}</span>
                      </div>
                      
                      <Separator className="my-3" />
                      
                      <div className="flex justify-between items-center p-4 bg-gradient-to-r from-green-100 to-blue-100 rounded-lg border-2 border-green-200 font-medium">
                        <span className="text-green-800 font-bold">Minimum (HRA Exemption)</span>
                        <span className="text-green-600 font-bold text-lg">{formatCurrency(result.exemption)}</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}