import { useMemo } from 'react';
import { Share } from 'react-native';

export function useStaffAnalytics(profiles: any[], documents: any[], sos: any[], inventory: any[], benefits: any[], configs: any = {}) {
  
  // 1. Calculate Revenue (Estimated)
  const revenue = useMemo(() => {
    const fees = configs.document_fees || {
      "Barangay Clearance": 50,
      "Certificate of Residency": 50,
      "Barangay ID": 100,
      "Business Clearance/Permit": 200,
      "Construction Clearance": 500
    };

    return documents
      .filter(d => d.status === 'ready' || d.status === 'received' || d.status === 'claimed')
      .reduce((acc, doc) => acc + (doc.amount || fees[doc.type] || 0), 0);
  }, [documents, configs]);

  // 1.1 Revenue Breakdown by Type
  const revenueByType = useMemo(() => {
    const fees = configs.document_fees || {};
    const breakdown: Record<string, number> = {};
    
    documents
      .filter(d => d.status === 'ready' || d.status === 'received' || d.status === 'claimed')
      .forEach(doc => {
        const amt = doc.amount || fees[doc.type] || 0;
        breakdown[doc.type] = (breakdown[doc.type] || 0) + amt;
      });

    return Object.entries(breakdown)
      .map(([name, value]) => ({
        name,
        value,
        color: `#${Math.floor(Math.random()*16777215).toString(16)}`
      }))
      .sort((a, b) => b.value - a.value);
  }, [documents, configs]);

  // 2. Weekly Request Trends (Last 7 Days)
  const requestTrends = useMemo(() => {
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const now = new Date();
    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(now.getDate() - (6 - i));
      return d;
    });

    const counts = last7Days.map(date => {
      const dateStr = date.toISOString().split('T')[0];
      return documents.filter(doc => (doc.created_at || doc.date).startsWith(dateStr)).length;
    });

    return {
      labels: last7Days.map(d => days[d.getDay()]),
      datasets: [{ data: counts }]
    };
  }, [documents]);

  // 3. Service Distribution
  const serviceDist = useMemo(() => {
    const colors = ["#1e3a8a", "#006c49", "#7c3aed", "#ba1a1a"];
    
    return [
      { name: 'Docs', population: documents.length, color: colors[0], legendFontColor: '#757682', legendFontSize: 12 },
      { name: 'Health', population: benefits.length, color: colors[1], legendFontColor: '#757682', legendFontSize: 12 },
      { name: 'Benefits', population: benefits.length, color: colors[2], legendFontColor: '#757682', legendFontSize: 12 },
      { name: 'SOS', population: sos.length, color: colors[3], legendFontColor: '#757682', legendFontSize: 12 }
    ];
  }, [documents, sos, benefits]);

  // 4. Export Report
  const handleExport = async () => {
    const csvContent = `
Barangay Hub Management Report
Generated: ${new Date().toLocaleString()}

SUMMARY:
Total Residents: ${profiles.length}
Total Documents: ${documents.length}
Total SOS Alerts: ${sos.length}
Estimated Revenue: ₱${revenue}

SERVICE BREAKDOWN:
Documents: ${documents.length}
Benefits: ${benefits.length}
SOS Alerts: ${sos.length}
    `.trim();

    try {
      await Share.share({
        message: csvContent,
        title: 'Barangay Hub Management Report'
      });
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  return {
    revenue, revenueByType, requestTrends, serviceDist, handleExport
  };
}
