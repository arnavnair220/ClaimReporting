import { Router } from 'express';

const router = Router();
const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY;

// Debug environment variable loading
console.log('Environment check:', {
  NODE_ENV: process.env.NODE_ENV,
  PERPLEXITY_API_KEY_EXISTS: !!PERPLEXITY_API_KEY,
  PERPLEXITY_API_KEY_LENGTH: PERPLEXITY_API_KEY ? PERPLEXITY_API_KEY.length : 0,
  PERPLEXITY_API_KEY_START: PERPLEXITY_API_KEY ? PERPLEXITY_API_KEY.substring(0, 4) : 'N/A'
});

interface TranscriptData {
  title?: string | null;
  description?: string | null;
  injuryType?: 'ERGONOMICS' | 'STRUCK_BY' | 'SLIP_TRIP_FALL' | 'CAUGHT_IN' | 'CUT_PUNCTURE' | 'MOTOR_VEHICLE' | 'MISC' | null;
  bodyPart?: string | null;
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' | null;
  location?: string | null;
  reporterName?: string | null;
  affectedParty?: string | null;
}

// Process transcript using Perplexity API
const processTranscriptWithPerplexity = async (transcript: string): Promise<TranscriptData> => {
  console.log('=== Starting Perplexity AI processing ===');
  console.log('Transcript:', transcript);
  console.log('API Key configured:', !!PERPLEXITY_API_KEY);
  
  if (!PERPLEXITY_API_KEY) {
    console.error('Perplexity API key not configured - LLM processing unavailable');
    throw new Error('Perplexity API key not configured');
  }
  
  console.log('Processing transcript with Perplexity AI:', transcript);

  try {
    const prompt = `Analyze this workplace injury transcript and extract structured information:

"${transcript}"

**CRITICAL INSTRUCTION**: You MUST return a valid JSON object with ALL of these exact fields. If a field cannot be determined, use null.

**MOST IMPORTANT**: ALWAYS extract names when they appear in the transcript. Names are the most critical information to capture.

{
  "title": "Brief incident title (max 100 chars) or null",
  "description": "Clean, properly formatted description of the incident",
  "injuryType": "EXACTLY one of: ERGONOMICS, STRUCK_BY, SLIP_TRIP_FALL, CAUGHT_IN, CUT_PUNCTURE, MOTOR_VEHICLE, MISC (or null)",
  "bodyPart": "Specific body part injured (e.g., hand, back, leg, head, shoulder, etc.) or null",
  "severity": "EXACTLY one of: low, medium, high, critical (or null)",
  "location": "Specific workplace location where incident occurred or null",
  "reporterName": "Name of the person reporting the incident (e.g., 'John', 'Sarah', 'James') or null",
  "affectedParty": "Name of the person who was injured or affected (e.g., 'John', 'Sarah', 'James') or null"
}

**NAME EXTRACTION RULES - READ CAREFULLY:**

**Affected Party (REQUIRED FIELD):**
- ALWAYS extract the name of the person who was injured or involved in the incident
- If a name is mentioned in the transcript, that person is the affected party
- Examples:
  * "Mike broke his foot" → affectedParty: "Mike" (Mike is injured)
  * "John fell down the stairs" → affectedParty: "John" (John fell)
  * "Sarah got hurt" → affectedParty: "Sarah" (Sarah was hurt)
  * "I broke my arm" → affectedParty: null (no name mentioned, just "I")

**Reporter Name:**
- Extract the name of the person speaking/reporting if they identify themselves
- Examples:
  * "I'm David, reporting that Mike got hurt" → reporterName: "David", affectedParty: "Mike"
  * "This is Lisa, I witnessed an accident" → reporterName: "Lisa", affectedParty: null
  * "Mike broke his foot" → reporterName: null (no reporter identified), affectedParty: "Mike"

**CRITICAL RULE**: If ANY name appears in the transcript, it MUST be extracted as affectedParty unless it's clearly the reporter's name.

CRITICAL - Severity Classification Guidelines:

**LOW**: 
- Minor bumps, scratches, small cuts that don't require medical attention
- Brief discomfort that resolves quickly
- No mention of pain or very mild pain
- Person continues working normally
- Words: "minor", "small", "little", "slight", "barely felt"

**MEDIUM**: 
- Noticeable pain or discomfort
- First aid treatment needed or mentioned
- Some limitation in movement or function
- Pain that persists but isn't severe
- Bruising, swelling, moderate cuts
- Words: "hurt", "painful", "sore", "ache", "bruised", "swollen", "first aid"

**HIGH**: 
- Significant pain or injury
- Medical attention, doctor visit, or clinic mentioned
- Unable to continue normal work activities
- Suspected fractures, sprains, deep cuts
- Severe pain described
- Words: "severe", "bad", "intense", "can't move", "doctor", "clinic", "medical", "x-ray"

**CRITICAL**: 
- Emergency situation or hospital mentioned
- Loss of consciousness, bleeding heavily, suspected serious injury
- Ambulance called or emergency services
- Life-threatening or potentially permanent injury
- ANY broken bone, fracture, or suspected fracture
- ANY injury to spine, back, neck, or head that could cause paralysis
- Words: "emergency", "hospital", "ambulance", "unconscious", "bleeding", "broken bone", "fracture", "can't breathe", "broke", "broken"

EXAMPLES:
- "I got a small cut on my finger" → severity: "low", reporterName: null, affectedParty: null
- "I hurt my back and it's really sore" → severity: "medium", reporterName: null, affectedParty: null  
- "I fell and hurt my ankle bad, had to go to the doctor" → severity: "high", reporterName: null, affectedParty: null
- "My hand got cut off" → severity: "critical", reporterName: null, affectedParty: null
- "I slipped and hit my head, was unconscious" → severity: "critical", reporterName: null, affectedParty: null
- "I got hurt pretty bad and went to the hospital" → severity: "critical", reporterName: null, affectedParty: null
- "I broke my arm" → severity: "critical", reporterName: null, affectedParty: null
- "I fractured my leg" → severity: "critical", reporterName: null, affectedParty: null
- "I broke my back" → severity: "critical", reporterName: null, affectedParty: null
- "I slipped and broke my back" → severity: "critical", reporterName: null, affectedParty: null

IMPORTANT SEVERITY RULES:
1. ANY mention of body parts being "cut off", "severed", "amputated" = CRITICAL
2. ANY mention of "unconscious", "passed out", "blacked out" = CRITICAL  
3. ANY mention of "hospital", "emergency room", "ambulance" = CRITICAL
4. ANY mention of "broken bone", "fracture", "compound fracture", "broke", "broken" = CRITICAL
5. ANY injury to spine, back, neck, or head that could cause paralysis = CRITICAL
6. ANY mention of "severe pain", "excruciating", "agony" = HIGH
7. ANY mention of "can't move", "paralyzed", "numb" = HIGH or CRITICAL
8. When in doubt between two levels, choose the HIGHER severity
9. DO NOT default to "low" - analyze the actual severity described
10. "Broke my back" is ALWAYS CRITICAL - this is a life-altering injury

**CRITICAL**: You MUST return ALL fields in your JSON response. If a field cannot be determined, use null. The response must include: title, description, injuryType, bodyPart, severity, location, reporterName, and affectedParty.

**MANDATORY**: Every response must have exactly 8 fields. Do not omit any fields.

**EXAMPLE RESPONSE FORMAT**:
For the transcript "Mike broke his foot while lifting", your response must be:
{
  "title": "Mike broke his foot while lifting",
  "description": "Mike sustained a broken foot while lifting an object at work.",
  "injuryType": "ERGONOMICS",
  "bodyPart": "foot",
  "severity": "critical",
  "location": null,
  "reporterName": null,
  "affectedParty": "Mike"
}

**MORE EXAMPLES**:
- "Jared hit his head on a wall" → affectedParty: "Jared" (Jared is injured)
- "Tom slipped and fell" → affectedParty: "Tom" (Tom fell)
- "I'm David, reporting that Sarah got hurt" → reporterName: "David", affectedParty: "Sarah"

**FINAL REMINDER**: 
1. You MUST return exactly 8 fields
2. ALWAYS extract names when they appear in the transcript
3. If you see a name like "Mike", "Jared", "Tom", etc., extract it as affectedParty
4. Use null only when information is truly not present

Return null only if absolutely no severity clues are present`;

    const requestBody = {
      model: 'sonar-pro',
      messages: [
        {
          role: 'system',
          content: 'You are a workers compensation medical examiner with 20 years of experience. You MUST accurately assess injury severity based on medical impact AND extract names of people involved in incidents. CRITICAL injuries like amputations, unconsciousness, broken bones, or hospital visits are NEVER "low" severity. Broken bones, especially to the spine/back, are ALWAYS critical. You are also an expert at identifying who is reporting vs who is affected in workplace incidents. You MUST return ALL required fields in your JSON response: title, description, injuryType, bodyPart, severity, location, reporterName, and affectedParty. Respond only with valid JSON.'
        },
        {
          role: 'user',
          content: prompt
        }
      ],
      max_tokens: 500,
      temperature: 0.0
    };
    
    console.log('Making Perplexity API call...');
    console.log('Request body:', JSON.stringify(requestBody, null, 2));
    
    const response = await fetch('https://api.perplexity.ai/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${PERPLEXITY_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
    });
    console.log('Perplexity API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Perplexity API error response:', errorText);
      throw new Error(`Perplexity API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json() as any;
    const content = data.choices[0]?.message?.content;

    if (!content) {
      throw new Error('No content in Perplexity response');
    }

    // Parse the JSON response
    const extractedData = JSON.parse(content);
    
    // Log the raw extraction for debugging
    console.log('Perplexity raw response content:', content);
    console.log('Perplexity extracted data:', extractedData);
    console.log('Extracted affectedParty:', extractedData.affectedParty);
    console.log('Extracted reporterName:', extractedData.reporterName);

    // Validate and standardize the extracted data
    const standardizedData: TranscriptData = {};

    // Title - use extracted or create from transcript
    if (extractedData.title && typeof extractedData.title === 'string' && extractedData.title !== 'null') {
      standardizedData.title = extractedData.title.substring(0, 100);
    }

    // Description - always include the transcript
    standardizedData.description = extractedData.description && typeof extractedData.description === 'string' && extractedData.description !== 'null'
      ? extractedData.description
      : transcript.charAt(0).toUpperCase() + transcript.slice(1);

    // Injury Type - validate against allowed values
    const validInjuryTypes = ['ERGONOMICS', 'STRUCK_BY', 'SLIP_TRIP_FALL', 'CAUGHT_IN', 'CUT_PUNCTURE', 'MOTOR_VEHICLE', 'MISC'];
    if (extractedData.injuryType && extractedData.injuryType !== 'null' && validInjuryTypes.includes(extractedData.injuryType)) {
      standardizedData.injuryType = extractedData.injuryType;
    }

    // Body Part - clean and lowercase if provided
    if (extractedData.bodyPart && typeof extractedData.bodyPart === 'string' && extractedData.bodyPart !== 'null') {
      standardizedData.bodyPart = extractedData.bodyPart.toLowerCase().trim();
    }

    // Severity - validate against allowed values and convert to uppercase
    const validSeverities = ['low', 'medium', 'high', 'critical'];
    if (extractedData.severity && extractedData.severity !== 'null' && validSeverities.includes(extractedData.severity)) {
      standardizedData.severity = extractedData.severity.toUpperCase() as 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    }

    // Location - clean if provided
    if (extractedData.location && typeof extractedData.location === 'string' && extractedData.location !== 'null') {
      standardizedData.location = extractedData.location.trim();
    }

    // Reporter Name - clean if provided
    if (extractedData.reporterName && typeof extractedData.reporterName === 'string' && extractedData.reporterName !== 'null') {
      standardizedData.reporterName = extractedData.reporterName.trim();
    }

    // Affected Party - clean if provided
    if (extractedData.affectedParty && typeof extractedData.affectedParty === 'string' && extractedData.affectedParty !== 'null') {
      standardizedData.affectedParty = extractedData.affectedParty.trim();
    }

    // Log the final standardized data
    console.log('Standardized output:', standardizedData);
    console.log('Final affectedParty:', standardizedData.affectedParty);
    console.log('Final reporterName:', standardizedData.reporterName);
    
    return standardizedData;

  } catch (error) {
    console.error('Error calling Perplexity API:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : 'No stack trace',
      transcript: transcript
    });
    // No fallback - return null for severity if LLM fails
    return {
      title: transcript.charAt(0).toUpperCase() + transcript.slice(1),
      description: transcript.charAt(0).toUpperCase() + transcript.slice(1)
    };
  }
};



// Handle OPTIONS preflight request
router.options('/process-transcript', (req, res) => {
  res.status(200).end();
});

// POST /api/process-transcript
router.post('/process-transcript', async (req, res) => {
  try {
    const { transcript } = req.body;

    if (!transcript || typeof transcript !== 'string') {
      return res.status(400).json({ error: 'Transcript is required and must be a string' });
    }

    if (transcript.trim().length === 0) {
      return res.status(400).json({ error: 'Transcript cannot be empty' });
    }

    // Process the transcript with Perplexity API
    const extractedData = await processTranscriptWithPerplexity(transcript);

    res.json(extractedData);
  } catch (error) {
    console.error('Error processing transcript:', error);
    res.status(500).json({ error: 'Internal server error while processing transcript' });
  }
});

export default router;