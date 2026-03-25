/**
 * Messaging Service (SMS Simulation)
 * Prepares the infrastructure for Twilio or local SMS provider integration.
 */

class MessagingService {
  private simulateDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  async sendSOSAlert(residentName: string, location: string, responders: string[]): Promise<void> {
    console.log(`[SMS] TRIGGER: SOS ALERT FROM ${residentName.toUpperCase()}`);
    console.log(`[SMS] LOCATION: ${location}`);
    
    for (const responderId of responders) {
      await this.simulateDelay(200);
      console.log(`[SMS] DISPATCHED TO RESPONDER ${responderId}: "CRITICAL: SOS from ${residentName}. Location: ${location}. Respond immediately."`);
    }
  }

  async sendAppointmentReminder(phoneNumber: string, type: string, time: string): Promise<void> {
    await this.simulateDelay(500);
    console.log(`[SMS] SENT TO ${phoneNumber}: "Reminder: You have a ${type} appointment today at ${time}. Brgy Health Center."`);
  }

  async sendLuponNotice(phoneNumber: string, caseId: string, hearingDate: string): Promise<void> {
    await this.simulateDelay(800);
    console.log(`[SMS] SENT TO ${phoneNumber}: "Formal Notice: Mediation for Case ${caseId} is set for ${hearingDate}. Your presence is required."`);
  }

  async sendMediationNotice(phoneNumber: string, nature: string, date: string, time: string): Promise<void> {
    await this.simulateDelay(800);
    console.log(`[SMS] SENT TO ${phoneNumber}: "LUPON ALERT: Mediation for '${nature}' scheduled on ${date} at ${time}. Brgy Hall."`);
  }

  async sendVerificationUpdate(phoneNumber: string, status: 'verified' | 'rejected'): Promise<void> {
    const msg = status === 'verified' 
      ? 'Your residency has been verified. You now have full access to Barangay Hub services.'
      : 'Your verification was rejected. Please visit the Barangay Hall with valid documents.';
    
    await this.simulateDelay(1000);
    console.log(`[SMS] SENT TO ${phoneNumber}: "${msg}"`);
  }

  async sendDocumentStatusUpdate(phoneNumber: string, documentType: string, status: string): Promise<void> {
    const msg = `UPDATE: Your request for ${documentType} is now ${status.toUpperCase().replace('_', ' ')}. Please check the app for details.`;
    
    await this.simulateDelay(1200);
    console.log(`[SMS] SENT TO ${phoneNumber}: "${msg}"`);
  }

  async sendMedicineStatusUpdate(phoneNumber: string, itemName: string, status: string): Promise<void> {
    const msg = status === 'ready' 
      ? `HEALTH ALERT: Your request for ${itemName} is READY for pickup at the health center.`
      : `HEALTH UPDATE: Your medicine request for ${itemName} is now ${status.toUpperCase()}.`;
    
    await this.simulateDelay(1000);
    console.log(`[SMS] SENT TO ${phoneNumber}: "${msg}"`);
  }
}

export const messagingService = new MessagingService();
