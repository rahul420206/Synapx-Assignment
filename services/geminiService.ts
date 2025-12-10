import { GoogleGenAI, Type, Schema } from "@google/genai";
import { AgentDecision, ExtractedData, ClaimAttachment } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define the extraction schema strictly
const extractionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    policy: {
      type: Type.OBJECT,
      properties: {
        policyNumber: { type: Type.STRING, nullable: true },
        policyHolderName: { type: Type.STRING, nullable: true },
        effectiveDate: { type: Type.STRING, nullable: true },
        expirationDate: { type: Type.STRING, nullable: true },
      },
    },
    incident: {
      type: Type.OBJECT,
      properties: {
        date: { type: Type.STRING, nullable: true },
        time: { type: Type.STRING, nullable: true },
        location: { type: Type.STRING, nullable: true },
        description: { type: Type.STRING, nullable: true },
      },
    },
    parties: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, nullable: true },
          role: { type: Type.STRING, nullable: true },
          contactPhone: { type: Type.STRING, nullable: true },
          contactEmail: { type: Type.STRING, nullable: true },
        },
      },
    },
    asset: {
      type: Type.OBJECT,
      properties: {
        assetType: { type: Type.STRING, nullable: true },
        assetId: { type: Type.STRING, nullable: true },
        estimatedDamage: { type: Type.NUMBER, nullable: true },
      },
    },
    claimType: { type: Type.STRING, nullable: true },
    initialEstimateAmount: { type: Type.NUMBER, nullable: true },
  },
};

/**
 * Main function to process the text or file through Gemini and apply business logic
 */
export const processClaimDocument = async (input: string | ClaimAttachment): Promise<AgentDecision> => {
  try {
    // 1. Extract Data using Gemini
    const extractedData = await extractData(input);

    // 2. Identify Missing Fields (Deterministic Logic)
    const missingFields = identifyMissingFields(extractedData);

    // 3. Apply Routing Rules (Deterministic Logic)
    const routingDecision = determineRouting(extractedData, missingFields);

    return {
      extractedFields: extractedData,
      missingFields: missingFields,
      recommendedRoute: routingDecision.route,
      reasoning: routingDecision.reasoning,
    };

  } catch (error) {
    console.error("Error processing claim:", error);
    throw error;
  }
};

const extractData = async (input: string | ClaimAttachment): Promise<ExtractedData> => {
  const model = "gemini-2.5-flash";
  const systemInstruction = `You are an expert Insurance Claims Processor Agent. 
  Your task is to parse FNOL (First Notice of Loss) information and extract structured data.
  
  Guidelines:
  - Return NULL for any field that is not explicitly found.
  - Standardize dates to YYYY-MM-DD format if possible.
  - Parse monetary values to numbers (remove currency symbols).
  - 'initialEstimateAmount' and 'asset.estimatedDamage' are often the same value found in "ESTIMATE AMOUNT".
  - 'claimType' should be inferred from the description (e.g., Accident, Injury, Theft).
  `;

  let contents;

  if (typeof input === 'string') {
    contents = `Extract the claim data from the following text:\n\n${input}`;
  } else {
    // Multimodal input (PDF)
    contents = {
      parts: [
        {
          inlineData: {
            mimeType: input.mimeType,
            data: input.data
          }
        },
        {
          text: "Analyze this document and extract the claim data."
        }
      ]
    };
  }

  const response = await ai.models.generateContent({
    model,
    contents,
    config: {
      systemInstruction,
      responseMimeType: "application/json",
      responseSchema: extractionSchema,
      temperature: 0.1, // Low temperature for extraction accuracy
    },
  });

  const jsonText = response.text;
  if (!jsonText) throw new Error("No data returned from Gemini");
  
  return JSON.parse(jsonText) as ExtractedData;
};

const identifyMissingFields = (data: ExtractedData): string[] => {
  const missing: string[] = [];

  if (!data.policy.policyNumber) missing.push('Policy Number');
  if (!data.incident.date) missing.push('Incident Date');
  if (!data.incident.location) missing.push('Location');
  if (!data.incident.description) missing.push('Description');
  if (!data.claimType) missing.push('Claim Type');
  
  // Logic: Check estimate presence in either location
  if (data.initialEstimateAmount === null && data.asset.estimatedDamage === null) {
    missing.push('Estimated Damage Amount');
  }

  return missing;
};

const determineRouting = (
  data: ExtractedData, 
  missingFields: string[]
): { route: AgentDecision['recommendedRoute']; reasoning: string } => {
  
  const descriptionLower = (data.incident.description || "").toLowerCase();
  const fraudKeywords = ["fraud", "inconsistent", "staged", "suspicious", "investigation"];
  
  // Rule 1: Investigation Flag
  const hasFraudKeywords = fraudKeywords.some(keyword => descriptionLower.includes(keyword));
  if (hasFraudKeywords) {
    return {
      route: 'Investigation Flag',
      reasoning: `Potential risk detected. Description contains flagged keywords: ${fraudKeywords.find(k => descriptionLower.includes(k))}.`
    };
  }

  // Rule 2: Specialist Queue (Injury)
  if (data.claimType?.toLowerCase().includes('injury') || descriptionLower.includes('injury') || descriptionLower.includes('hospital')) {
    if (data.claimType === 'Injury') {
       return {
        route: 'Specialist Queue',
        reasoning: 'Claim involves bodily injury requiring specialist review.'
      };
    }
  }

  // Rule 3: Manual Review (Missing Fields)
  if (missingFields.length > 0) {
    return {
      route: 'Manual Review',
      reasoning: `Mandatory information is missing: ${missingFields.join(', ')}.`
    };
  }

  // Rule 4: Fast-track
  const damageAmount = data.initialEstimateAmount || data.asset.estimatedDamage || 0;
  if (damageAmount > 0 && damageAmount < 25000) {
    return {
      route: 'Fast-track',
      reasoning: `All mandatory fields present and estimated damage ($${damageAmount.toLocaleString()}) is under the $25,000 threshold.`
    };
  }

  // Fallback
  return {
    route: 'Manual Review',
    reasoning: 'Claim exceeds fast-track thresholds or requires validation.'
  };
};