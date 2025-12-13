/**
 * Azure Document Intelligence Service
 * Extracts text from uploaded documents using Azure Document Intelligence API
 */
const AZURE_ENDPOINT = process.env.AZURE_FORM_RECOGNIZER_KEY;
const AZURE_API_KEY = process.env.AZURE_FORM_RECOGNIZER_ENDPOINT;

/**
 * Extract text from a document file using Azure Document Intelligence
 * @param {File} file - The file to extract text from
 * @returns {Promise<string>} - Extracted text from the document
 */
export const extractTextFromDocument = async (file) => {
  if (!AZURE_ENDPOINT || !AZURE_API_KEY || AZURE_ENDPOINT === "YOUR_AZURE_ENDPOINT" || AZURE_API_KEY === "YOUR_AZURE_API_KEY") {
    throw new Error("Azure Document Intelligence credentials not configured. Please update azureDocumentIntelligence.js with your credentials.");
  }

  try {
    // Azure Document Intelligence API endpoint for document analysis
    // Using the prebuilt-read model for text extraction
    const apiUrl = `${AZURE_ENDPOINT}/formrecognizer/documentModels/prebuilt-read:analyze?api-version=2023-07-31`;
    
    // Convert file to ArrayBuffer for binary upload
    const arrayBuffer = await file.arrayBuffer();
    
    // Make the initial request to start analysis
    const analyzeResponse = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': AZURE_API_KEY,
        'Content-Type': file.type || 'application/octet-stream'
      },
      body: arrayBuffer
    });

    if (!analyzeResponse.ok) {
      const errorText = await analyzeResponse.text();
      let errorMessage = `Azure API error: ${analyzeResponse.status}`;
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage = errorJson.error?.message || errorMessage;
      } catch {
        errorMessage += ` - ${errorText}`;
      }
      throw new Error(errorMessage);
    }

    // Get the operation location from headers
    const operationLocation = analyzeResponse.headers.get('Operation-Location');
    if (!operationLocation) {
      throw new Error("No operation location returned from Azure API");
    }

    // Poll for results (Azure Document Intelligence is async)
    let result = null;
    let attempts = 0;
    const maxAttempts = 60; // 60 seconds max wait time (1 second intervals)
    
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 1000)); // Wait 1 second between polls
      
      const resultResponse = await fetch(operationLocation, {
        method: 'GET',
        headers: {
          'Ocp-Apim-Subscription-Key': AZURE_API_KEY
        }
      });

      if (!resultResponse.ok) {
        throw new Error(`Failed to get analysis result: ${resultResponse.status}`);
      }

      result = await resultResponse.json();
      
      // Check if analysis is complete
      if (result.status === 'succeeded') {
        break;
      } else if (result.status === 'failed') {
        const errorMsg = result.error?.message || result.error?.code || 'Unknown error';
        throw new Error(`Document analysis failed: ${errorMsg}`);
      }
      
      attempts++;
    }

    if (!result || result.status !== 'succeeded') {
      throw new Error("Document analysis timed out or failed");
    }

    // Extract text from the result
    const extractedText = extractTextFromResult(result);
    
    if (!extractedText || extractedText.trim().length === 0) {
      throw new Error("No text could be extracted from the document");
    }

    return extractedText;
  } catch (error) {
    console.error("Error extracting text from document:", error);
    throw error;
  }
};

/**
 * Extract text content from Azure Document Intelligence result
 * @param {Object} result - The result object from Azure API
 * @returns {string} - Extracted text
 */
const extractTextFromResult = (result) => {
  try {
    let text = '';
    
    // Azure Document Intelligence v3.0+ returns content in analyzeResult
    if (result.analyzeResult) {
      // Method 1: Direct content extraction (if available)
      if (result.analyzeResult.content) {
        text = result.analyzeResult.content;
      } 
      // Method 2: Extract from pages and lines
      else if (result.analyzeResult.pages) {
        result.analyzeResult.pages.forEach(page => {
          if (page.lines) {
            page.lines.forEach(line => {
              if (line.content) {
                text += line.content + '\n';
              }
            });
          }
        });
      }
      // Method 3: Extract from paragraphs
      else if (result.analyzeResult.paragraphs) {
        result.analyzeResult.paragraphs.forEach(paragraph => {
          if (paragraph.content) {
            text += paragraph.content + '\n';
          }
        });
      }
    }
    // Fallback for older API versions
    else if (result.pages) {
      result.pages.forEach(page => {
        if (page.lines) {
          page.lines.forEach(line => {
            if (line.text) {
              text += line.text + '\n';
            }
          });
        }
      });
    }

    return text.trim();
  } catch (error) {
    console.error("Error extracting text from result:", error);
    return '';
  }
};

/**
 * Validate file type and size
 * @param {File} file - The file to validate
 * @returns {Object} - { valid: boolean, error?: string }
 */
export const validateFile = (file) => {
  // Supported file types
  const supportedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/tiff',
    'image/bmp',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  // Max file size: 50MB
  const maxSize = 50 * 1024 * 1024; // 50MB in bytes

  if (!file) {
    return { valid: false, error: 'No file selected' };
  }

  // Check file extension as fallback
  const fileExtension = file.name.split('.').pop().toLowerCase();
  const supportedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'tiff', 'bmp', 'doc', 'docx'];
  
  const isValidType = supportedTypes.includes(file.type) || supportedExtensions.includes(fileExtension);

  if (!isValidType) {
    return { 
      valid: false, 
      error: `Unsupported file type. Supported types: PDF, JPEG, PNG, TIFF, BMP, DOC, DOCX` 
    };
  }

  if (file.size > maxSize) {
    return { 
      valid: false, 
      error: `File size exceeds 50MB limit. Current size: ${(file.size / 1024 / 1024).toFixed(2)}MB` 
    };
  }

  return { valid: true };
};
