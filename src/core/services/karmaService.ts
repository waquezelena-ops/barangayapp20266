import { supabase } from './supabase';

export const KarmaService = {
  /**
   * Increments the karma of a resident.
   * Typically:
   * - Verified Status Initial: +100
   * - Document Success: +10
   * - Health Appt Success: +10
   * - Lupon Filing: +5
   */
  async incrementKarma(residentId: string, amount: number) {
    try {
      // First, get current karma
      const { data, error: fetchError } = await supabase
        .from('profiles')
        .select('karma')
        .eq('id', residentId)
        .single();

      if (fetchError) throw fetchError;

      const currentKarma = data?.karma || 0;
      const newKarma = currentKarma + amount;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ karma: newKarma })
        .eq('id', residentId);
      
      if (updateError) throw updateError;
      return { success: true, newKarma };
    } catch (e) {
      console.error("[KarmaService] Update Failed:", e);
      return { success: false, error: e };
    }
  },

  async setInitialVerifiedKarma(residentId: string) {
    return this.incrementKarma(residentId, 100);
  }
};
