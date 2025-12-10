export interface PolicyInfo {
  policyNumber: string | null;
  policyHolderName: string | null;
  effectiveDate: string | null;
  expirationDate: string | null;
}

export interface IncidentInfo {
  date: string | null;
  time: string | null;
  location: string | null;
  description: string | null;
}

export interface InvolvedParty {
  name: string | null;
  role: 'Claimant' | 'Driver' | 'Witness' | 'Third Party' | 'Other' | null;
  contactPhone: string | null;
  contactEmail: string | null;
}

export interface AssetDetails {
  assetType: string | null;
  assetId: string | null; // VIN or Serial
  estimatedDamage: number | null;
}

export interface ExtractedData {
  policy: PolicyInfo;
  incident: IncidentInfo;
  parties: InvolvedParty[];
  asset: AssetDetails;
  claimType: 'Accident' | 'Injury' | 'Theft' | 'Property Damage' | 'Other' | null;
  initialEstimateAmount: number | null;
}

export interface AgentDecision {
  extractedFields: ExtractedData;
  missingFields: string[];
  recommendedRoute: 'Fast-track' | 'Manual Review' | 'Investigation Flag' | 'Specialist Queue';
  reasoning: string;
}

export interface ProcessingState {
  status: 'idle' | 'analyzing' | 'complete' | 'error';
  error?: string;
}

export interface ClaimAttachment {
  name: string;
  mimeType: string;
  data: string; // Base64 string without prefix
}