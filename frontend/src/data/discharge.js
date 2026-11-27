
export const emptyInstructions = {
  summary: '',
  medications: '',
  homeCare: '',
  warningSigns: '',
  followUp: ''
}

export const dischargeLanguages = {
  English: {
    documentTitle: 'Patient Discharge Instructions',
    patientName: 'Patient Name',
    patientCode: 'Patient ID',
    department: 'Department',
    dischargeDate: 'Discharge Date',
    approvedBy: 'Approved By',
    approvedAt: 'Approved On',
    followUpActivities: 'Approved Follow-up Activities',
    notScheduled: 'Not scheduled',
    noActivities: 'No current follow-up activities recorded.',
    disclaimer:
      'Synthetic demonstration document. Not for clinical use.',

    sections: {
      summary: 'Discharge Summary',
      medications: 'Medication Instructions',
      homeCare: 'Home Care Instructions',
      warningSigns: 'Warning Signs',
      followUp: 'Follow-up Instructions'
    },

    interventions: {
      'INT-001': 'Follow-up Call',
      'INT-002': 'Medication Review',
      'INT-003': 'Home Visit Assessment',
      'INT-004': 'Appointment Scheduling',
      'INT-005': 'Patient Education',
      'INT-006': 'Care Coordination Review'
    },

    statuses: {
      Pending: 'Pending',
      Scheduled: 'Scheduled',
      Completed: 'Completed'
    }
  },

  Tamil: {
    documentTitle: 'மருத்துவமனை வெளியேற்ற வழிமுறைகள்',
    patientName: 'நோயாளியின் பெயர்',
    patientCode: 'நோயாளி அடையாள எண்',
    department: 'மருத்துவப் பிரிவு',
    dischargeDate: 'வெளியேற்ற தேதி',
    approvedBy: 'ஒப்புதல் அளித்தவர்',
    approvedAt: 'ஒப்புதல் தேதி',
    followUpActivities: 'ஒப்புதல் பெற்ற தொடர் பராமரிப்பு பணிகள்',
    notScheduled: 'நேரம் நிர்ணயிக்கப்படவில்லை',
    noActivities: 'தொடர் பராமரிப்பு பணிகள் பதிவு செய்யப்படவில்லை.',
    disclaimer:
      'இது மாதிரி விளக்க ஆவணம். மருத்துவப் பயன்பாட்டிற்கு அல்ல.',

    sections: {
      summary: 'வெளியேற்றச் சுருக்கம்',
      medications: 'மருந்து வழிமுறைகள்',
      homeCare: 'வீட்டுப் பராமரிப்பு வழிமுறைகள்',
      warningSigns: 'எச்சரிக்கை அறிகுறிகள்',
      followUp: 'தொடர் சிகிச்சை வழிமுறைகள்'
    },

    interventions: {
      'INT-001': 'தொடர் பராமரிப்பு தொலைபேசி அழைப்பு',
      'INT-002': 'மருந்துகள் மறுஆய்வு',
      'INT-003': 'வீட்டுப் பராமரிப்பு மதிப்பீடு',
      'INT-004': 'மருத்துவ சந்திப்பு ஏற்பாடு',
      'INT-005': 'நோயாளி விழிப்புணர்வு',
      'INT-006': 'பராமரிப்பு ஒருங்கிணைப்பு மறுஆய்வு'
    },

    statuses: {
      Pending: 'நிலுவையில்',
      Scheduled: 'திட்டமிடப்பட்டது',
      Completed: 'முடிக்கப்பட்டது'
    }
  }
}

export const dischargeFields = [
  {
    key: 'summary',
    placeholder: 'Enter the clinician-provided discharge summary...'
  },
  {
    key: 'medications',
    placeholder: 'Enter verified medication instructions...'
  },
  {
    key: 'homeCare',
    placeholder: 'Enter approved home care instructions...'
  },
  {
    key: 'warningSigns',
    placeholder: 'Enter clinician-provided warning signs...'
  },
  {
    key: 'followUp',
    placeholder: 'Enter follow-up and appointment instructions...'
  }
]
