import { useState, useEffect } from 'react';
import { useAuth } from '@core/context/AuthContext';
import { useDocumentApplication } from './useDocumentApplication';
import { useLuponMediation } from './useLuponMediation';
import { useHealthServices } from './useHealthServices';
import { useServiceCore } from './useServiceCore';

export type ResidentMode = 'documents' | 'lupon' | 'health';

export const useDocumentRequest = (initialMode: ResidentMode = 'documents') => {
  const { profile } = useAuth();
  const [mode, setMode] = useState<ResidentMode>(initialMode);
  const [activeTab, setActiveTab] = useState<'apply' | 'history'>('apply');
  
  // UI State (Managed in orchestrator for coordination)
  const [showTypePicker, setShowTypePicker] = useState(false);
  const [showMedicineModal, setShowMedicineModal] = useState(false);
  const [selectedMedicine, setSelectedMedicine] = useState<any>(null);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showLuponModal, setShowLuponModal] = useState(false);
  const [showHealthModal, setShowHealthModal] = useState(false);
  const [showNaturePicker, setShowNaturePicker] = useState(false);
  const [showHealthServicePicker, setShowHealthServicePicker] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [pickerTarget, setPickerTarget] = useState<'lupon' | 'health'>('lupon');

  // Shared Core Logic
  const core = useServiceCore(profile, mode);
  const { fetchAllHistory, checkAndSync, fetchConfig, occupiedSlots, dailyTotal } = core;

  // Domain Specific Logic
  const docApp = useDocumentApplication(profile, core.config, fetchAllHistory);
  const luponMed = useLuponMediation(profile, fetchAllHistory);
  const healthServ = useHealthServices(profile, fetchAllHistory);

  // Unified submitting state
  const submitting = docApp.submitting || luponMed.submitting || healthServ.submitting;

  useEffect(() => {
    if (activeTab === 'history' || luponMed.luponTab === 'history' || healthServ.healthTab === 'history') {
      fetchAllHistory();
    } else if (healthServ.healthTab === 'records') {
      healthServ.fetchHealthRecords();
    } else if (mode === 'health') {
      healthServ.fetchHealthData();
    } else {
      checkAndSync();
      fetchConfig();
    }
  }, [activeTab, luponMed.luponTab, healthServ.healthTab, mode]);

  return {
    // Identity & Main Mode
    profile, mode, setMode, activeTab, setActiveTab,
    submitting,

    // Document Application State & Actions
    docType: docApp.docType, setDocType: docApp.setDocType,
    flowStep: docApp.flowStep, setFlowStep: docApp.setFlowStep,
    formData: docApp.formData, setFormData: (data: any) => {}, // Original component uses setFormData sparingly
    updateFormData: docApp.updateFormData,
    formErrors: docApp.formErrors,
    paymentMethod: docApp.paymentMethod, setPaymentMethod: docApp.setPaymentMethod,
    paymentScreenshot: docApp.paymentScreenshot, setPaymentScreenshot: docApp.setPaymentScreenshot,
    showDocConfirmModal: docApp.showDocConfirmModal, setShowDocConfirmModal: docApp.setShowDocConfirmModal,
    pickScreenshot: docApp.pickScreenshot,
    handleSubmit: docApp.handleSubmit,
    validateForm: docApp.validateForm,

    // Lupon Mediation State & Actions
    luponTab: luponMed.luponTab, setLuponTab: luponMed.setLuponTab,
    luponStep: luponMed.luponStep, setLuponStep: luponMed.setLuponStep,
    luponData: luponMed.luponData, setLuponData: luponMed.setLuponData,
    luponEvidence: luponMed.luponEvidence, setLuponEvidence: luponMed.setLuponEvidence,
    taggedRespondent: luponMed.taggedRespondent,
    showLuponConfirmModal: luponMed.showLuponConfirmModal, setShowLuponConfirmModal: luponMed.setShowLuponConfirmModal,
    pickEvidence: luponMed.pickEvidence,
    handleTagRespondent: luponMed.handleTagRespondent,
    handleLuponSubmit: luponMed.handleLuponSubmit,

    // Health Services State & Actions
    healthTab: healthServ.healthTab, setHealthTab: healthServ.setHealthTab,
    healthData: healthServ.healthData, setHealthData: healthServ.setHealthData,
    prescriptionImage: healthServ.prescriptionImage, setPrescriptionImage: healthServ.setPrescriptionImage,
    recordData: healthServ.recordData, setRecordData: healthServ.setRecordData,
    inventory: healthServ.inventory,
    healthRecords: healthServ.healthRecords,
    loadingHealth: healthServ.loadingHealth,
    fetchHealthData: healthServ.fetchHealthData,
    fetchHealthRecords: healthServ.fetchHealthRecords,
    pickPrescription: healthServ.pickPrescription,
    bookAppointment: healthServ.bookAppointment,
    requestMedicine: healthServ.requestMedicine,
    uploadHealthRecord: healthServ.uploadHealthRecord,

    // Core / Shared State
    ...core,
    occupiedSlots, dailyTotal,

    // UI Orchestration
    showTypePicker, setShowTypePicker,
    showMedicineModal, setShowMedicineModal,
    selectedMedicine, setSelectedMedicine,
    selectedRequest, setSelectedRequest,
    showDetailsModal, setShowDetailsModal,
    showLuponModal, setShowLuponModal,
    showHealthModal, setShowHealthModal,
    showNaturePicker, setShowNaturePicker,
    showHealthServicePicker, setShowHealthServicePicker,
    showDatePicker, setShowDatePicker,
    showTimePicker, setShowTimePicker,
    pickerTarget, setPickerTarget,
  };
};
