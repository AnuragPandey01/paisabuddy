import React, { useEffect, useState } from 'react'
import { Card } from './ui/card'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { Badge } from './ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from './ui/accordion'
import { Calendar, Pause, Search, Wallet } from 'lucide-react'
import { Play } from 'lucide-react'
import SipCalculator from './sip-calculator'
import pb from '@/lib/pb'
import { id } from 'date-fns/locale'

const Sip = () => {
  const [searchQuery, setSearchQuery] = useState('')
  
  // SIP Purchase Modal States
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedSip, setSelectedSip] = useState<any>(null)
  const [sipAmount, setSipAmount] = useState('')
  const [sipFrequency, setSipFrequency] = useState('Monthly')
  const [isLoading, setIsLoading] = useState(false)
  const [sipSuggestions, setSipSuggestions] = useState([])
  const [activeSIPs, setActiveSIPs] = useState([])
  const [refreshFlag, setRefreshFlag] = useState(false);

  useEffect(()=> {
    async function getData() {
      try {
        const records = await pb.collection('mutual_funds').getFullList({requestKey: null});
        const investmentRecords = await pb.collection('mutual_funds_investments').getList(1, 50, {expand: 'company_id'});
        console.log('Raw investment records:', investmentRecords);
        if (investmentRecords && investmentRecords.items.length > 0) {
          const activeSIPsData = investmentRecords.items.map((record: any) => ({
            id: record.id,
            name: record.expand?.company_id?.company_name || `Unknown Company (${record.company_id})`,
            amount: `₹${(record.buy_price * record.quantity).toLocaleString()}`,
            frequency: 'Stock Holdings',
            nextDate: 'N/A',
            returns: record.sell_price > 0 ? 
              `+${(((record.sell_price - record.buy_price) / record.buy_price) * 100).toFixed(1)}%` : 
              '+0.0%',
            status: record.sell_date ? 'sold' : 'active',
            buy_price: record.buy_price,
            quantity: record.quantity,
            total_investment: record.buy_price * record.quantity,
            symbol: record.expand?.company_id?.symbol || 'N/A',
            market_cap_category: record.expand?.company_id?.market_cap_category || 'N/A'
          }));

          console.log('Fetched investment records:', activeSIPsData);

          setActiveSIPs(activeSIPsData);
        } else {
          console.log('No investment records found');
          setActiveSIPs([]);
        }
        const transformedData = records[0]?.data?.map((fund: any) => ({
          name: fund.fund_name,
          risk: fund.risk_level,
          minAmount: "₹500",
          expectedReturn: fund.expected_returns_pa,
          fundType: fund.fund_type
        })) || []
        
        setSipSuggestions(transformedData)
      } catch (error) {
        console.error('Error fetching mutual funds:', error)
      }
    } 
    getData()
  }, [refreshFlag])

  const filteredSuggestions = sipSuggestions.filter((sip: any) => 
    sip.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sip.risk.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Functions for SIP Purchase
  const handleStartSIP = (sipData: any) => {
    setSelectedSip(sipData)
    setSipAmount(sipData.minAmount.replace('₹', '').replace(',', ''))
    setSipFrequency('Monthly')
    setIsModalOpen(true)
  }

  const handleConfirmPurchase = async (id: string) => {
    if (!selectedSip || !sipAmount) return
    
    setIsLoading(true)

    // const check  = pb.collection('mutual_funds_investments').getOne('RECORD_ID', {fund_name});
    
    try {
      const newSIP = {
        name: selectedSip.name,
        amount: `₹${parseInt(sipAmount).toLocaleString()}`,
        frequency: sipFrequency,
        nextDate: getNextSipDate(sipFrequency),
        returns: '+0.0%',
        status: 'active',
      }
      
      await pb.collection('mutual_funds_investments').create({data: newSIP, user_id: pb.authStore.model?.id});
      const updatedInvestmentRecords = await pb.collection('mutual_funds_investments').getFullList({requestKey: null});
      if (updatedInvestmentRecords && updatedInvestmentRecords.length > 0) {
        const activeSIPsData = updatedInvestmentRecords.map((record: any) => record.data);
        setActiveSIPs(activeSIPsData);
      }
      
      console.log('New SIP created successfully');
    } catch (error) {
      console.error('Error starting SIP:', error)
      alert('Failed to start SIP. Please try again.')
    } finally {
      setIsLoading(false)
      setIsModalOpen(false)
    }
  }

  const getNextSipDate = (frequency: string) => {
    const today = new Date()
    let nextDate = new Date(today)
    
    switch (frequency) {
      case 'Weekly':
        nextDate.setDate(today.getDate() + 7)
        break
      case 'Monthly':
        nextDate.setMonth(today.getMonth() + 1)
        break
      case 'Quarterly':
        nextDate.setMonth(today.getMonth() + 3)
        break
      default:
        nextDate.setMonth(today.getMonth() + 1)
    }
    
    return `${nextDate.getDate()} ${nextDate.toLocaleDateString('en-US', { month: 'short' })}`
  }

  const resetModal = () => {
    setIsModalOpen(false)
    setSelectedSip(null)
    setSipAmount('')
    setSipFrequency('Monthly')
  }

  return (
    <div className="space-y-6 lg:space-y-8">
            {/* SIP Calculator Section - Accordion */}
            <Accordion type="single" collapsible className="w-full">
              <AccordionItem value="sip-calculator" className="border rounded-lg">
                <AccordionTrigger className="px-4 py-4 hover:no-underline">
                  <div className="flex items-center gap-3 text-left">
                    <div className="p-2 bg-primary/10 rounded-lg">
                      <Wallet className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h2 className="text-lg font-semibold text-foreground">SIP Calculator</h2>
                      <p className="text-sm text-muted-foreground">Plan and calculate your systematic investment returns</p>
                    </div>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="px-4 pb-4">
                  <SipCalculator />
                </AccordionContent>
              </AccordionItem>
            </Accordion>

            {/* Minimal SIP Overview */}
            <Card className="relative overflow-hidden p-4 lg:p-6">
              {/* Subtle Background */}
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent"></div>
              
              {/* Content */}
              <div className="relative">
                <div className="flex items-center justify-between">
                  {/* Main Investment Amount */}
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Wallet className="w-4 h-4 text-primary" />
                      <span className="text-xs text-muted-foreground">Total Investment</span>
                    </div>
                    <h2 className="text-2xl lg:text-3xl font-bold text-foreground">
                      ₹{activeSIPs.reduce((total: number, sip: any) => {
                        // For stock holdings, we'll show total investment amount
                        return total + (sip.total_investment || 0);
                      }, 0).toLocaleString()}
                    </h2>
                  </div>

                  {/* Stats */}
                  <div className="flex gap-6 text-right">
                    <div>
                      <p className="text-lg font-semibold text-foreground">{activeSIPs.length}</p>
                      <p className="text-xs text-muted-foreground">Active</p>
                    </div>
                  </div>
                </div>
              </div>
            </Card>

            {/* User's SIPs Grid Section */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl lg:text-2xl font-semibold text-foreground">Your Investments</h2>
              </div>
              
              {/* SIPs Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 lg:gap-6">
                {activeSIPs.map((sip, index) => (
                  <Card key={index} className="p-4 lg:p-6 bg-gradient-to-br from-card to-card/80 border-border/50 hover:shadow-lg transition-all">
                    <div className="space-y-4">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-foreground text-sm lg:text-base line-clamp-2">{sip.name}</h3>
                          <p className="text-xs lg:text-sm text-muted-foreground mt-1">
                            {sip.symbol} • {sip.quantity} shares • {sip.amount}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 ml-2">
                          <Badge className="text-xs">
                            {sip.status === "active" ? "Active" : "Paused"}
                          </Badge>
                          <button className="p-1 hover:bg-muted rounded transition-colors">
                            {sip.status === "active" ? (
                              <Pause className="w-3 h-3 lg:w-4 lg:h-4 text-muted-foreground" />
                            ) : (
                              <Play className="w-3 h-3 lg:w-4 lg:h-4 text-emerald-500" />
                            )}
                          </button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-xs lg:text-sm text-muted-foreground">
                          <Calendar className="w-3 h-3 lg:w-4 lg:h-4" />
                          <span>Next: {sip.nextDate}</span>
                        </div>
                        <div className="text-right">
                          <p className="text-sm lg:text-lg font-semibold text-emerald-500">{sip.returns}</p>
                          <p className="text-xs text-muted-foreground">Returns</p>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            {/* Search Bar Section */}
            <div className="space-y-4">
              <h2 className="text-xl lg:text-2xl font-semibold text-foreground">Discover SIPs</h2>
              <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search SIPs by name or risk level..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10 pr-4"
                />
              </div>
            </div>

            {/* Recommended SIPs Section */}
            <div className="space-y-4">
              <h3 className="text-lg lg:text-xl font-medium text-foreground">
                {searchQuery ? `Search Results (${filteredSuggestions.length})` : 'Recommended for You'}
              </h3>
              
              {filteredSuggestions.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
                  {filteredSuggestions.map((suggestion, index) => (
                    <Card key={index} className="p-4 lg:p-6 bg-gradient-to-br from-card to-card/50 border-border/50 hover:shadow-lg transition-all cursor-pointer group">
                      <div className="space-y-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h4 className="font-semibold text-foreground text-sm lg:text-base">{suggestion.name}</h4>
                            <p className="text-xs text-muted-foreground mt-1">{suggestion.fundType}</p>
                            <div className="flex items-center gap-3 mt-2">
                              <Badge className="text-xs">
                                {suggestion.risk} Risk
                              </Badge>
                              <span className="text-xs text-muted-foreground">Min: {suggestion.minAmount}</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm lg:text-lg font-semibold text-emerald-500">{suggestion.expectedReturn}</p>
                            <p className="text-xs text-muted-foreground">Expected Returns</p>
                          </div>
                          <button 
                            className="px-3 py-1.5 lg:px-4 lg:py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors text-xs lg:text-sm group-hover:shadow-md"
                            onClick={() => handleStartSIP(suggestion)}
                          >
                            Start SIP
                          </button>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <p className="text-muted-foreground">No SIPs found matching your search criteria.</p>
                </div>
              )}
            </div>

            {/* SIP Purchase Modal */}
            <Dialog open={isModalOpen} onOpenChange={resetModal}>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>Start SIP Investment</DialogTitle>
                  <DialogDescription>
                    {selectedSip && `Set up your systematic investment plan for ${selectedSip.name}`}
                  </DialogDescription>
                </DialogHeader>
                
                {selectedSip && (
                  <div className="space-y-6 py-4">
                    {/* SIP Details */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Fund:</span>
                        <span className="text-sm">{selectedSip.name}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Risk Level:</span>
                        <Badge variant="outline" className="text-xs">
                          {selectedSip.risk} Risk
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Expected Returns:</span>
                        <span className="text-sm text-emerald-600">{selectedSip.expectedReturn}</span>
                      </div>
                    </div>
                    
                    {/* Investment Amount */}
                    <div className="space-y-2">
                      <label htmlFor="amount" className="text-sm font-medium">
                        Investment Amount
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-sm text-muted-foreground">
                          ₹
                        </span>
                        <Input
                          id="amount"
                          type="number"
                          value={sipAmount}
                          onChange={(e) => setSipAmount(e.target.value)}
                          placeholder={selectedSip.minAmount.replace('₹', '').replace(',', '')}
                          className="pl-8"
                          min={parseInt(selectedSip.minAmount.replace('₹', '').replace(',', ''))}
                        />
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Minimum amount: {selectedSip.minAmount}
                      </p>
                      {sipAmount && parseInt(sipAmount) < parseInt(selectedSip.minAmount.replace('₹', '').replace(',', '')) && (
                        <p className="text-xs text-red-500">
                          Amount must be at least {selectedSip.minAmount}
                        </p>
                      )}
                    </div>
                    
                    {/* Investment Frequency */}
                    <div className="space-y-2">
                      <label htmlFor="frequency" className="text-sm font-medium">
                        Investment Frequency
                      </label>
                      <Select value={sipFrequency} onValueChange={setSipFrequency}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select frequency" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Weekly">Weekly</SelectItem>
                          <SelectItem value="Monthly">Monthly</SelectItem>
                          <SelectItem value="Quarterly">Quarterly</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    {/* Investment Summary */}
                    {sipAmount && (
                      <div className="bg-muted/50 p-4 rounded-lg space-y-2">
                        <h4 className="text-sm font-medium">Investment Summary</h4>
                        <div className="flex justify-between text-sm">
                          <span>Amount per installment:</span>
                          <span className="font-medium">₹{parseInt(sipAmount || '0').toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Frequency:</span>
                          <span className="font-medium">{sipFrequency}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span>Next payment:</span>
                          <span className="font-medium">{getNextSipDate(sipFrequency)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                <DialogFooter>
                  <Button variant="outline" onClick={resetModal} disabled={isLoading}>
                    Cancel
                  </Button>
                  <Button 
                    onClick={() => handleConfirmPurchase(selectedSip?.id)} 
                    disabled={isLoading || !sipAmount || parseInt(sipAmount) < parseInt(selectedSip?.minAmount?.replace('₹', '').replace(',', '') || '0')}
                    className="min-w-[100px]"
                  >
                    {isLoading ? 'Starting SIP...' : 'Start SIP'}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
  )
}

export default Sip
