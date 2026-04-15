import * as React from 'react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  FileText, 
  Building2, 
  Wallet, 
  Plus, 
  Upload, 
  CheckCircle2, 
  Clock, 
  ShieldCheck,
  Banknote,
  ChevronRight,
  AlertCircle,
  X
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';
import { Transaction, BusinessInfo, BankAccount } from './types';

export default function App() {
  // --- State ---
  const [activeTab, setActiveTab] = useState('dashboard');
  const [businessInfo, setBusinessInfo] = useState<BusinessInfo>({
    fullName: '',
    businessName: '',
    email: '',
    phone: '',
    kycStatus: 'None'
  });
  const [bankAccount, setBankAccount] = useState<BankAccount>({
    holderName: '',
    bankName: '',
    accountNumber: '',
    isConnected: false
  });
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStep, setUploadStep] = useState<'upload' | 'offer' | 'success'>('upload');
  const [currentInvoice, setCurrentInvoice] = useState<{
    amount: number;
    client: string;
    dueDate: string;
  } | null>(null);

  // --- Derived State ---
  const isKycApproved = businessInfo.kycStatus === 'Approved';
  const totalAdvanced = transactions.reduce((acc, t) => acc + t.advanceAmount, 0);
  const pendingAmount = transactions.filter(t => t.status !== 'Completed').reduce((acc, t) => acc + t.remainingAmount, 0);

  // --- Handlers ---
  const handleKycSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBusinessInfo(prev => ({ ...prev, kycStatus: 'Pending' }));
    toast.success('KYC documents submitted for verification');
    
    // Simulate approval after 3 seconds
    setTimeout(() => {
      setBusinessInfo(prev => ({ ...prev, kycStatus: 'Approved' }));
      toast.success('Your business identity has been verified!', {
        description: 'You can now start factoring invoices.',
      });
    }, 3000);
  };

  const handleFileUpload = () => {
    setIsUploading(true);
    // Simulate extraction
    setTimeout(() => {
      setIsUploading(false);
      setCurrentInvoice({
        amount: 2500,
        client: 'Gourmet Events Co.',
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      });
      setUploadStep('offer');
    }, 1500);
  };

  const handleAcceptOffer = () => {
    if (!currentInvoice) return;
    
    const fee = currentInvoice.amount * 0.025;
    const advance = currentInvoice.amount * 0.8;
    const remaining = currentInvoice.amount - advance - fee;

    const newTransaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      clientName: currentInvoice.client,
      invoiceAmount: currentInvoice.amount,
      advanceAmount: advance,
      feeAmount: fee,
      remainingAmount: remaining,
      dueDate: currentInvoice.dueDate,
      status: 'Advance Sent',
      createdAt: new Date().toISOString()
    };

    setTransactions([newTransaction, ...transactions]);
    setUploadStep('success');
    toast.success('Offer accepted!', {
      description: `$${advance.toLocaleString()} has been sent to your bank account.`
    });
  };

  const handleBankSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setBankAccount(prev => ({ ...prev, isConnected: true }));
    toast.success('Bank account connected successfully');
  };

  // --- UI Components ---
  const Sidebar = () => (
    <div className="w-64 border-r bg-zinc-50/50 h-screen flex flex-col p-6 hidden md:flex">
      <div className="flex items-center gap-2 mb-10 px-2">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
          <Wallet className="text-white h-5 w-5" />
        </div>
        <span className="font-bold text-xl tracking-tight">CaterFlow</span>
      </div>
      
      <nav className="space-y-1 flex-1">
        <SidebarItem 
          icon={<LayoutDashboard size={20} />} 
          label="Dashboard" 
          active={activeTab === 'dashboard'} 
          onClick={() => setActiveTab('dashboard')} 
        />
        <SidebarItem 
          icon={<FileText size={20} />} 
          label="Invoices" 
          active={activeTab === 'invoices'} 
          onClick={() => setActiveTab('invoices')} 
        />
        <SidebarItem 
          icon={<Building2 size={20} />} 
          label="Business Profile" 
          active={activeTab === 'profile'} 
          onClick={() => setActiveTab('profile')} 
        />
        <SidebarItem 
          icon={<Banknote size={20} />} 
          label="Bank Account" 
          active={activeTab === 'bank'} 
          onClick={() => setActiveTab('bank')} 
        />
      </nav>

      <div className="mt-auto pt-6 border-t">
        <div className="flex items-center gap-3 px-2">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-medium text-xs">
            {businessInfo.fullName ? businessInfo.fullName.charAt(0) : 'U'}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-medium truncate">{businessInfo.businessName || 'Your Business'}</p>
            <p className="text-xs text-zinc-500 truncate">{businessInfo.email || 'Not set'}</p>
          </div>
        </div>
      </div>
    </div>
  );

  const SidebarItem = ({ icon, label, active, onClick }: { icon: React.ReactNode, label: string, active: boolean, onClick: () => void }) => (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        active 
          ? 'bg-white text-indigo-600 shadow-sm border border-zinc-200' 
          : 'text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100'
      }`}
    >
      {icon}
      {label}
    </button>
  );

  return (
    <div className="flex h-screen bg-white font-sans text-zinc-900">
      <Sidebar />
      
      <main className="flex-1 overflow-y-auto">
        <div className="max-w-5xl mx-auto p-6 md:p-10">
          <AnimatePresence mode="wait">
            {/* --- Dashboard View --- */}
            {activeTab === 'dashboard' && (
              <motion.div 
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-8"
              >
                <div className="flex justify-between items-end">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight">Welcome back, {businessInfo.fullName.split(' ')[0] || 'Caterer'}</h1>
                    <p className="text-zinc-500 mt-1">Here's what's happening with your cash flow today.</p>
                  </div>
                  <Button onClick={() => setActiveTab('invoices')} className="bg-indigo-600 hover:bg-indigo-700">
                    <Plus className="mr-2 h-4 w-4" /> New Invoice
                  </Button>
                </div>

                {!isKycApproved && (
                  <Card className="border-indigo-100 bg-indigo-50/30">
                    <CardContent className="pt-6">
                      <div className="flex gap-4">
                        <div className="p-2 bg-indigo-100 rounded-full h-fit">
                          <ShieldCheck className="text-indigo-600 h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-indigo-900">Complete your verification</h3>
                          <p className="text-sm text-indigo-700/80 mt-1">
                            To start receiving advances on your invoices, we need to verify your business identity.
                          </p>
                          <Button 
                            variant="link" 
                            className="p-0 h-auto mt-2 text-indigo-600 font-semibold"
                            onClick={() => setActiveTab('profile')}
                          >
                            Verify identity now <ChevronRight className="ml-1 h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <StatCard 
                    title="Total Advanced" 
                    value={`$${totalAdvanced.toLocaleString()}`} 
                    icon={<Wallet className="text-indigo-600" />} 
                    description="Funds received to date"
                  />
                  <StatCard 
                    title="Pending Balance" 
                    value={`$${pendingAmount.toLocaleString()}`} 
                    icon={<Clock className="text-amber-600" />} 
                    description="Remaining 17.5% to be paid"
                  />
                  <StatCard 
                    title="Active Invoices" 
                    value={transactions.filter(t => t.status !== 'Completed').length.toString()} 
                    icon={<FileText className="text-emerald-600" />} 
                    description="Invoices currently being factored"
                  />
                </div>

                <div className="space-y-4">
                  <h2 className="text-xl font-semibold">Recent Transactions</h2>
                  <Card>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Client</TableHead>
                          <TableHead>Amount</TableHead>
                          <TableHead>Advance</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead className="text-right">Date</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {transactions.length === 0 ? (
                          <TableRow>
                            <TableCell colSpan={5} className="text-center py-10 text-zinc-400">
                              No transactions yet. Upload an invoice to get started.
                            </TableCell>
                          </TableRow>
                        ) : (
                          transactions.map((t) => (
                            <TableRow key={t.id}>
                              <TableCell className="font-medium">{t.clientName}</TableCell>
                              <TableCell>${t.invoiceAmount.toLocaleString()}</TableCell>
                              <TableCell className="text-emerald-600 font-medium">+${t.advanceAmount.toLocaleString()}</TableCell>
                              <TableCell>
                                <Badge variant={t.status === 'Advance Sent' ? 'secondary' : 'default'} className={t.status === 'Advance Sent' ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : ''}>
                                  {t.status}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-right text-zinc-500 text-sm">
                                {new Date(t.createdAt).toLocaleDateString()}
                              </TableCell>
                            </TableRow>
                          ))
                        )}
                      </TableBody>
                    </Table>
                  </Card>
                </div>
              </motion.div>
            )}

            {/* --- Invoices / Factoring Flow --- */}
            {activeTab === 'invoices' && (
              <motion.div 
                key="invoices"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-2xl mx-auto space-y-8"
              >
                <div className="text-center space-y-2">
                  <h1 className="text-3xl font-bold">Factor an Invoice</h1>
                  <p className="text-zinc-500">Upload your catering invoice and get 80% of the value today.</p>
                </div>

                {!isKycApproved ? (
                  <Card className="border-amber-200 bg-amber-50">
                    <CardContent className="pt-6 text-center space-y-4">
                      <AlertCircle className="mx-auto h-10 w-10 text-amber-600" />
                      <div className="space-y-1">
                        <h3 className="font-semibold text-amber-900">Verification Required</h3>
                        <p className="text-sm text-amber-700">You need to complete your business profile and identity verification before you can factor invoices.</p>
                      </div>
                      <Button onClick={() => setActiveTab('profile')} className="bg-amber-600 hover:bg-amber-700">
                        Complete Verification
                      </Button>
                    </CardContent>
                  </Card>
                ) : (
                  <div className="space-y-6">
                    {/* Stepper */}
                    <div className="flex justify-between items-center px-4">
                      <StepItem number={1} label="Upload" active={uploadStep === 'upload'} completed={uploadStep !== 'upload'} />
                      <div className="h-px bg-zinc-200 flex-1 mx-4" />
                      <StepItem number={2} label="Offer" active={uploadStep === 'offer'} completed={uploadStep === 'success'} />
                      <div className="h-px bg-zinc-200 flex-1 mx-4" />
                      <StepItem number={3} label="Success" active={uploadStep === 'success'} completed={uploadStep === 'success'} />
                    </div>

                    {uploadStep === 'upload' && (
                      <Card className="border-dashed border-2 hover:border-indigo-400 transition-colors cursor-pointer group" onClick={handleFileUpload}>
                        <CardContent className="py-16 flex flex-col items-center justify-center space-y-4">
                          {isUploading ? (
                            <div className="flex flex-col items-center space-y-4">
                              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
                              <p className="text-sm font-medium text-zinc-600">Extracting invoice data...</p>
                            </div>
                          ) : (
                            <>
                              <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center group-hover:bg-indigo-100 transition-colors">
                                <Upload className="text-indigo-600 h-8 w-8" />
                              </div>
                              <div className="text-center">
                                <p className="font-semibold text-lg">Click or drag invoice to upload</p>
                                <p className="text-sm text-zinc-500">PDF, PNG, or JPG (Max 10MB)</p>
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    )}

                    {uploadStep === 'offer' && currentInvoice && (
                      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                        <Card>
                          <CardHeader>
                            <CardTitle>Invoice Details</CardTitle>
                            <CardDescription>We've extracted these details from your upload.</CardDescription>
                          </CardHeader>
                          <CardContent className="grid grid-cols-2 gap-6">
                            <div className="space-y-1">
                              <Label className="text-zinc-500">Client Name</Label>
                              <p className="font-medium">{currentInvoice.client}</p>
                            </div>
                            <div className="space-y-1">
                              <Label className="text-zinc-500">Invoice Amount</Label>
                              <p className="font-medium text-xl">${currentInvoice.amount.toLocaleString()}</p>
                            </div>
                            <div className="space-y-1">
                              <Label className="text-zinc-500">Due Date</Label>
                              <p className="font-medium">{currentInvoice.dueDate}</p>
                            </div>
                          </CardContent>
                        </Card>

                        <Card className="bg-indigo-600 text-white border-none shadow-xl overflow-hidden relative">
                          <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Banknote size={120} />
                          </div>
                          <CardHeader>
                            <CardTitle className="text-indigo-100">Factoring Offer</CardTitle>
                            <div className="text-4xl font-bold mt-2">
                              ${(currentInvoice.amount * 0.8).toLocaleString()}
                              <span className="text-lg font-normal text-indigo-200 ml-2">advance today</span>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <Separator className="bg-indigo-500/50" />
                            <div className="space-y-3">
                              <div className="flex justify-between text-sm">
                                <span className="text-indigo-200">Advance (80%)</span>
                                <span className="font-medium">${(currentInvoice.amount * 0.8).toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-indigo-200">Remaining (17.5%)</span>
                                <span className="font-medium">${(currentInvoice.amount * 0.175).toLocaleString()}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-indigo-200">Fixed Fee (2.5%)</span>
                                <span className="font-medium">${(currentInvoice.amount * 0.025).toLocaleString()}</span>
                              </div>
                            </div>
                            <Separator className="bg-indigo-500/50" />
                            <div className="flex justify-between items-center pt-2">
                              <div>
                                <p className="text-xs text-indigo-200 uppercase tracking-wider font-semibold">Total to receive</p>
                                <p className="text-xl font-bold">${(currentInvoice.amount * 0.975).toLocaleString()}</p>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-indigo-200 uppercase tracking-wider font-semibold">Fee</p>
                                <p className="text-xl font-bold">${(currentInvoice.amount * 0.025).toLocaleString()}</p>
                              </div>
                            </div>
                          </CardContent>
                          <CardFooter className="bg-indigo-700/50 pt-6">
                            <Button onClick={handleAcceptOffer} className="w-full bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-lg py-6">
                              Accept Offer & Get Paid
                            </Button>
                          </CardFooter>
                        </Card>
                        
                        <Button variant="ghost" onClick={() => setUploadStep('upload')} className="w-full text-zinc-500">
                          <X className="mr-2 h-4 w-4" /> Cancel and start over
                        </Button>
                      </motion.div>
                    )}

                    {uploadStep === 'success' && (
                      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center space-y-6 py-10">
                        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                          <CheckCircle2 className="text-emerald-600 h-10 w-10" />
                        </div>
                        <div className="space-y-2">
                          <h2 className="text-3xl font-bold">Funds on the way!</h2>
                          <p className="text-zinc-500 max-w-sm mx-auto">
                            We've initiated the advance of <span className="font-bold text-zinc-900">${(currentInvoice!.amount * 0.8).toLocaleString()}</span> to your bank account.
                          </p>
                        </div>
                        <div className="flex gap-4 justify-center pt-4">
                          <Button variant="outline" onClick={() => { setUploadStep('upload'); setActiveTab('dashboard'); }}>
                            Go to Dashboard
                          </Button>
                          <Button onClick={() => setUploadStep('upload')} className="bg-indigo-600">
                            Factor another invoice
                          </Button>
                        </div>
                      </motion.div>
                    )}
                  </div>
                )}
              </motion.div>
            )}

            {/* --- Profile / KYC View --- */}
            {activeTab === 'profile' && (
              <motion.div 
                key="profile"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-2xl mx-auto space-y-8"
              >
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold">Business Profile</h1>
                  <p className="text-zinc-500">Verify your identity to unlock factoring services.</p>
                </div>

                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-center">
                      <CardTitle>Verification Status</CardTitle>
                      <Badge variant={businessInfo.kycStatus === 'Approved' ? 'default' : 'secondary'} className={businessInfo.kycStatus === 'Approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : ''}>
                        {businessInfo.kycStatus}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    {businessInfo.kycStatus === 'Approved' ? (
                      <div className="flex items-center gap-4 p-4 bg-emerald-50 rounded-lg border border-emerald-100">
                        <ShieldCheck className="text-emerald-600 h-10 w-10" />
                        <div>
                          <p className="font-semibold text-emerald-900">Your account is fully verified</p>
                          <p className="text-sm text-emerald-700">You have access to all factoring features and limits.</p>
                        </div>
                      </div>
                    ) : businessInfo.kycStatus === 'Pending' ? (
                      <div className="flex items-center gap-4 p-4 bg-indigo-50 rounded-lg border border-indigo-100">
                        <Clock className="text-indigo-600 h-10 w-10" />
                        <div>
                          <p className="font-semibold text-indigo-900">Verification in progress</p>
                          <p className="text-sm text-indigo-700">We are reviewing your documents. This usually takes less than 24 hours.</p>
                        </div>
                      </div>
                    ) : (
                      <form onSubmit={handleKycSubmit} className="space-y-6">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="fullName">Full Name</Label>
                            <Input 
                              id="fullName" 
                              placeholder="Jane Doe" 
                              required 
                              value={businessInfo.fullName}
                              onChange={e => setBusinessInfo(prev => ({ ...prev, fullName: e.target.value }))}
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="businessName">Business Name</Label>
                            <Input 
                              id="businessName" 
                              placeholder="Jane's Catering" 
                              required 
                              value={businessInfo.businessName}
                              onChange={e => setBusinessInfo(prev => ({ ...prev, businessName: e.target.value }))}
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="email">Business Email</Label>
                          <Input 
                            id="email" 
                            type="email" 
                            placeholder="jane@catering.com" 
                            required 
                            value={businessInfo.email}
                            onChange={e => setBusinessInfo(prev => ({ ...prev, email: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="phone">Phone Number</Label>
                          <Input 
                            id="phone" 
                            placeholder="+1 (555) 000-0000" 
                            required 
                            value={businessInfo.phone}
                            onChange={e => setBusinessInfo(prev => ({ ...prev, phone: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Upload ID (Passport or Driver's License)</Label>
                          <div className="border-2 border-dashed rounded-lg p-8 text-center space-y-2 hover:bg-zinc-50 transition-colors cursor-pointer">
                            <Upload className="mx-auto h-8 w-8 text-zinc-400" />
                            <p className="text-sm font-medium">Click to upload document</p>
                            <p className="text-xs text-zinc-500">Max file size 5MB</p>
                          </div>
                        </div>
                        <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700">
                          Submit for Verification
                        </Button>
                      </form>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* --- Bank Account View --- */}
            {activeTab === 'bank' && (
              <motion.div 
                key="bank"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="max-w-2xl mx-auto space-y-8"
              >
                <div className="space-y-2">
                  <h1 className="text-3xl font-bold">Bank Account</h1>
                  <p className="text-zinc-500">Where you receive your factoring advances.</p>
                </div>

                {bankAccount.isConnected ? (
                  <Card className="overflow-hidden border-indigo-100">
                    <div className="bg-indigo-600 p-6 text-white flex justify-between items-start">
                      <div className="space-y-1">
                        <p className="text-indigo-200 text-xs uppercase tracking-widest font-bold">Connected Account</p>
                        <h3 className="text-xl font-bold">{bankAccount.bankName}</h3>
                      </div>
                      <div className="p-2 bg-white/10 rounded-lg">
                        <Building2 className="h-6 w-6" />
                      </div>
                    </div>
                    <CardContent className="pt-6 space-y-6">
                      <div className="grid grid-cols-2 gap-6">
                        <div className="space-y-1">
                          <Label className="text-zinc-500">Account Holder</Label>
                          <p className="font-medium">{bankAccount.holderName}</p>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-zinc-500">Account Number</Label>
                          <p className="font-medium">•••• •••• {bankAccount.accountNumber.slice(-4)}</p>
                        </div>
                      </div>
                      <Separator />
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2 text-emerald-600 text-sm font-medium">
                          <CheckCircle2 size={16} /> Verified and ready
                        </div>
                        <Button variant="outline" size="sm" onClick={() => setBankAccount(prev => ({ ...prev, isConnected: false }))}>
                          Change Account
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ) : (
                  <Card>
                    <CardHeader>
                      <CardTitle>Connect Bank Account</CardTitle>
                      <CardDescription>Enter your business bank details to receive funds.</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <form onSubmit={handleBankSubmit} className="space-y-6">
                        <div className="space-y-2">
                          <Label htmlFor="holderName">Account Holder Name</Label>
                          <Input 
                            id="holderName" 
                            placeholder="Jane's Catering LLC" 
                            required 
                            value={bankAccount.holderName}
                            onChange={e => setBankAccount(prev => ({ ...prev, holderName: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="bankName">Bank Name</Label>
                          <Input 
                            id="bankName" 
                            placeholder="Chase, Wells Fargo, etc." 
                            required 
                            value={bankAccount.bankName}
                            onChange={e => setBankAccount(prev => ({ ...prev, bankName: e.target.value }))}
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="accountNumber">Account Number</Label>
                          <Input 
                            id="accountNumber" 
                            placeholder="1234567890" 
                            required 
                            value={bankAccount.accountNumber}
                            onChange={e => setBankAccount(prev => ({ ...prev, accountNumber: e.target.value }))}
                          />
                        </div>
                        <Button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700">
                          Connect Account
                        </Button>
                      </form>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
      <Toaster position="top-right" />
    </div>
  );
}

// --- Helper Components ---

function StatCard({ title, value, icon, description }: { title: string, value: string, icon: React.ReactNode, description: string }) {
  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-zinc-500">{title}</CardTitle>
        <div className="p-2 bg-zinc-50 rounded-lg">
          {icon}
        </div>
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        <p className="text-xs text-zinc-400 mt-1">{description}</p>
      </CardContent>
    </Card>
  );
}

function StepItem({ number, label, active, completed }: { number: number, label: string, active: boolean, completed: boolean }) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-colors ${
        completed ? 'bg-emerald-500 text-white' : 
        active ? 'bg-indigo-600 text-white' : 
        'bg-zinc-100 text-zinc-400'
      }`}>
        {completed ? <CheckCircle2 size={16} /> : number}
      </div>
      <span className={`text-xs font-semibold uppercase tracking-wider ${
        active ? 'text-indigo-600' : 'text-zinc-400'
      }`}>
        {label}
      </span>
    </div>
  );
}
