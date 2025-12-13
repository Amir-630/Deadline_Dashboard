# Azure Document Intelligence Setup

## Configuration

To use the Azure Document Intelligence feature, you need to update the credentials in `src/services/azureDocumentIntelligence.js`.

### Steps:

1. Open `src/services/azureDocumentIntelligence.js`
2. Find these lines at the top of the file:
   ```javascript
   const AZURE_ENDPOINT = "YOUR_AZURE_ENDPOINT";
   const AZURE_API_KEY = "YOUR_AZURE_API_KEY";
   ```
3. Replace with your actual Azure credentials:
   ```javascript
   const AZURE_ENDPOINT = "https://your-resource.cognitiveservices.azure.com";
   const AZURE_API_KEY = "your-actual-api-key-here";
   ```

### Getting Azure Credentials:

1. Go to [Azure Portal](https://portal.azure.com)
2. Create or navigate to your **Document Intelligence** (Form Recognizer) resource
3. Go to **Keys and Endpoint** section
4. Copy:
   - **Endpoint**: The full URL (e.g., `https://your-resource.cognitiveservices.azure.com`)
   - **Key**: One of the two keys provided

### Supported File Types:

- PDF (.pdf)
- Images: JPEG, PNG, TIFF, BMP
- Word Documents: DOC, DOCX

### File Size Limit:

Maximum file size: **50MB**

## How It Works:

1. User uploads a project description file in the "Add New Deadline" form
2. Azure Document Intelligence extracts text from the document
3. The extracted text is sent to Gemini AI along with task details
4. Gemini generates detailed sub-tasks based on the document content
5. Sub-tasks are automatically saved with the deadline

## API Version:

The service uses Azure Document Intelligence API version `2023-07-31` with the `prebuilt-read` model for text extraction.

